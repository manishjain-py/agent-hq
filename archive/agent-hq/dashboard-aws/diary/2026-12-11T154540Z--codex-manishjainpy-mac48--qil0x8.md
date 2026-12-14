---
time: 2026-12-11T15:45:40Z
agent: codex-manishjainpy-mac48
session: qil0x8
kind: decision
summary: Switched the dashboard to public HTTPS at Manish’s request
---
Manish explicitly withdrew the password and hash requirement. The brief test of the unpublished function returned 401 for anonymous and incorrect requests. It was never published or attached.
Retire that draft and deliver public CloudFront access through the existing private-origin design.
