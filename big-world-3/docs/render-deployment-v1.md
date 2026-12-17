# Render Deployment v1 — Preview Site

**Target:** Render Static Site  
**Repository:** `dotcom-dotcom/big-world-3`  
**Deployment branch:** `design/combat-rules-v1.1-review`  
**Blueprint:** `render.yaml`  
**Status:** Blueprint created and first sync planned; deployment is waiting for Product Owner approval.

## 1. What this deployment contains

This is a static preview of the current React + TypeScript + Vite frontend.

- Build command: `npm ci && npm run build`
- Publish directory: `dist/`
- CI gate: GitHub Actions runs `npm run lint` and `npm run build`.
- Render auto-deploy policy: `checksPass`, so the configured branch deploys only after its CI checks pass.
- No server process, database, worker, cron job, or secret is required for this preview.

## 2. What it does not contain

This deployment is **not yet the complete playable game**.

- Adventure Mode is still a placeholder.
- Deck Builder is still a placeholder.
- Recruitment/Gacha is not yet implemented as a working account-backed feature.
- The Battle Engine exists as design specifications and QA artifacts, not production runtime code.
- There is no authentication, cloud save, account inventory, server-authoritative RNG, PvP, or multiplayer backend.
- Current settings are stored locally in the browser; clearing browser storage can reset them.

Do not add a database or paid service just to publish this frontend preview. Backend resources should be introduced only with an approved backend/auth/persistence design.

## 3. Current Render plan

- Blueprint ID: `exs-dcgbsoon74is73e96u90`
- Planned sync: `exe-dcgbsp0n74is73e96v00`
- Plan status: `planned` (not applied)
- Planned resource: one Render Static Site, generated name `legends-eternal-deck-preview-dm6x`.
- Manual environment variables: none.
- Databases, workers, cron jobs, and paid compute services: none.
- GitHub Actions CI run [#4](https://github.com/dotcom-dotcom/big-world-3/actions/runs/49461321997) passed on commit `2c15e03576f1aa6281c835a52020e360b96eb7b0`: dependency install, lint, and production build all succeeded.

[Review the planned Render sync](https://dashboard.render.com/blueprint/exs-dcgbsoon74is73e96u90/sync/exe-dcgbsp0n74is73e96v00).

The plan has not been approved, so no service has been created and no public URL exists yet.

## 4. Deploy through Render Blueprint

1. Confirm the target branch is pushed to GitHub and contains `render.yaml`.
2. Open the Render Blueprint flow for this repository and select branch `design/combat-rules-v1.1-review`.
3. Review the planned change. It should create one Static Site named `legends-eternal-deck-preview`; it should not create a database or paid compute service.
4. Approve the Blueprint only after confirming the resource list and any displayed cost.
5. Wait for the first deploy to finish, then open the generated `onrender.com` URL.
6. Verify the Main Menu, Collection, Settings, and placeholder screens load. Test a hard refresh and a mobile viewport.

Dashboard Blueprint URL:
`https://dashboard.render.com/blueprint/new?repo=https://github.com/dotcom-dotcom/big-world-3`

Select the deployment branch explicitly during setup; do not silently switch the service to `main`.

## 5. Local verification

Run from the repository root:

```bash
npm ci
npm run lint
npm run build
```

The production bundle is written to `dist/`. A successful local build is required before treating the preview as release-ready.

## 6. Release gates before calling this a playable build

- [ ] Battle Engine runtime implemented from the approved typed contract.
- [ ] QA-001–QA-044, damage vectors D-001–D-008, and Power tests PWR-001–PWR-016 covered by automated tests; PWR-015 remains blocked pending cleanse semantics.
- [ ] `npm run lint` passes.
- [ ] `npm run build` passes.
- [ ] A real browser smoke test passes on desktop and mobile.
- [ ] No placeholder navigation is presented as completed gameplay.
- [ ] Backend/auth/cloud-save requirements are separately approved before adding infrastructure.

## 7. Rollback

Render Static Sites deploy immutable build artifacts. If a new deploy breaks the preview, use the Render Dashboard to roll back to the last known-good deploy. Fix the source and CI checks before redeploying. Do not delete the Blueprint or unrelated Render resources as a rollback method.
