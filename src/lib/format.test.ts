import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { greetingForHour, money, titleCaseStatus } from "./format";

describe("format", () => {
  it("formats currency without cents", () => {
    assert.equal(money(184200), "$184,200");
  });

  it("selects a time-of-day greeting", () => {
    assert.equal(greetingForHour(8), "Good morning");
    assert.equal(greetingForHour(14), "Good afternoon");
    assert.equal(greetingForHour(20), "Good evening");
  });

  it("renders stored status values", () => {
    assert.equal(titleCaseStatus("awaiting_authorization"), "Awaiting Authorization");
  });
});
