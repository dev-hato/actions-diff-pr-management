"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.script = script;
async function script(github, ctx) {
    const createdPRComment = process.env.CREATED_PR_COMMENT || "";
    // 空のコメントは投稿できないため、created-pr-commentが空の場合はコメントしない
    if (createdPRComment === "") {
        return;
    }
    // {created-pr-number}をすべて置き換える。tsconfigのtargetではreplaceAllを使えないため、splitとjoinを使う
    const commentBody = createdPRComment
        .split("{created-pr-number}")
        .join(process.env.CREATED_PR_NUMBER || "");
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
