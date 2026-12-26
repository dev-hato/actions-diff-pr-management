import type { GitHub } from "@actions/github/lib/utils";
import type { context } from "@actions/github";
import type { PaginatingEndpoints } from "@octokit/plugin-paginate-rest";
import type { RestEndpointMethodTypes } from "@octokit/plugin-rest-endpoint-methods";
import { fixBranchName } from "./fix_branch";

export async function getPullRequests(
  github: InstanceType<typeof GitHub>,
  ctx: typeof context,
  base?: string,
): Promise<
  PaginatingEndpoints["GET /repos/{owner}/{repo}/pulls"]["response"]["data"]
> {
  const head = ctx.repo.owner + ":" + fixBranchName();

  const pullsListParams: RestEndpointMethodTypes["pulls"]["list"]["parameters"] =
    {
      owner: ctx.repo.owner,
      repo: ctx.repo.repo,
      head,
      state: "open",
      base,
    };
  console.log("call pulls.list:", pullsListParams);
  return await github.paginate(github.rest.pulls.list, pullsListParams);
}
