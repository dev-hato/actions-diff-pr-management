import type { TestContext } from "node:test";
import assert from "node:assert/strict";
import test from "node:test";
import { tsImport } from "tsx/esm/api";

// src を tsx で読み込む (src は拡張子なしの import を使っているため、node 単体では読み込めない)
const { script }: typeof import("../src/create_a_comment.ts") = await tsImport(
  "../src/create_a_comment.ts",
  import.meta.url,
);

type Github = Parameters<typeof script>[0];
type Context = Parameters<typeof script>[1];

const ctx = { repo: { owner: "owner", repo: "repo" } } as Context;

function setEnv(t: TestContext, env: Record<string, string>) {
  const original: NodeJS.ProcessEnv = { ...process.env };
  t.after(() => {
    for (const key of Object.keys(env)) {
      if (original[key]) {
        process.env[key] = original[key];
      } else {
        delete process.env[key];
      }
    }
  });
  Object.assign(process.env, env);
}

// 既存のコメントを返し、投稿したコメントの本文を記録する偽のgithub
function mockGithub(existingBodies: string[]): {
  github: Github;
  createdBodies: string[];
} {
  const createdBodies: string[] = [];
  const github = {
    paginate: async () => existingBodies.map((body: string) => ({ body })),
    rest: {
      issues: {
        listComments: () => {},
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
): Promise<string[]> {
  setEnv(t, {
    CREATED_PR_COMMENT: createdPrComment,
    CREATED_PR_NUMBER: "123",
    ORIGINAL_PR_NUMBER: "1",
  });
  const { github, createdBodies } = mockGithub(existingBodies);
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

test("posts the comment as is without {created-pr-number}", async (t: TestContext) => {
  assert.deepEqual(await run(t, "修正PRを確認してください。"), [
    "修正PRを確認してください。",
  ]);
});

test("does not comment when created-pr-comment is empty", async (t: TestContext) => {
  assert.deepEqual(await run(t, ""), []);
});

test("does not comment when the same comment already exists", async (t: TestContext) => {
  assert.deepEqual(await run(t, "#{created-pr-number}", ["#123"]), []);
});
