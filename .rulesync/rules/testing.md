---
root: false
targets:
  - "*"
globs:
  - "tests/**/*"
description: テストの仕組みと書き方
---

# テスト（`tests/`）

- `src/*.ts`は拡張子なしのimportを使っているため、テストからは直接importせず、`tsx/esm/api`の`tsImport`で読み込む。
- `push.test.mts`は、偽の`git`（`tests/mock_git.sh`から`tests/mock_git.mts`を呼ぶ）を`PATH`に置いて、`src/push.sh`を`bash`で実行する。偽の`git`は、呼び出しごとの引数をJSON Lines形式で`MOCK_GIT_LOG`に記録する。終了コードや出力は`MOCK_*`環境変数で制御する。
