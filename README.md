# actions-diff-pr-management

PRのブランチに対して、フォーマッタを実行した結果をPRにするGitHub Actionsです。

[元のPR #96](https://github.com/dev-hato/actions-diff-pr-management/pull/96)に対する[修正PR #98](https://github.com/dev-hato/actions-diff-pr-management/pull/98)のように、整形やコード生成による差分だけを確認してマージできます。

## 使い方

次の例では、プロジェクトの`npm run format`が成功したときだけ差分を処理します。
元のPRを閉じたときに修正PRも閉じるため、`types`に`closed`を含めます。
`if: github.event.action != 'closed'`でチェックアウトと整形をスキップし、このアクションだけを実行します。

<!-- jscpd:ignore-start -->

```yaml
on:
  pull_request:
    types: [opened, synchronize, reopened, closed]

permissions:
  contents: write
  pull-requests: write

jobs:
  format:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        if: github.event.action != 'closed'
        with:
          ref: ${{ github.event.pull_request.head.sha }}
          persist-credentials: false
      - if: github.event.action != 'closed'
        run: |
          npm ci --ignore-scripts
          npm run format
      - uses: dev-hato/actions-diff-pr-management@b957ca856b3a29dd65b6cd3c932be45ad297f442 # v2.6.0
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          branch-name-prefix: fix-format
```

<!-- jscpd:ignore-end -->

`GITHUB_TOKEN`でPRを作成するには、リポジトリのActions設定でPRの作成を許可します。
PRのコードを実行するジョブに`pull_request_target`を使わないでください。
フォークのコードに書き込み権限を渡すおそれがあります。

## 差分が見つかったとき

- 同じリポジトリのPRでは、元のPRの作業ブランチ宛てに修正PRを出し、既定では処理の最後にジョブを失敗させる。
- 例の設定で元のブランチが`feature/api`なら、修正ブランチは`fix-format-feature/api`になる。再実行時は修正ブランチにforce pushするため、手動で追加したコミットは上書きされる。複数のジョブで使う場合は`branch-name-prefix`を分ける。
- `git add -A`で差分を集めるため、新規ファイルも対象になる。`working-directory`は実行場所を指定する引数で、対象ファイルをその配下に限定しない。
- フォークからのPRでは差分をログに出し、`exit-failure`にかかわらずジョブを失敗させる。修正PRの作成、更新、クローズは行わない。

修正を取り込んで差分がなくなるか、元のPRが閉じられると、開いている修正PRを閉じてそのブランチを削除します。

`push`、`schedule`、`workflow_dispatch`、`repository_dispatch`では、実行対象のブランチ宛てに修正PRを出します。
`merge_group`では修正PRを操作せず、既定では差分があれば失敗します。

## 引数

|        引数名         |                                                                             説明                                                                              | 必須 |                      デフォルト値                       |
| :-------------------: | :-----------------------------------------------------------------------------------------------------------------------------------------------------------: | :--: | :-----------------------------------------------------: |
|     github-token      |                                                                      GitHubのトークン。                                                                       |  O   |                                                         |
|  branch-name-prefix   |                                                                      branch名の接頭語。                                                                       |      |                           fix                           |
|    pr-title-prefix    |                                                                    PRのタイトルの接頭語。                                                                     |      |                           fix                           |
| pr-description-prefix |                                                                        本文の接頭語。                                                                         |      |                                                         |
|       pr-labels       |                                                         PRに付与するラベル。カンマ区切りで指定する。                                                          |      |                                                         |
|  created-pr-comment   | 修正PRを作成した際に、元のPRに投稿するコメント。作成した修正PRの番号に置き換える`{created-pr-number}`を含める必要がある。空文字列を指定するとコメントしない。 |      | #{created-pr-number} が作成されたので確認してください。 |
|     exit-failure      |                                                             実行完了時にCIを失敗させるかどうか。                                                              |      |                          true                           |
|   working-directory   |                                                                    実行対象のディレクトリ                                                                     |      |                                                         |
|       no-verify       |                                                        `git commit`, `git push`時のフックを無効化する                                                         |      |                          false                          |

### 元のPRへの通知

たとえば`created-pr-comment: "整形結果は #{created-pr-number} です。"`と指定すると、修正PRが98番なら`整形結果は #98 です。`と投稿します。

通知だけが失敗した場合は、差分が残っている間に再実行すると既存の修正PRの番号で投稿を再試行します。
投稿者を問わず同じ本文のコメントがあれば再投稿しません。

## 開発

[.node-version](.node-version)のNode.jsで`npm ci --ignore-scripts`を実行します。
[pre-commit](https://pre-commit.com/)の導入後に`pre-commit install`を実行すると、コミット時にGitleaksが秘密情報を検査します。

| 変更対象               | 更新と検証                                                                                                                                     |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/`                 | `npm test`で検証し、`npx tsc`で生成した`dist/`もコミットします。                                                                               |
| `README.md`            | [テンプレート](README.template.md)と[action.yml](action.yml)を編集します。[format](.github/workflows/format.yml)が説明と引数表を埋め込みます。 |
| エージェント向けの指示 | [rulesyncの設定元](.rulesync/rules/)を編集し、`npx --no-install rulesync generate`を実行します。                                               |

### Actionsのlockfile

`uses:`を変更したら、[update-actions-lock](.github/workflows/update-actions-lock.yml)と同じ版の`github/gh-actions-lock`を使います。
初回は`gh extension install github/gh-actions-lock --pin <バージョン>`で導入します。
次のコマンドで既存のSHA固定を維持しながら[actions.lock](.github/workflows/actions.lock)を再生成し、変更と一緒にコミットします。

```sh
gh actions-lock --relock --no-narrow --no-interactive
gh actions-lock --verify --no-narrow
```
