"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fixBranchName = fixBranchName;
// 作成、検索、削除、PR本文で同じ修正ブランチを指すようにする。
function fixBranchName() {
    var _a;
    const prefix = (_a = process.env.BRANCH_NAME_PREFIX) !== null && _a !== void 0 ? _a : "";
    const ref = process.env.HEAD_REF;
    return ref ? `${prefix}-${ref}` : prefix;
}
