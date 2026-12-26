import assert from "node:assert/strict";
import test from "node:test";
import { tsImport } from "tsx/esm/api";
import { setEnv } from "./env.mts";

const { fixBranchName }: typeof import("../src/fix_branch.ts") = await tsImport(
  "../src/fix_branch.ts",
  import.meta.url,
);

test("修正ブランチ名は呼び出しごとの設定を反映する", (t) => {
  setEnv(t, { BRANCH_NAME_PREFIX: "fix", HEAD_REF: "feature/api" });
  assert.equal(fixBranchName(), "fix-feature/api");
  process.env.BRANCH_NAME_PREFIX = "docs";
  process.env.HEAD_REF = "";
  assert.equal(fixBranchName(), "docs");
});
