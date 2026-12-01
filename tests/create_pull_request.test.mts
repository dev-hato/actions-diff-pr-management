import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import test from "node:test";
import { tsImport } from "tsx/esm/api";
import { setEnv } from "./env.mts";

// src を tsx で読み込む (src は拡張子なしの import を使っているため、node 単体では読み込めない)
const { script }: typeof import("../src/create_pull_request.ts") =
  await tsImport("../src/create_pull_request.ts", import.meta.url);

type Github = Parameters<typeof script>[0];
type Context = Parameters<typeof script>[1];

// 同じジョブで本Actionsを複数回呼んでも別の呼び出しに残らないよう、作成した修正PRの番号は環境変数ではなくstepの出力で返す
test("returns the created PR number", async (t: TestContext) => {
  setEnv(t, {
    HEAD_REF: "feature",
    ORIGINAL_PR_NUMBER: "1",
    BRANCH_NAME_PREFIX: "fix-format",
    CREATED_PR_NUMBER: undefined,
  });
  const github = {
    rest: { pulls: { create: async () => ({ data: { number: 101 } }) } },
  } as unknown as Github;
  const ctx = { repo: { owner: "owner", repo: "repo" } } as Context;

  assert.equal(await script(github, ctx), 101);
  assert.equal(process.env.CREATED_PR_NUMBER, undefined);
});
