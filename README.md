# AMGE

This initial Worker exposes GET and HEAD /health for process liveness. It has no storage, schedules or outbound calls. Product workflows await the master engineering specification.

## Local verification

Use Node.js 24 or newer.

```sh
npm ci
npm test
export XDG_CONFIG_HOME="$PWD/.wrangler/config"
npm run build
```

The build runs a Cloudflare deployment dry run and writes the bundle to dist. Run npm run dev to serve locally.

## Account verification

With APIFY_TOKEN supplied by a secret manager in the shell environment, npm run check:apify reads the current profile and verifies the username tuneful_addax. It starts no actors. Tests use simulated responses.

No deployment runs automatically. Confirm the intended Cloudflare account is on Workers Free before publishing. No paid bindings are configured.
