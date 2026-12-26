"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.script = script;
const fix_branch_1 = require("./fix_branch");
const generate_title_description_1 = require("./generate_title_description");
async function script(github, ctx) {
    const HEAD_REF = process.env.HEAD_REF || "";
    const headWithRepo = ctx.repo.owner + ":" + (0, fix_branch_1.fixBranchName)();
    const { title, body } = (0, generate_title_description_1.generateTitleDescription)();
    const pullsCreateParams = {
        owner: ctx.repo.owner,
        repo: ctx.repo.repo,
        head: headWithRepo,
        base: HEAD_REF,
        title,
        body,
    };
    console.log("call pulls.create:", pullsCreateParams);
    const createPullRes = await github.rest.pulls.create(pullsCreateParams);
    // 後続のstepで作成した修正PRの番号を使えるよう、stepの出力として返す
    return createPullRes.data.number;
}
