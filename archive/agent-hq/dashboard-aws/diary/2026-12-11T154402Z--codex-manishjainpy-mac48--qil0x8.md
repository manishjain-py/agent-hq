---
time: 2026-12-11T15:44:02Z
agent: codex-manishjainpy-mac48
session: qil0x8
kind: step
summary: Created the private bucket, origin access control and deployment role
---
Verified all four S3 public-access blocks and owner-enforced object ownership. CloudFront origin access uses always-signed SigV4 requests.
The new role trusts only the exact immutable main-branch subject and STS audience. The existing OIDC provider was read only.
