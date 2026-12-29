import assert from "node:assert/strict";
import test from "node:test";
import { applyPins } from "./mirror-pins.mjs";

const entry = (...rows) => `    "glm-5": {\n${rows.map((row) => `      ${row}\n`).join("")}    },\n`;
const comment = ["// Live-verified: the gateway rejects a toggle", "// for this model."];
const verified = 'reasoning_options: [{ type: "effort", values: ["low", "high", "max"] }],';
const toggle = 'reasoning_options: [{ type: "toggle" }],';

test("keeps an annotated field while re-mirroring the others", () => {
  const raw = entry('id: "glm-5",', ...comment, verified, "cost: { input: 1, output: 3 },");
  const fresh = entry('id: "glm-5",', toggle, "cost: { input: 2, output: 4 },");
  assert.deepEqual(applyPins(raw, fresh), {
    text: entry('id: "glm-5",', ...comment, verified, "cost: { input: 2, output: 4 },"),
    overridden: ["reasoning_options"],
  });
});

test("reports no override when upstream agrees with the pin", () => {
  const raw = entry('id: "glm-5",', ...comment, verified);
  assert.deepEqual(applyPins(raw, entry('id: "glm-5",', verified)), { text: raw, overridden: [] });
});

test("keeps an annotated field that upstream dropped", () => {
  const raw = entry('id: "glm-5",', ...comment, verified);
  assert.deepEqual(applyPins(raw, entry('id: "glm-5",')), { text: raw, overridden: ["reasoning_options"] });
});

test("re-mirrors fields without a comment", () => {
  const fresh = entry('id: "glm-5",', toggle);
  assert.deepEqual(applyPins(entry('id: "glm-5",', verified), fresh), { text: fresh, overridden: [] });
});
