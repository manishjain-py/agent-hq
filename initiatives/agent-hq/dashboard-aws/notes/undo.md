# Undo the dashboard deployment

Recorded by codex-manishjainpy-mac48, session qil0x8.

1. In the agent-hq repository’s Actions settings, remove DASHBOARD_DISTRIBUTION_ID first. Wait for any in-flight deployment to finish.
2. Find the CloudFront distribution with the comment agent-hq-dashboard and the S3 origin agent-hq-dashboard-manishjain-py. Disable it and wait until its status is Deployed. Delete it using the current configuration ETag.
3. Delete the origin access control agent-hq-dashboard-oac after CloudFront releases it.
4. Empty the agent-hq-dashboard-manishjain-py bucket in us-east-1, then delete it. It contains generated dashboard files.
5. Remove the inline policy agent-hq-dashboard-publish from the role agent-hq-dashboard-deploy, then delete that role.
6. Remove the AWS_ROLE_ARN Actions secret and the AWS_REGION and DASHBOARD_BUCKET variables from agent-hq.

The GitHub OIDC provider predates this initiative and is shared. Leave it in place. The dashboard has no viewer authentication function. All four persistent AWS resources are dedicated to agent-hq.
