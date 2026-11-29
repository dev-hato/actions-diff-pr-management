import type { TestContext } from "node:test";

// テストの間だけ環境変数を設定し、テストの終了後に元の値へ戻す
export function setEnv(t: TestContext, env: Record<string, string>) {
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
