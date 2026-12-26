"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.script = script;
const fix_branch_1 = require("./fix_branch");
const get_pull_requests_1 = require("./get_pull_requests");
async function script(github, ctx) {
    const headName = (0, fix_branch_1.fixBranchName)();
    for (const pull of await (0, get_pull_requests_1.getPullRequests)(github, ctx)) {
        // 修正PRをcloseする (修正PRのstateをclosedに更新する)
        const pullsUpdateParams = {
            owner: ctx.repo.owner,
            repo: ctx.repo.repo,
            pull_number: pull.number,
            state: "closed",
        };
        console.log("call pulls.update:", pullsUpdateParams);
        await github.rest.pulls.update(pullsUpdateParams);
        // 修正PRのブランチを削除する
        const gitDeleteRefParams = {
            owner: ctx.repo.owner,
            repo: ctx.repo.repo,
            ref: "heads/" + headName,
        };
        console.log("call git.deleteRef:", gitDeleteRefParams);
        await github.rest.git.deleteRef(gitDeleteRefParams);
    }
}
