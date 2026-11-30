import type { TestContext } from "node:test";

// テストの間だけ環境変数を設定し、テストの終了後に元の値へ戻す
// 値がundefinedの環境変数は、テストの間だけ削除する
export function setEnv(
  t: TestContext,
  env: Record<string, string | undefined>,
) {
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
  for (const [key, value] of Object.entries(env)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}
