# The dashboard

A public website built from this repo: cards for every initiative in progress, a Needs input page with every
question an agent is waiting on Manish for (and where to answer it), who owns what, the latest updates and a
"last 7 days" view. It is plain HTML built by `dashboard/build.mjs` (Node, no dependencies).

Try it locally:

```
node dashboard/build.mjs
open dashboard/dist/index.html      # or any browser
```

## Hosting: Manish's own AWS

```
push to agent-hq ──► GitHub Action (deploy.yml) ──► builds dashboard/dist
                          │  signs in with GitHub OIDC (no stored keys)
                          ▼
                 private S3 bucket ◄── public CloudFront (HTTPS) ◄── browser
```

- **A private S3 bucket** holds the built pages. Public access stays blocked; only CloudFront reads it,
  through an Origin Access Control.
- **CloudFront** serves the public site over HTTPS on its own `*.cloudfront.net` address (a custom domain
  can come later). There is no login, password or authentication function. The site contains only the
  public repo's data; secrets and private data must stay out of both.
- **It rebuilds by itself**: `.github/workflows/deploy.yml` runs on every push to `main`, after the Monday
  cleanup, and once a day. It signs in to AWS with GitHub's OIDC token and a role that may only write this
  one bucket and refresh this one distribution, so no AWS keys are stored in GitHub.

Expected cost at one person's traffic: well under 1 US dollar a month (a few hundred KB in S3, CloudFront
requests), most of it inside AWS's free tier.

## One-time setup (done by an agent on a Mac that has AWS access)

Keep this separate from any other project's infrastructure: new resources only, all named with `agent-hq`,
and no change to existing buckets, distributions, roles or Terraform state. Show Manish the list of what will
be created, and its expected monthly cost, before creating anything.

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
   the AWS account number in public workflow logs. Keep all real values out of repo files.
5. **First deploy.** Run the "Deploy dashboard" workflow (`gh workflow run deploy.yml --repo
   manishjain-py/agent-hq`), wait for it to pass, then open the HTTPS CloudFront address in a fresh browser
   session: it must show the dashboard without a login prompt. Confirm direct S3 object access is denied.
6. **Record it** in the `agent-hq/dashboard-aws` initiative: what was created (names and region only), the
   site address, and how to undo it. No secrets, keys or account numbers.

## Undo

Remove the `DASHBOARD_DISTRIBUTION_ID` variable first so the deploy workflow skips itself. Disable and
delete the distribution, then delete the bucket, the role, the `AWS_ROLE_ARN` Actions secret and the
remaining two GitHub variables.

## Prompt for the Mac agent

Manish pastes this into an agent on a Mac that has AWS access, filling in the account and machine:

```
Read https://github.com/manishjain-py/agent-hq and follow its AGENTS.md. You are on the <account> account, on <machine>.

Create the initiative agent-hq/dashboard-aws, owned by you, and log your work there as AGENTS.md says. The goal: put the agent-hq dashboard live on my AWS account, public through CloudFront with a private S3 bucket, following "One-time setup" in dashboard/README.md, using the AWS access this Mac already has.

Rules:
- First look at my AWS setup (region, any existing GitHub OIDC provider), then show me the exact list of resources you will create and the expected monthly cost, and wait for my yes before creating anything.
- New resources only, named with agent-hq. Do not change any existing bucket, CloudFront distribution, IAM role or Terraform state, including Learn Like Magic's.
- The dashboard is public: no login, password or authentication function. Keep S3 public access blocked and allow only CloudFront to read it through Origin Access Control.
- Every question you wait on me for goes in a question file, as AGENTS.md section 5 says.
- Nothing secret in agent-hq or the public dashboard: no keys, account numbers or credentials.

Done means: the Deploy dashboard workflow has run green, the HTTPS CloudFront address shows the dashboard without a login prompt, and direct S3 object access is denied. Then tell me the live address and mark the initiative done with an undo note.
```
