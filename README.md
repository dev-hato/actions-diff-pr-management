# actions-diff-pr-management

PRのブランチに対して、フォーマッタを実行した結果をPRにするGitHub Actionsです。

本Actionsを使ったCIが再度実行されると修正PRにforce pushされます。

`pull_request`トリガーで修正PRを作成した場合は、修正PRに気付けるよう、元のPRに修正PRを知らせるコメントを投稿します。
コメントの文言は`created-pr-comment`で変更できます。

また、本Actionsを使わずにフォーマットを修正した場合や元のPRを閉じた場合、自動的にPRを閉じます。

## 使い方

<!-- jscpd:ignore-start -->

```yaml
on:
  pull_request:
    types:
      - opened
      - synchronize
      - reopened
      - closed # 元のPRを閉じた際に本Actionsが出したPRを自動的に閉じるために必要 (このtypeの場合は本Actionsのstepのみ実行する)

permissions:
  contents: write
  pull-requests: write

jobs:
  diff-pr-management:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
        if: github.event_name != 'pull_request' || github.event.action != 'closed'
        with:
          fetch-depth: 0
          ref: ${{ github.event.pull_request.head.sha || github.sha }}
      - if: github.event_name != 'pull_request' || github.event.action != 'closed'
        run: hoge fmt # FIXME フォーマッタを走らせる
      - uses: dev-hato/actions-diff-pr-management@v1
        if: success() || failure()
        with:
          github-token: ${{secrets.GITHUB_TOKEN}}
```

<!-- jscpd:ignore-end -->

## 例

- 元のPR: <https://github.com/dev-hato/actions-diff-pr-management/pull/96>
- 本Actionsによって作成されたPR: <https://github.com/dev-hato/actions-diff-pr-management/pull/98>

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

## 対応しているトリガー

- pull_request
- push
- schedule
- workflow_dispatch
- repository_dispatch

### フォークからのPR

`pull_request`トリガーでは、フォークからのPRの場合はトークンが読み取り専用になり、修正PRを作れません。
そのため、フォークからのPRでは修正PRの作成、更新、クローズはせず、差分がある場合は`exit-failure`にかかわらずCIを失敗させます。

### `pull_request_target`を使わないでください

本Actionsの前のstepでは、PRのコードを使ってフォーマッタを実行します。
`pull_request`トリガーでは、フォークからのPRの場合はトークンが読み取り専用になります。
一方、`pull_request_target`トリガーでは、トークンに書き込み権限があります。
そのため、PRのコードをcheckoutしてフォーマッタを実行すると、PRに含まれる悪意あるコードが書き込み権限のあるトークンを使えてしまいます。

## 開発

### Actionsのlockfile

Actionsの依存関係は`.github/workflows/actions.lock`で固定しています。
ワークフローやaction.ymlの`uses:`を変更したら、次のコマンドで更新し、変更したファイルと一緒にコミットします。
`--no-narrow`を付けると、既存のコミットハッシュによる固定を維持できます。

```sh
gh extension install github/gh-actions-lock --pin v0.3.0
gh actions-lock --no-narrow
gh actions-lock --verify --no-narrow
```

lockfileは自動生成するため、手で編集しないでください。
PRでは`verify-lockfile`ワークフローで整合性を検証します。

### 設定

<https://pre-commit.com/>の手順に従って`pre-commit`をインストールします。  
これにより、コミット時にクレデンシャルが含まれていないかの検査が行われるようになります。
