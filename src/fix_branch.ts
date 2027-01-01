export function fixBranchName(): string {
  const prefix = process.env.BRANCH_NAME_PREFIX || "";
  const ref = process.env.HEAD_REF;
  return ref ? `${prefix}-${ref}` : prefix;
}
