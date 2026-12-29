---
root: false
targets:
  - "*"
globs:
  - "README.md"
  - "README.template.md"
  - "action.yml"
  - "scripts/format/**/*"
description: README.mdの生成と校正の手順
---

# `README.md`

`README.md`は`README.template.md`から生成します。
生成される部分ではなく、テンプレートと`action.yml`の`description`や`inputs:`を編集してください。
テンプレートは`envsubst`で処理されるため、`$`をそのまま書かないでください。

- 再生成： `bash scripts/format/format/update_readme.sh`
  - `yq`と`envsubst`が必要。`INPUTS`は`scripts/format/format/get_inputs_markdown.ts`で作る。
- 校正： `npx textlint README.md README.template.md`
