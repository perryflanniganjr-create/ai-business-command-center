# Manage S.O.V.E.R.E.I.G.N. from an iPhone

Phase 1 can be reviewed from an iPhone through the GitHub pull request and, after you approve a host, as a home-screen web app. This repository is not deployed publicly by default.

## Review the Phase 1 work

1. Open the pull request on GitHub in Safari.
2. Read the summary, limitations, and changed files.
3. Leave review comments or request changes before any deployment.

## Test the interface

Until a host is approved, the running headquarters is available only in the development environment that built it. After you authorize a preview or deployment:

1. Open the headquarters URL in Safari.
2. Complete or skip the startup sequence.
3. Tap the intelligence core to open the command interface.
4. Transmit a text command such as `Give me my morning briefing.`
5. Use Voice only if you want to grant microphone access for a single command.
6. Move through Core, Empire, Personnel, Missions, and Systems.
7. Open Authorization from Systems or the Core approval button.
8. Create a business, a personnel profile, and a mission, then confirm the Core counts update.

Safari speech recognition and speech synthesis depend on the iPhone browser. If Voice is unavailable, the text field remains the command path. Continuous background listening and a custom wake word are not used.

## Install on the home screen

After the application is served over HTTPS from a host you approve:

1. Open the headquarters in Safari.
2. Tap Share.
3. Tap Add to Home Screen.
4. Confirm the name `SOVEREIGN`.
5. Launch it from the home screen for the standalone display.

The icon is the singularity intelligence core: a black void with a crimson event horizon and antique-gold orbital accents.

## Configure without a computer

From Systems you can:

- Change how the headquarters addresses you
- Skip the startup sequence
- Enable reduced motion
- Enable optional interface sounds
- Enable spoken replies and set speaking speed
- Export local demonstration records
- Reset demonstration data on that device

These settings stay on the device. They do not configure a server.

## What not to do from the phone yet

- Do not paste API keys into the application. Phase 1 has no credential form, and secrets must remain server-side.
- Do not treat demonstration revenue, personnel, or missions as live operations.
- Do not approve a public deployment until you have reviewed the pull request and chosen a host.

## Later deployment, only after approval

A Vercel-compatible Next.js deployment can host this application. Estimated cost for a personal headquarters on a free hobby tier is typically zero until usage exceeds that tier. Paid AI providers, databases beyond a free allowance, and custom domains should be priced and approved before activation.

Deployment steps, after approval:

1. Connect the repository to the chosen host.
2. Set server environment variables from `.env.example`. Never prefix secrets with `NEXT_PUBLIC_`.
3. Deploy the reviewed branch or main, according to your decision.
4. Open the HTTPS URL on the iPhone and add it to the home screen.

## Operating cost for Phase 1

Phase 1 uses no paid API. Local demonstration mode has no model, database, or messaging charges. Hosting cost begins only if you later approve a deployment.
