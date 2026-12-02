# AGENTS.md

`CLAUDE.md` only points here.

## Project

An n8n community node package that runs one Apify Actor (see `ACTOR_ID` in
`nodes/<Class>/<Class>.node.ts`) and returns its dataset. It was generated from
`apify/n8n-nodes-apify-template` with local changes (below), and is published to npm by hand.

```bash
npm install
npm run build      # n8n-node build -> dist/
npm run lint       # must have 0 errors before publishing
npx tsc --noEmit
npm run dev        # local n8n at http://localhost:5678 with this node linked
```

## Regenerating after the Actor's input schema changes

`<Class>.properties.ts` and `helpers/executeActor.ts` are generated from
`scripts/functionTemplates/`; don't edit them by hand. To pick up a new input schema, generate a
fresh copy from the patched template (branch `novi-xtdata-nodes` of the fork
`novii-dev/n8n-nodes-apify-template`) in a scratch directory and copy the node folder back:

```bash
git clone -b novi-xtdata-nodes git@github.com-novii-dev:novii-dev/n8n-nodes-apify-template.git /tmp/tpl
cd /tmp/tpl && npm install
ACTOR_ID=<id> PACKAGE_NAME=<this package name> npx tsx scripts/cli.ts
```

Changes to the generator go to that branch first, then into the node repos.

Keep the class name (it is the n8n node type, so changing it breaks users' workflows) and bump
`version` in `package.json` (minor for new or changed fields).

## Local changes to the upstream template

- Non-interactive generation through `ACTOR_ID` / `PACKAGE_NAME`; an explicit `PACKAGE_NAME`
  skips the npm availability check.
- Only what the user filled in is sent. Actor `prefill` values are shown as placeholders and never
  merged into the input. Number fields with no schema `default`/`prefill` are sent only when
  non-zero.
- Fields in a "Legacy" input section are skipped unless `KEEP_LEGACY_FIELDS=1`.
- `datepicker` fields are plain strings (`YYYY-MM-DD` or relative values like `3 days`).
- One n8n item per dataset item. A run that ends FAILED / TIMED-OUT / ABORTED with no items
  throws; one with items returns them.
- Run status uses API long polling (`waitForFinish=60`).
- The Actor's PNG icon is embedded in `logo.svg` (n8n's linter requires SVG icons).
