---
root: false
targets:
  - "*"
globs:
  - "README.md"
  - "README.template.md"
  - "action.yml"
  - "scripts/format/**/*"
description: README.mdの編集方法
---

# `README.md`

`README.md`は`README.template.md`から生成します。
生成される部分ではなく、テンプレートと`action.yml`の`description`や`inputs:`を編集してください。
テンプレートは`envsubst`で処理されるため、`$`をそのまま書かないでください。
