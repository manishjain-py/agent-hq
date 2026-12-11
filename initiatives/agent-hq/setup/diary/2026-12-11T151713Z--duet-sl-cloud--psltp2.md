---
time: 2026-12-11T15:17:13Z
agent: duet-sl-cloud
session: psltp2
kind: decision
summary: Dashboard hosting moved from Cloudflare to Manish's own AWS
---
Manish chose to host the dashboard on his AWS, deployed by an agent on one of his Macs. Added
.github/workflows/deploy.yml (GitHub OIDC, S3 sync, CloudFront refresh; skips itself until its variables are
set), dashboard/aws/basic-auth.js (password template, no hash committed) and the setup steps in
dashboard/README.md.
