import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { interpretCommand } from "./commands";
import { createDemoState } from "./demo";

const state = createDemoState();

describe("interpretCommand", () => {
  it("briefs from local demonstration records without claiming external work", () => {
    const result = interpretCommand("SOVEREIGN, give me my morning briefing.", { state, hour: 20, online: true });
    assert.equal(result.intent, "briefing");
    assert.match(result.reply, /Good evening, Sir/);
    assert.match(result.reply, /demonstration/i);
    assert.match(result.reply, /have not performed any external action/i);
    assert.deepEqual(result.executed, ["local-briefing"]);
  });

  it("does not create a business before the form is submitted", () => {
    const result = interpretCommand("Create a new business.", { state, hour: 9, online: true });
    assert.equal(result.navigate, "/empire?create=1");
    assert.match(result.reply, /have not created one yet/i);
    assert.deepEqual(result.executed, []);
  });

  it("refuses to schedule a meeting when calendar services are disconnected", () => {
    const result = interpretCommand("Schedule a meeting.", { state, hour: 9, online: true });
    assert.match(result.reply, /cannot schedule/i);
    assert.deepEqual(result.unavailable, ["calendar"]);
  });

  it("reports offline status without inventing an operational state", () => {
    const result = interpretCommand("Give me my morning briefing.", { state, hour: 9, online: false });
    assert.equal(result.intent, "offline");
    assert.match(result.reply, /will not report an operational state/i);
  });
});
