# The dashboard

The [public dashboard](https://dzf1km93hjhtv.cloudfront.net/) shows initiatives, owners, recent updates and questions waiting
for Manish. Anyone can open it without signing in. The pages are built from this repo by
`dashboard/build.mjs` using Node with no external dependencies.

Each agent tag and six-character session ID appear together. The Agents page lists each pair
separately, even if two chats share a laptop and the account is unknown. Project conversations
have their own section on the home page and do not count as paused work.

Try it locally

```
node --test tests/session.test.mjs
node dashboard/build.mjs
open dashboard/dist/index.html      # or any browser
```

## Live deployment

CloudFront redirects HTTP visitors to HTTPS and signs each request it sends to the private S3 origin.
A direct anonymous request for `index.html` at S3 returns `403`.

| Resource | Live configuration |
| --- | --- |
| S3 | `agent-hq-dashboard-manishjain-py` in `us-east-1`, with Block Public Access and bucket-owner-enforced ownership |
| CloudFront | Distribution labeled `agent-hq-dashboard`, Price Class 100, with origin access control `agent-hq-dashboard-oac` |
| IAM | Role `agent-hq-dashboard-deploy` and inline policy `agent-hq-dashboard-publish`, using the account’s existing GitHub OIDC provider |

[Deploy dashboard](https://github.com/manishjain-py/agent-hq/actions/workflows/deploy.yml) runs on pushes to
`main`, after the weekly cleanup, daily at 01:15 UTC, and on manual dispatch. It builds the pages, uploads
them to S3 and invalidates the CloudFront cache. Its role can list the site bucket, publish or delete its
objects, and invalidate this distribution.

Expected cost at one person's traffic: well under 1 US dollar a month (a few hundred KB in S3, CloudFront
requests), most of it inside AWS's free tier.

## One-time setup

Hosting was provisioned on 2026-12-11. Routine updates use the existing workflow. For a fresh deployment,
inspect the AWS region and OIDC provider, then get Manish’s approval for the new `agent-hq` resources and
expected cost. Keep other projects’ infrastructure and Terraform state outside this deployment.

1. **Bucket.** Create a private S3 bucket for the site (Block Public Access on, owner-enforced ownership).
2. **Distribution.** Create a public CloudFront distribution with the bucket as origin through an Origin
   Access Control, viewer protocol "redirect to HTTPS", default root object `index.html`, and price class
   100. Add the bucket policy that lets only this distribution read the bucket. Do not add viewer
   authentication.
3. **Deploy role.** If the AWS account has no GitHub OIDC identity provider for
   `token.actions.githubusercontent.com`, add one (reuse it if it exists). Create an IAM role
   `agent-hq-dashboard-deploy` with audience `sts.amazonaws.com` and an exact `main` subject match.
   This repo uses immutable OIDC subjects (`use_immutable_subject: true`). Read its current
   `sub_claim_prefix` from the [repository OIDC settings API](https://docs.github.com/en/rest/actions/oidc#get-the-customization-template-for-an-oidc-subject-claim-for-a-repository)
   (API version `2026-03-10`) and append `:ref:refs/heads/main`. The format is
   `repo:manishjain-py@OWNER_ID/agent-hq@REPO_ID:ref:refs/heads/main`; replace the placeholders privately
   with the current IDs. The older name-only subject does not match this repo. See GitHub's
   [immutable subject guidance](https://docs.github.com/en/actions/reference/security/oidc#immutable-subject-claims).
   Allow only `s3:ListBucket` on the bucket, `s3:PutObject` and `s3:DeleteObject` on its objects, and
   `cloudfront:CreateInvalidation` on the distribution.
4. **GitHub secret and variables.** In this repo's Settings → Secrets and variables → Actions, store
   `AWS_ROLE_ARN` as an encrypted Actions **secret** (Secrets tab, or `gh secret set`), since the ARN
   contains the AWS account number. Set `AWS_REGION`, `DASHBOARD_BUCKET` and
   `DASHBOARD_DISTRIBUTION_ID` as Actions **variables** (Variables tab, or `gh variable set`). Set the
   distribution variable last: the deploy job skips while it is empty. The credentials action also masks
   the AWS account number in public workflow logs. Keep the role ARN, AWS account number and credentials out of repo files.
5. **First deploy.** Run the "Deploy dashboard" workflow (`gh workflow run deploy.yml --repo
   manishjain-py/agent-hq`), wait for it to pass, then open the HTTPS CloudFront address in a fresh browser
   session: it must show the dashboard without a login prompt. Confirm direct S3 object access is denied.
6. **Record it** in the `agent-hq/dashboard-aws` initiative: what was created (names and region only), the
   site address, and how to undo it. No secrets, keys or account numbers.

## Undo

1. Remove the `DASHBOARD_DISTRIBUTION_ID` Actions variable and wait for any running deploy to finish.
2. Disable the `agent-hq-dashboard` distribution. Wait for CloudFront to report `Deployed`, then delete the distribution using its current ETag.
3. Delete the released origin access control, `agent-hq-dashboard-oac`.
4. Empty and delete the site bucket, `agent-hq-dashboard-manishjain-py`, in `us-east-1`.
5. Remove the inline policy `agent-hq-dashboard-publish` and then delete its role, `agent-hq-dashboard-deploy`.
6. Remove the `AWS_ROLE_ARN` Actions secret and the `AWS_REGION` and `DASHBOARD_BUCKET` Actions variables.

Keep the shared GitHub OIDC provider in place.
