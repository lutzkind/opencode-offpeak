import assert from "node:assert/strict";
import test from "node:test";
import { processClientForApp } from "../dist/client.js";

test("only the dedicated ACP app identity maps to the ACP process surface", () => {
  assert.equal(processClientForApp("acp"), "acp");
  assert.equal(processClientForApp("opencode"), undefined);
  assert.equal(processClientForApp("desktop"), undefined);
  assert.equal(processClientForApp(undefined), undefined);
});
