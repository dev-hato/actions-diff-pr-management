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

`CLAUDE.md`、`AGENTS.md`、`.claude/rules/`はrulesyncで生成しています。
`.github/`の`copilot-instructions.md`と`instructions/`も同様です。
直接編集せず、`.rulesync/rules/`を編集してから`npx --no-install rulesync generate`を実行してください。

## コマンド

- ビルド： `npx tsc`。npmのbuildスクリプトはない。
- テストケース単位の実行： `node --test --test-name-pattern="<正規表現>" tests/push.test.mts`

## IssueとPull Request

- レビューで脆弱性を見つけた場合は、公開のIssueやPRに詳細を書かず、まず報告する。
- IssueやPRを作成する前に、同様のIssueやPRがすでにないかを確認する。
  - IssueとPRの両方を、クローズ済みのものも含めて検索する。
  - Issueは`gh issue list --state all --search "<キーワード>"`で検索する。
  - PRは`gh pr list --state all --search "<キーワード>"`で検索する。
  - 同様のものが見つかった場合は、新しく作成せず、そのIssueやPRを報告して対応を相談する。
- PRのタイトルと本文を、実際の変更と一致させる。レビュー中に実装を変えたら、本文も更新する。
- 本Actionsでは不要に見える変更を加える場合は、必要な理由を書く。レビュアーが質問しなくても分かるようにする。
  - 理由はPRの本文、コードのコメント、またはその両方に書く。
  - 今後コードを読む人の役に立つ理由は、コードのコメントに書く。
- 署名のないコミットをpushしない。rulesetの`Require signed commits`は`main`だけが対象で、PRのブランチへのpushは拒否されない。
  - push前に、`git cat-file commit <コミット>`の出力に`gpgsig`があることを、pushするすべてのコミットで確認する。
  - 署名に失敗した場合は、`--no-gpg-sign`などで署名を外さず、コミットを中断して報告する。
- レビューが付いたPRでは、force pushしない。レビューとコミットの前後関係が崩れ、レビュアーが追えなくなるため。
  - 修正は新しいコミットとして積み、通常のpushをする。既存のコミットへのsquashやamend、rebaseはしない。
