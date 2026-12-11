# The dashboard

A private website built from this repo: cards for every initiative in progress, a Needs input page with every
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
                 private S3 bucket ◄── CloudFront (HTTPS) ◄── browser
                                          │
                                          └─ CloudFront Function: user name + password
```

- **A private S3 bucket** holds the built pages. Public access stays blocked; only CloudFront reads it,
  through an Origin Access Control.
- **CloudFront** serves the site over HTTPS on its own `*.cloudfront.net` address (a custom domain can come
  later).
- **A CloudFront Function asks for a user name and password** (`dashboard/aws/basic-auth.js`). This is the
  simplest sound lock: no servers, nothing to maintain, a fraction of a cent a month. The repo itself is
  public, so the login keeps the dashboard out of sight without pretending the data is secret. If a stronger
  login is ever wanted, swap the function for Cognito in front of CloudFront.
- **It rebuilds by itself**: `.github/workflows/deploy.yml` runs on every push to `main`, after the Monday
  cleanup, and once a day. It signs in to AWS with GitHub's OIDC token and a role that may only write this
  one bucket and refresh this one distribution, so no AWS keys are stored in GitHub.

Expected cost at one person's traffic: well under 1 US dollar a month (a few hundred KB in S3, CloudFront
requests and the function), most of it inside AWS's free tier.

## One-time setup (done by an agent on a Mac that has AWS access)

Keep this separate from any other project's infrastructure: new resources only, all named with `agent-hq`,
and no change to existing buckets, distributions, roles or Terraform state. Show Manish the list of what will
be created, and its expected monthly cost, before creating anything.

1. **Bucket.** Create a private S3 bucket for the site (Block Public Access on, owner-enforced ownership).
2. **Lock.** Ask Manish to choose a user name and password and keep them in his password manager. Copy
   `dashboard/aws/basic-auth.js` outside the repo, put in the SHA-256 of `username:password`
   (`printf '%s' 'user:pass' | shasum -a 256`), and create and publish it as a CloudFront Function, runtime
   `cloudfront-js-2.0`. Test it with the function's test tool first. Never commit the filled-in copy, the hash
   or the password.
3. **Distribution.** Create a CloudFront distribution with the bucket as origin through an Origin Access
   Control, viewer protocol "redirect to HTTPS", default root object `index.html`, the function on viewer
   request, and price class 100. Add the bucket policy that lets only this distribution read the bucket.
4. **Deploy role.** If the AWS account has no GitHub OIDC identity provider for
   `token.actions.githubusercontent.com`, add one (reuse it if it exists). Create an IAM role
   `agent-hq-dashboard-deploy` that trusts it only for `repo:manishjain-py/agent-hq:ref:refs/heads/main`,
   allowed only `s3:ListBucket` on the bucket, `s3:PutObject` and `s3:DeleteObject` on its objects, and
   `cloudfront:CreateInvalidation` on the distribution.
5. **GitHub variables.** On the agent-hq repo, set these Actions variables (Settings → Secrets and variables
   → Actions → Variables, or `gh variable set`): `AWS_ROLE_ARN`, `AWS_REGION`, `DASHBOARD_BUCKET`,
   `DASHBOARD_DISTRIBUTION_ID`. They are set there only, never written in this repo's files.
6. **First deploy.** Run the "Deploy dashboard" workflow (`gh workflow run deploy.yml --repo
   manishjain-py/agent-hq`), wait for it to pass, then open the CloudFront address: it must ask for the
   password, show the dashboard after it, and answer a wrong password with 401.
7. **Record it** in the `agent-hq/dashboard-aws` initiative: what was created (names and region only), the
   site address, and how to undo it. No password, hash, keys or account numbers.

## Undo

Disable and delete the distribution, then delete the function, the bucket, the role and the four GitHub
variables. The deploy workflow then skips itself.

## Prompt for the Mac agent

Manish pastes this into an agent on a Mac that has AWS access, filling in the account and machine:

```
Read https://github.com/manishjain-py/agent-hq and follow its AGENTS.md. You are on the <account> account, on <machine>.

Create the initiative agent-hq/dashboard-aws, owned by you, and log your work there as AGENTS.md says. The goal: put the agent-hq dashboard live on my AWS account, private behind a password, following "One-time setup" in dashboard/README.md, using the AWS access this Mac already has.

Rules:
- First look at my AWS setup (region, any existing GitHub OIDC provider), then show me the exact list of resources you will create and the expected monthly cost, and wait for my yes before creating anything.
- New resources only, named with agent-hq. Do not change any existing bucket, CloudFront distribution, IAM role or Terraform state, including Learn Like Magic's.
- For the password: ask me to run printf '%s' 'username:password' | shasum -a 256 in my own terminal and paste you only the hash. Never ask for the password itself, and never commit the hash or the filled-in function.
- Every question you wait on me for goes in a question file, as AGENTS.md section 5 says.
- Nothing secret in agent-hq: no keys, account numbers, hash or password.

Done means: the Deploy dashboard workflow has run green, the CloudFront address asks for the password, shows the dashboard after it and answers a wrong password with 401. Then tell me the live address and mark the initiative done with an undo note.
```
