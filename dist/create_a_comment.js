"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.script = script;
const get_pull_requests_1 = require("./get_pull_requests");
async function script(github, ctx) {
    const createdPRComment = process.env.CREATED_PR_COMMENT || "";
    // 空のコメントは投稿できないため、created-pr-commentが空の場合はコメントしない
    if (createdPRComment === "") {
        return;
    }
    const createdPRNumber = await getCreatedPRNumber(github, ctx);
    // 知らせる修正PRがないため、コメントしない
    if (createdPRNumber === "") {
        return;
    }
    // {created-pr-number}をすべて置き換える
    // action.ymlの検証で使うcontainsは大文字と小文字を区別しないため、置き換えでも区別しない
    const commentBody = createdPRComment.replace(/\{created-pr-number\}/gi, createdPRNumber);
    // 同じコメントを何度も投稿するとしつこいため、同じ本文のコメントがすでにあれば投稿しない。
    // 投稿者は確認しない。他の人が同じ本文を投稿していても、それで修正PRに気付けるため問題ない。
    const issuesListCommentsParams = {
        owner: ctx.repo.owner,
        repo: ctx.repo.repo,
        issue_number: Number(process.env.ORIGINAL_PR_NUMBER),
    };
    console.log("call issues.listComments:");
    console.log(issuesListCommentsParams);
    const comments = await github.paginate(github.rest.issues.listComments, issuesListCommentsParams);
    if (comments.some(({ body }) => body === commentBody)) {
        return;
    }
    const issuesCreateCommentParams = {
        owner: ctx.repo.owner,
        repo: ctx.repo.repo,
        issue_number: Number(process.env.ORIGINAL_PR_NUMBER),
        body: commentBody,
    };
    console.log("call issues.createComment:");
    console.log(issuesCreateCommentParams);
    await github.rest.issues.createComment(issuesCreateCommentParams);
}
// 修正PRの番号を返す。修正PRがない場合は空文字列を返す。
// 修正PRを作った後にコメントの投稿に失敗した場合、再実行では修正PRを作らずCREATED_PR_NUMBERが設定されない。
// その場合でもコメントできるよう、既存の修正PRの番号を使う。
async function getCreatedPRNumber(github, ctx) {
    if (process.env.CREATED_PR_NUMBER) {
        return process.env.CREATED_PR_NUMBER;
    }
    const pulls = await (0, get_pull_requests_1.getPullRequests)(github, ctx, process.env.HEAD_REF);
    if (pulls.length === 0) {
        return "";
    }
    // 同じheadとbaseのPRは1つしか開けないため、既存の修正PRは多くても1つである
    return String(pulls[0].number);
}
