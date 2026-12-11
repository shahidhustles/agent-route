import { describe, expect, test } from "bun:test";

import {
  CSV_LIMIT_BYTES,
  csvSizeError,
  isStale,
  isTooLong,
  liveRun,
  nextTab,
  routerReason,
} from "./route-state";

const route = { task: { text: "Write a Python function add(a,b)." } };

describe("stale decision", () => {
  test("no route is never stale", () => expect(isStale(null, "anything")).toBe(false));
  test("same text, even with outer whitespace, keeps the decision", () => {
    expect(isStale(route, "Write a Python function add(a,b).")).toBe(false);
    expect(isStale(route, "  Write a Python function add(a,b).\n")).toBe(false);
  });
  test("an edit invalidates it", () => {
    expect(isStale(route, "Create a Word document with meeting minutes.")).toBe(true);
    expect(isStale(route, "Write a Python function add(a,b)!")).toBe(true);
  });
});

describe("input limits", () => {
  test("long task warning", () => {
    expect(isTooLong("a".repeat(1500))).toBe(false);
    expect(isTooLong("a".repeat(1501))).toBe(true);
  });
  test("csv size", () => {
    expect(csvSizeError({ name: "a.csv", size: CSV_LIMIT_BYTES })).toBeNull();
    expect(csvSizeError({ name: "big.csv", size: 2_040_004 })).toBe("big.csv is 2.0 MB. The limit is 1.0 MB.");
  });
});

describe("tablist keys", () => {
  test("arrows wrap", () => {
    expect(nextTab("ArrowRight", 0, 2)).toBe(1);
    expect(nextTab("ArrowRight", 1, 2)).toBe(0);
    expect(nextTab("ArrowLeft", 0, 3)).toBe(2);
  });
  test("home, end and other keys", () => {
    expect(nextTab("Home", 2, 3)).toBe(0);
    expect(nextTab("End", 0, 3)).toBe(2);
    expect(nextTab("Enter", 0, 3)).toBeNull();
  });
});

describe("the run a message shows", () => {
  const run = (id: string, status: string) => ({ id, status });
  test("a poll taken mid-run never overrides metadata that knows it finished", () => {
    expect(liveRun(run("r1", "passed"), run("r1", "running"), "r1")).toEqual(run("r1", "passed"));
  });
  test("a poll that saw the finish fills in while the metadata still says running", () => {
    expect(liveRun(run("r1", "running"), run("r1", "passed"), "r1")).toEqual(run("r1", "passed"));
  });
  test("a poll from another run is ignored", () => {
    expect(liveRun(run("r2", "passed"), run("r1", "passed"), "r2")).toEqual(run("r2", "passed"));
  });
  test("a message with no run uses what the poll found", () => {
    expect(liveRun(undefined, run("r1", "passed"), "r1")).toEqual(run("r1", "passed"));
    expect(liveRun(undefined, null, "r1")).toBeUndefined();
  });
});

describe("why the model router picked a model", () => {
  const probs = {
    "deepseek-v4.1-flash": 0.23,
    "glm-5.3-flash": 0.13,
    "mimo-v2.6-flash": 0,
    "nemotron-3.5-super-vl": 0.64,
  };
  test("below the gate, the sentence names the easy model and the fallback", () => {
    expect(routerReason({ probabilities: probs, preference: "balanced", threshold: 0.76, easy_score: 0.64 }, "DeepSeek"))
      .toBe("Balanced sends a task to Nemotron only once its score reaches 76%; it scored 64% here, so the router kept DeepSeek.");
  });
  test("at or above the gate, the easy model takes it", () => {
    expect(routerReason({ probabilities: probs, preference: "fast", threshold: 0, easy_score: 0.64 }, "Nemotron"))
      .toBe("Fast sends a task to Nemotron once its score reaches 0%; it scored 64% here.");
  });
  test("a tied score drops the name instead of guessing", () => {
    const tied = { "glm-5.3-flash": 0.5, "mimo-v2.6-flash": 0.5 };
    expect(routerReason({ probabilities: tied, threshold: 0.6, easy_score: 0.5 }, "DeepSeek")).toContain("the easy model");
  });
  test("a payload without the gate fields explains nothing", () => {
    expect(routerReason({ probabilities: probs }, "DeepSeek")).toBeNull();
    expect(routerReason({ probabilities: probs, threshold: 0.76 }, "DeepSeek")).toBeNull();
  });
});

describe("chat mode takes the router's most likely model", () => {
  const probs = { "deepseek-v4.1-flash": 0.14, "glm-5.3-flash": 0.12, "nemotron-3.5-super-vl": 0.74 };
  test("no gate is explained, just the pick and its probability", () => {
    expect(routerReason({ probabilities: probs, rule: "argmax" }, "Nemotron")).toBe(
      "Chat mode routes to the router's most likely model: Nemotron at 74%.",
    );
  });
  test("a gate in the payload is ignored once the rule is argmax", () => {
    expect(routerReason({ probabilities: probs, rule: "argmax", threshold: 0.76, easy_score: 0.74 }, "Nemotron")).toBe(
      "Chat mode routes to the router's most likely model: Nemotron at 74%.",
    );
  });
});
