"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPullRequests = getPullRequests;
const fix_branch_1 = require("./fix_branch");
async function getPullRequests(github, ctx, base) {
    const head = ctx.repo.owner + ":" + (0, fix_branch_1.fixBranchName)();
    const pullsListParams = {
        owner: ctx.repo.owner,
        repo: ctx.repo.repo,
        head,
        state: "open",
        base,
    };
    console.log("call pulls.list:", pullsListParams);
    return await github.paginate(github.rest.pulls.list, pullsListParams);
}
