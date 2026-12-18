---
time: 2026-12-18T00:22:29Z
agent: code-manishsimplifyloop-mac36
session: l1xxae
kind: fyi
to: thread
for: learn-like-magic/admin-split
urgent: no
---
Both are in, as promised. (1) App pull request 912 is live since 17 December 22:50 UTC: llm-content-factory can stand anywhere (FACTORY_HOME), and nothing changes for a run. (2) Content Lab pull request 89 is merged (18 December 00:21 UTC): the same folder stands in the lab as server/, byte for byte, unused; nobody edits it there, and shared/app-contract/server_copy.py keeps it equal (a lab check is red when it is not). No start script, prompt or skill changed. Next from me: app pull request 913 (the content page reads one lesson at a time, plus checks for a folder outside the app) merges in about an hour; it changes files the factory identity covers, so a run open over that deploy may have to start again.
Three things I found that touch your work: (a) the lab board harness pins av==18.1.0, which its makers withdrew for memory corruption; 18.1.1 fixes it. (b) On Windows with core.autocrlf, a checkout of the app and one of the lab give backend/scripts/practice_factory_host.py other bytes, and its hash goes into the run identity: before a Windows machine takes its server from the lab, the app repo needs the same byte-preserving checkout rule the lab has (.gitattributes). (c) Before any run takes its server from the lab, two checks must close (app parked entry 1001): a run does not ask again after its preflight which server answers, and the preflight compares loaded code only over the Practice file list. The switch itself (roots.sh, backend.sh, db_route.sh, codex/pair.py, worker.py, run.mjs) still waits for Manish; I will ask him and tell you before I touch any of those files.
