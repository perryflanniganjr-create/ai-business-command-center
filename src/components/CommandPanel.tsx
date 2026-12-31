"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { interpretCommand } from "@/lib/commands";
import { useSession } from "@/lib/session";
import { playTone } from "@/lib/sounds";
import { createRecognizer, speechRecognitionAvailable, speechSynthesisAvailable } from "@/lib/speech";
import { useSovereign } from "@/lib/store";
import { Button, Field, Glass } from "./ui";

export function CommandPanel() {
  const router = useRouter();
  const { state, dispatch } = useSovereign();
  const session = useSession();
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("Text command is available. Voice uses this browser only after you grant the microphone.");
  const historyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    historyRef.current?.scrollTo({ top: historyRef.current.scrollHeight });
  }, [state.conversation.length, session.commandOpen]);

  if (!session.commandOpen) return null;

  function speak(reply: string) {
    if (!state.settings.speakReplies || !speechSynthesisAvailable()) return;
    const utterance = new SpeechSynthesisUtterance(reply);
    utterance.rate = state.settings.speechRate;
    utterance.onstart = () => session.setSpeaking(true);
    utterance.onend = () => session.setSpeaking(false);
    utterance.onerror = () => session.setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  async function run(command: string) {
    const trimmed = command.trim();
    if (!trimmed) return;
    dispatch({ type: "conversation", role: "executive", text: trimmed });
    session.setProcessing(true);
    playTone("command", state.settings.soundEnabled);
    const result = interpretCommand(trimmed, {
      state,
      hour: new Date().getHours(),
      online: session.snapshot.online,
    });
    dispatch({ type: "conversation", role: "sovereign", text: result.reply });
    session.setProcessing(false);
    setText("");
    speak(result.reply);
    if (result.navigate) router.push(result.navigate);
  }

  function listen() {
    if (!speechRecognitionAvailable()) {
      setNotice("This browser does not expose speech recognition. Use the text command field.");
      return;
    }
    const recognition = createRecognizer();
    if (!recognition) {
      setNotice("Speech recognition could not be started. Use text instead.");
      return;
    }
    session.setListening(true);
    setNotice("Listening for one command. Continuous background listening is not used.");
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setText(transcript);
      void run(transcript);
    };
    recognition.onerror = () => {
      session.setListening(false);
      setNotice("Microphone input was not completed. Check permission or use text.");
    };
    recognition.onend = () => session.setListening(false);
    try {
      recognition.start();
    } catch {
      session.setListening(false);
      setNotice("The microphone could not start. Use the text command field.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid items-end bg-black/70 p-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <Glass className="grid max-h-[82dvh] gap-4 overflow-y-auto">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="display text-sm gold-text">Command Interface</p>
            <p className="mt-1 text-sm muted">Local interpreter. No AI provider is connected.</p>
          </div>
          <Button type="button" tone="ghost" onClick={() => session.setCommandOpen(false)}>
            Close
          </Button>
        </div>
        <div ref={historyRef} className="grid max-h-64 gap-2 overflow-y-auto">
          {state.conversation.length === 0 ? <p className="text-sm muted">No conversation yet.</p> : null}
          {state.conversation.slice(-8).map((turn) => (
            <p key={turn.id} className={`text-sm leading-6 ${turn.role === "sovereign" ? "champagne" : "text-white"}`}>
              <span className="display text-[0.62rem] gold-text">{turn.role === "sovereign" ? "S.O.V.E.R.E.I.G.N." : "Executive"} </span>
              {turn.text}
            </p>
          ))}
        </div>
        <Field label="Text command">
          <textarea className="field min-h-24" value={text} onChange={(event) => setText(event.target.value)} placeholder="Give me my morning briefing." />
        </Field>
        <p className="text-sm muted">{notice}</p>
        <div className="grid grid-cols-2 gap-3">
          <Button type="button" tone="crimson" onClick={listen}>
            {session.listening ? "Listening" : "Voice"}
          </Button>
          <Button type="button" onClick={() => void run(text)}>
            Transmit
          </Button>
        </div>
      </Glass>
    </div>
  );
}
