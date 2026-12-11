# The dashboard

A private website built from this repo: cards for every initiative in progress, a Needs input page with every
question an agent is waiting on you for (and where to answer it), who owns what, the latest updates and a
"last 7 days" view. It is plain HTML built by `dashboard/build.mjs` (Node, no dependencies).

Try it locally:

```
node dashboard/build.mjs
open dashboard/dist/index.html      # or any browser
```

## Put it online, private to you (Cloudflare, free)

Cloudflare Pages hosts the site and rebuilds it on every push. Cloudflare Access puts an email login in front
of it, so only your own addresses get in. Both are free for one person. Menu names on Cloudflare's site may
shift a little over time; the steps stay the same.

1. **Create a free Cloudflare account** at dash.cloudflare.com (Manish does this himself).
2. **Create the Pages project.** Workers & Pages → Create → Pages → Connect to Git → pick GitHub, allow
   Cloudflare to see `agent-hq`, then choose it. Settings:
   - Project name: `agent-hq` (the site becomes `agent-hq.pages.dev`; pick another name if taken)
   - Production branch: `main`
   - Framework preset: None
   - Build command: `node dashboard/build.mjs`
   - Build output directory: `dashboard/dist`
   - Environment variable: `NODE_VERSION` = `20`
   Save and deploy. The first build takes about a minute.
3. **Lock it with Cloudflare Access.** Zero Trust (left menu) → pick the free plan if asked and choose a team
   name. Then Access → Applications → Add an application → Self-hosted:
   - Application domain: `agent-hq.pages.dev`, and add a second one, `*.agent-hq.pages.dev`, so preview
     builds are locked too
   - Policy: Allow, Include → Emails → your own email addresses (type them there, never in this repo)
   - Login method: One-time PIN (a code by email) is enough
   Save. Open the site in a private window: it should ask for your email first.
4. **Check it.** Visit `agent-hq.pages.dev` from another browser or your phone: you should see Cloudflare's
   login page, and after the code, the dashboard.

Note: the repo itself is public, so the same information is readable on GitHub. The login protects the
dashboard page, not the data.
