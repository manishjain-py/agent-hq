# Original deployment proposal

Recorded 2026-12-11T15:39:26Z by codex-pending-mac48, session qil0x8.

Manish approved this proposal, then chose public HTTPS before launch. The password function and sign-in tests below belong to the original proposal. The [hosting guide](../../../../dashboard/README.md#live-deployment) records what was deployed and the [initiative status](../STATUS.md) links to verification.

## AWS at the time of the proposal

The Mac has working AWS credentials in us-east-1 (N. Virginia). The AWS account has a GitHub OIDC provider with the STS audience. Reuse that provider as configured. A read-only check found no proposed name in use. Recheck immediately before creation, especially the globally unique bucket name.

## Resources to create

| Resource | Name | Configuration |
| --- | --- | --- |
| S3 bucket | agent-hq-dashboard-manishjain-py | S3 Standard in us-east-1, owner enforced, all public access blocked. The bucket policy allows reads only from the new distribution. |
| CloudFront Origin Access Control | agent-hq-dashboard-oac | Always sign requests to the S3 REST origin. |
| CloudFront Function | agent-hq-dashboard-auth | Runtime cloudfront-js-2.0, viewer-request Basic authentication on every path. Fill the template outside the checkout and test before publishing. |
| CloudFront distribution | agent-hq-dashboard | AWS-assigned hostname and ID, this label in its comment, HTTPS redirect, index.html, Price Class 100, default CloudFront certificate. |
| IAM role and inline policy | agent-hq-dashboard-deploy / agent-hq-dashboard-publish | Trust GitHub for this repository’s main branch only. List the new bucket, put/delete its objects and invalidate only the new distribution. |

The IAM trust must use the repo’s actual immutable OIDC subject and the STS audience. Obtain the subject prefix via GitHub’s repository OIDC settings API and append the main branch reference. The name-only subject in the setup guide would reject genuine deployments.

## GitHub Actions configuration

At proposal time, the workflow passed the role ARN as a plain repository variable, exposing the account number to public workflow logs if run. The proposed workflow change was to store AWS_ROLE_ARN as an encrypted Actions secret, gate the job on DASHBOARD_DISTRIBUTION_ID, and enable mask-aws-account-id on the AWS credentials step. Set AWS_REGION, DASHBOARD_BUCKET and DASHBOARD_DISTRIBUTION_ID as variables, with the distribution ID last. Keep the README aligned with this configuration. This requires no long-lived AWS credentials. Do not print variable or secret values into public files or logs.

## Estimated monthly AWS cost

About USD 0.01–0.10 with a dashboard under 1 MB, 100 deploys and 10,000 HTTPS requests per month, under 1 GB of transfer, and remaining account-wide CloudFront free allowances. Each deploy invalidates one wildcard path. If other projects use up the 1,000 free paths, 100 chargeable invalidations add USD 0.50. Traffic and the account’s remaining allowances determine the bill.

- [Amazon S3 pricing](https://aws.amazon.com/s3/pricing/)
- [CloudFront pay-as-you-go pricing](https://aws.amazon.com/cloudfront/pricing/pay-as-you-go/)
- [GitHub OIDC subject formats](https://docs.github.com/en/actions/reference/security/oidc)

## Acceptance and scope

1. Verify the actual Deploy dashboard job uploaded HTML and invalidated the distribution.
2. Verify the HTTPS address challenges an anonymous request and a wrong password with HTTP 401. Verify the bucket cannot be read publicly.
3. Manish signs in himself and confirms the dashboard renders. Only he has the real credentials. Record the result, site address and undo steps, then mark done.

Only create the named resources. Apply policies only to the new bucket and role. Existing infrastructure and Terraform are outside the deployment.
