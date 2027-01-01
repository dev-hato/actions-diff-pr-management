"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fixBranchName = fixBranchName;
function fixBranchName() {
    const prefix = process.env.BRANCH_NAME_PREFIX || "";
    const ref = process.env.HEAD_REF;
    return ref ? `${prefix}-${ref}` : prefix;
}
