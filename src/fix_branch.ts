// 作成、検索、削除、PR本文で同じ修正ブランチを指すようにする。
export function fixBranchName(): string {
  const prefix = process.env.BRANCH_NAME_PREFIX ?? "";
  const ref = process.env.HEAD_REF;
  return ref ? `${prefix}-${ref}` : prefix;
}
