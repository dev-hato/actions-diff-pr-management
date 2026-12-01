import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import test from "node:test";
import { tsImport } from "tsx/esm/api";
import { setEnv } from "./env.mts";

// src を tsx で読み込む (src は拡張子なしの import を使っているため、node 単体では読み込めない)
const { script }: typeof import("../src/create_a_comment.ts") = await tsImport(
  "../src/create_a_comment.ts",
  import.meta.url,
);

type Github = Parameters<typeof script>[0];
type Context = Parameters<typeof script>[1];

const ctx = { repo: { owner: "owner", repo: "repo" } } as Context;

// 既存のコメントを返し、投稿したコメントの本文を記録する偽のgithub
function mockGithub(
  existingBodies: string[],
  pullNumbers: number[],
): {
  github: Github;
  createdBodies: string[];
} {
  const createdBodies: string[] = [];
  const listComments = () => {};
  const list = () => {};
  const github = {
    paginate: async (method: unknown) => {
      if (method === list) {
        return pullNumbers.map((number: number) => ({ number }));
      }
      assert.equal(method, listComments);
      return existingBodies.map((body: string) => ({ body }));
    },
    rest: {
      pulls: { list },
      issues: {
        listComments,
        createComment: async ({ body }: { body: string }) => {
          createdBodies.push(body);
        },
      },
    },
  } as unknown as Github;
  return { github, createdBodies };
}

async function run(
  t: TestContext,
  createdPrComment: string,
  existingBodies: string[] = [],
  // nullの場合は、修正PRを作らずCREATED_PR_NUMBERが設定されていない状態にする
  createdPrNumber: string | null = "123",
  pullNumbers: number[] = [],
): Promise<string[]> {
  setEnv(t, {
    CREATED_PR_COMMENT: createdPrComment,
    CREATED_PR_NUMBER: createdPrNumber ?? undefined,
    ORIGINAL_PR_NUMBER: "1",
    HEAD_REF: "feature",
    BRANCH_NAME_PREFIX: "fix-format",
  });
  const { github, createdBodies } = mockGithub(existingBodies, pullNumbers);
  await script(github, ctx);
  return createdBodies;
}

test("replaces every {created-pr-number} with the created PR number", async (t: TestContext) => {
  assert.deepEqual(
    await run(
      t,
      "#{created-pr-number} を確認してください。#{created-pr-number}",
    ),
    ["#123 を確認してください。#123"],
  );
});

test("replaces {created-pr-number} case-insensitively", async (t: TestContext) => {
  assert.deepEqual(await run(t, "#{CREATED-PR-NUMBER}"), ["#123"]);
});

test("does not comment when created-pr-comment is empty", async (t: TestContext) => {
  assert.deepEqual(await run(t, ""), []);
});

test("does not comment when the same comment already exists", async (t: TestContext) => {
  assert.deepEqual(await run(t, "#{created-pr-number}", ["#123"]), []);
});

// 前回の実行で修正PRを作った後にコメントの投稿に失敗した場合、再実行では修正PRを作らないため、既存の修正PRの番号でコメントする
test("comments with the existing fix PR number when no fix PR was created", async (t: TestContext) => {
  assert.deepEqual(await run(t, "#{created-pr-number}", [], null, [456]), [
    "#456",
  ]);
});

test("does not comment again with the existing fix PR number", async (t: TestContext) => {
  assert.deepEqual(
    await run(t, "#{created-pr-number}", ["#456"], null, [456]),
    [],
  );
});

test("does not comment when there is no fix PR", async (t: TestContext) => {
  assert.deepEqual(await run(t, "#{created-pr-number}", [], null, []), []);
});

// Create PullRequestが実行されなかった場合、その出力は空文字列になる
test("comments with the existing fix PR number when the created PR number is empty", async (t: TestContext) => {
  assert.deepEqual(await run(t, "#{created-pr-number}", [], "", [456]), [
    "#456",
  ]);
});
