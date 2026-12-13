---
root: true
targets:
  - "*"
globs:
  - "**/*"
description: 本リポジトリで作業する際のAIエージェント向けのガイド
---

# 本リポジトリで作業する際のガイド

README、コメント、PRの文章、コミットメッセージは日本語で書きます。

`CLAUDE.md`、`AGENTS.md`、`.github/copilot-instructions.md`はrulesyncで生成しています。
直接編集せず、`.rulesync/rules/`を編集してから`npx --no-install rulesync generate`を実行してください。

## コマンド

- ビルド： `npx tsc`。`src/*.ts`を`dist/*.js`（CommonJS）にコンパイルする。npmのbuildスクリプトはない。
- テストケース単位の実行： `node --test --test-name-pattern="<正規表現>" tests/push.test.mts`
- シェルスクリプトは`shfmt`のスタイル（タブでインデント）に従う。
- 日本語の文章（READMEなど）の校正： `npx textlint README.md README.template.md`
- READMEの再生成： `bash scripts/format/format/update_readme.sh`
  - `yq`と`envsubst`が必要。`INPUTS`は`scripts/format/format/get_inputs_markdown.ts`で作る。

## コードの決まりごと

- `dist/`はコミットし、`action.yml`から直接使う。`src/*.ts`を変更したら`npx tsc`を実行し、更新した`dist/`を`src`と一緒にコミットする。
- `action.yml`の後続のstepは、`inputs`ではなく**Set env**が`GITHUB_ENV`に書き込んだ環境変数から設定を読む。
- TypeScriptやJavaScriptでは、変数を`const`で宣言する。再代入が必要にならない書き方を選ぶ。
  - 条件で値を変える場合は、三項演算子や、値を返す関数を使う。
  - 配列やオブジェクトは、`map`、`filter`、`reduce`、スプレッド構文などで新しく作る。
  - どうしても再代入が避けられない場合だけ`let`を使い、理由をコメントに書く。
- コメントは、説明する行やブロックの直前に書く。コードを移動したら、コメントも一緒に移動する。
- すでに分かっている値は、そのまま渡す。他の値から計算し直さない。
  - たとえば、`duration = end - start`を計算した後に`start + duration`で`end`を求め直さない。
- 関係する複数の値には、同じ検証や補正をする。一部の値だけを検証すると、値の間で食い違いが起きる。

## セキュリティ

本Actionsは、書き込み権限のあるトークンを使い、他人が作ったPRのブランチ名やタイトルを扱います。
実装やレビューでは、正しく動くかに加えて、悪意ある入力や操作に耐えられるかを必ず確認してください。

- ブランチ名、PRのタイトル、inputsなどの外部から入る値は、攻撃者が自由に決められるものとして扱う。gitのref名には`` ` ``、`'`、`"`、`@`、`$`、`;`なども使える。
- 値の使い道ごとに、値が文字列やコードの外へ出られないようにする。
  - `action.yml`の`run:`や`script:`には`${{ }}`で埋め込まず、`env:`経由で渡す。
  - シェルでは変数を必ずダブルクォートで囲み、`eval`や文字列からのコマンド組み立てをしない。
  - `GITHUB_ENV`や`GITHUB_OUTPUT`には、改行で別の値を注入されないよう、ランダムなdelimiterのheredoc形式で書き込む。
  - 修正PRの本文のMarkdownやmermaidには、エスケープしてから埋め込む。
- トークンをログやエラーメッセージに出さない。
- force push、PRのclose、ブランチの削除の前に、本Actions以外の変更を消さないかを確認する。
- 新しい外部のActionsはコミットハッシュで固定する。依存パッケージは、公開から日が浅い版を避ける。
- セキュリティ上の問題を修正する際は、その問題が再現しないことを確かめるテストを必ず記述する。
  - 攻撃に使われる入力を使い、修正後はエスケープされたり拒否されたりして、結果が変わらないことを確かめる。
  - 修正前のコードではテストが失敗することを確認し、問題を実際に検出できるテストにする。
- レビューで脆弱性を見つけた場合は、公開のIssueやPRに詳細を書かず、まず報告する。

## テスト（`tests/`）

- `src/*.ts`は拡張子なしのimportを使っているため、テストからは直接importせず、`tsx/esm/api`の`tsImport`で読み込む。
- `push.test.mts`は、偽の`git`（`tests/mock_git.sh`から`tests/mock_git.mts`を呼ぶ）を`PATH`に置いて、`src/push.sh`を`bash`で実行する。偽の`git`は、呼び出しごとの引数をJSON Lines形式で`MOCK_GIT_LOG`に記録する。終了コードや出力は`MOCK_*`環境変数で制御する。

## `README.md`

`README.md`は`README.template.md`から生成します。
生成される部分ではなく、テンプレートと`action.yml`の`description`や`inputs:`を編集してください。
テンプレートは`envsubst`で処理されるため、`$`をそのまま書かないでください。

## IssueとPull Request

- IssueやPRを作成する前に、同様のIssueやPRがすでにないかを確認する。
  - IssueとPRの両方を、クローズ済みのものも含めて検索する。
  - Issueは`gh issue list --state all --search "<キーワード>"`で検索する。
  - PRは`gh pr list --state all --search "<キーワード>"`で検索する。
  - 同様のものが見つかった場合は、新しく作成せず、そのIssueやPRを報告して対応を相談する。
- PRのタイトルと本文を、実際の変更と一致させる。レビュー中に実装を変えたら、本文も更新する。
- 本Actionsでは不要に見える変更を加える場合は、必要な理由を書く。レビュアーが質問しなくても分かるようにする。
  - 理由はPRの本文、コードのコメント、またはその両方に書く。
  - 今後コードを読む人の役に立つ理由は、コードのコメントに書く。
- レビューが付いたPRでは、force pushしない。レビューとコミットの前後関係が崩れ、レビュアーが追えなくなるため。
  - 修正は新しいコミットとして積み、通常のpushをする。既存のコミットへのsquashやamend、rebaseはしない。
