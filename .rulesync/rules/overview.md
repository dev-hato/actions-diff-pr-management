---
root: true
targets:
  - "*"
globs:
  - "**/*"
description: 本リポジトリで作業する際のAIエージェント向けのガイド
---

# actions-diff-pr-management の開発

README、コメント、PR、コミットメッセージは日本語で書きます。
このガイドの編集元は`.rulesync/rules/overview.md`です。`npx --no-install rulesync generate`で各エージェント向けのファイルを更新します。

## 変更に応じた確認

- `action.yml`は`src/*.sh`と、`npx tsc`で作る`dist/*.js`を使う。TypeScriptの変更には配布物を含める。手順は`README.md`の開発欄を参照する。
- `npm test`で検証する。個別の実行例は`node --test --test-name-pattern="push" tests/push.test.mts`。拡張子なしのimportを解決するため、テストからは`tsx/esm/api`の`tsImport`で読み込む。
- pushのテストは`tests/mock_git.sh`と`tests/mock_git.mts`を使う。`MOCK_*`で応答を設定し、`MOCK_GIT_LOG`のJSON Linesで引数を確認する。
- READMEの編集元は`README.template.md`。`envsubst`が環境変数を展開するため、意図しない置換に注意する。再生成には`yq`と、`get_inputs_markdown.ts`で生成した表を環境変数`INPUTS`に渡す処理が必要になる。`.github/workflows/format.yml`に従い、`npx textlint README.md README.template.md`で確認する。

## PRとブランチを保護する

- 差分あり、差分解消、元PRのクローズ、フォーク、マージキューで書き込みの条件を確認する。強制更新や削除が対象外のブランチを巻き込まないか確認する。通知に失敗した後の再実行では、既存PRを使って重複なく復旧できるかも確認する。
- ブランチ名やタイトルは信頼しない。式をシェルやJavaScriptに直接展開せず、`env:`を通す。後続の修正処理は`Set env`が渡した値を使う。シェルでは変数を二重引用符で囲み、`eval`を避ける。
- `GITHUB_ENV`と`GITHUB_OUTPUT`の複数行の値にはランダムな区切りを使う。MarkdownとMermaidでは出力先に合わせてエスケープする。トークンはログやエラーに含めない。
- 外部アクションは完全なSHAで固定し、公開直後の依存を避ける。脆弱性は非公開で報告し、修正前に失敗する入力で回帰テストを追加する。

## 変更の共有

シェルはshfmtのタブ形式に合わせます。原則として`const`を使い、再代入には理由を添えます。関連する値は同じ基準で検証します。既知の値は再計算せず、説明コメントは対象の直前に置きます。

IssueとPRの作成前に、クローズ済みのものも含めて重複を調べます。
`gh issue list --state all --search "<キーワード>"`と`gh pr list --state all --search "<キーワード>"`を使います。
類似のものがあれば報告して相談します。PRには実際の変更と理由を反映し、レビュー後の修正は履歴を上書きせず追加コミットで送ります。
