# Handoff — 2026-11-18

## 2026-12-30 OpenCode 2.7.0 compatibility (`v0.7.0`)

**Trigger.** Stable OpenCode **v2.7.0** was published at 2026-12-29T08:51:22Z
with 25 assets: `opencode-linux-x64.tar.gz`, `SHA256SUMS`, and 12 Desktop
artifacts. The official update channel
`https://opencode.ai/update/api/latest/cli/npm` and npm `@opencode/cli` latest
both report `2.7.0`. Previous plugin release: `v0.6.0` (`>=2.0.26 <2.7.0`,
`@opencode/plugin@2.6.7`), so 2.7.0 was rejected at startup until this release.
Preflight found `main` at `origin/main` (`ca832b6`) with unstaged
`DECISIONS.md` and `RELEASING.md` release-watch documentation; those changes
were preserved and committed in PR #35.

**Classification.** `IMPLEMENTATION WITHIN APPROVED ARCHITECTURE`. No new
daemon, database, queue, scheduler, provider proxy, or second server
initialization; one server pricing authority, self-contained `gui/` Psychoscript
folder, and fail-closed unknown pricing/clients remain unchanged.

**API/GUI contract review.** Unpacked and diffed `@opencode/plugin` 2.6.7 and
2.7.0 from npm. Only nine files differ: `dist/host.{js,d.ts}` (canonicalizes
real paths; excludes contract `2.x` native TUI root `plugin.toml` manifests
from Desktop GUI resolution), `dist/promise/adapter.{js,d.ts}` (plugin cleanup
runs in the unload context; permission callback errors preserved),
`dist/source.js`, `dist/source.d.ts`, `dist/source.bun.js`,
`dist/source.node.js` (symlinked plugin reload fixes), and `package.json`
(2.7.0 pins). All five `gui-experimental/` files are byte-identical, including
the contract 1.23 schema and declarations. `model.request`, `http.request`,
`experimental.ws.handshake`, `experimental.ws.send`, `retry`, session events,
storage, RPC, TUI surfaces, and the Desktop contract keep their 2.6.7
signatures. Upstream 2.7.0 release notes add Code Mode `fetch`/`opencode_api`
permissions, remove standalone `webfetch`, synchronize subagents/background
jobs, improve Desktop tables, and fix ACP session handling; none alter this
plugin's hooks or GUI contract. No runtime or GUI code change was required.

**Implementation (`v0.7.0`, PR #35).** Version `0.7.0`; dependency
`@opencode/plugin@2.7.0`; engines `>=2.0.26 <2.8.0` (2.8.0 still rejected);
compat checks accept 2.7.x. `gui/plugin.toml` version is `0.7.0`; the
Psychoscript manifest stays on contract 1.22 (`server-rpc`) because 2.7.0
requires no contract change. Updated `src/compat.ts`, compat/package/installed/
entrypoint tests, README, ARCHITECTURE, RELEASING, ROADMAP, DECISIONS, SECURITY,
docs, CHANGELOG, and `docs/releases/v0.7.0.md`; package-lock updated by npm.

**Automated evidence (zero paid provider traffic).** Checksum-verified official
`opencode-linux-x64.tar.gz` **2.7.0** (SHA-256
`da3079ad0a80fa2c4c751ac5a14e1d6f7877f2529cbc417a039fe563e7171c60`) was
extracted under `/tmp/opencode/opencode-2.7.0` and used via
`OPENCODE_OFFPEAK_OPENCODE_BIN` and prepended `PATH` (never the live host
binary). On OpenCode **2.7.0**: `npm ci`, `npm run lint`, `npm run typecheck`
(including `gui/tsconfig.json` against 2.7.0 declarations), `npm test` —
**151 tests, 0 failures**, including the real 2.7.0 fixture, packed-install,
shared `command` RPC, and real-TUI smoke/client tests. `npm pack --dry-run`
reported `opencode-offpeak-0.7.0.tgz` (83 files, 172059 bytes), includes
`gui/plugin.toml`, `gui/init.ts`, `gui/tsconfig.json`, and no legacy
`dist/gui-experimental.cjs`. Isolated 2.7.0 server reported
`features {server:true, tui:true, gui:true}`, resolved `./gui-experimental` to
`gui/plugin.toml`, served `command` status (`CLI/Desktop/ACP protection: ON`),
and a second server with `OPENCODE_CLIENT=acp` attributed an unregistered chat
to `acp`, switching to protection `OFF` after `/offpeak acp off`. Local
agent-friendliness contract passed.

**CI and release.** PR **#35** (`fix/opencode-2.7-compat`), CI run
**52679697864**: `verify (ubuntu-latest)` and `verify (macos-latest)` both
passed. Merge commit/tag target
`c31125704036d5a81703eb753ef7b8db0a739989`; annotated tag `v0.7.0`; release
<https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.7.0>; asset
`opencode-offpeak-0.7.0.tgz` (172059 bytes, SHA-256
`10bb4dac9b2f5f5950b9a07e65b714ae18a27f5abcda238f850387e4a3a8924a`), built
from a clean `git archive v0.7.0` checkout with `npm ci && npm run compile &&
npm pack`. Clean exact-tag install proof in isolated config with OpenCode 2.7.0:
`opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.7.0`
installed the package (`opencode-offpeak 0.7.0`, `@opencode/plugin 2.7.0`,
range `>=2.0.26 <2.8.0`), `plugin list` reported `c311257 #v0.7.0`, isolated
server reported `features {server:true, tui:true, gui:true}` and served
`command` status, and the real TUI completed plugin setup and rendered
`/offpeak status`. The live host config hash was unchanged by that check.

**Host deployment.** Not performed by this agent. `/root/.opencode/bin/opencode`,
`/root/.config/opencode/opencode.json`, `/root/.config/opencode/offpeak.json`,
and the live service were left untouched; the host watcher performs the CLI
install, plugin-pin update, reload, live verification, handoff append, and
completion email after this run.

**Shared handoff.**
`/root/mcp-shared/chatgpt/opencode-offpeak/opencode-2.7.0-auto-update/HANDOFF.md`

**Residual limitations / user action.**

- The remote macOS Desktop app's own `opencode.json(c)` must be updated to
  `git+https://github.com/lutzkind/opencode-offpeak.git#v0.7.0` (or installed via
  `opencode plugin add ...#v0.7.0`) and Desktop fully restarted; this host
  cannot update a remote macOS install. Desktop 2.6.0+ is required, and the
  plugin's `server-rpc` capability must be approved on first run.
- No macOS Desktop window exists on this host; GUI behavior is validated via the
  2.7.0 `gui-experimental` contract 1.23 declarations (byte-identical to 2.6.7),
  the mocked Psychoscript host tests, the shared RPC contract, isolated server
  `features.gui=true`/manifest resolution, and the real TUI. The manifest still
  targets contract 1.22 (`server-rpc`).
- OpenCode 2.8.0 remains rejected until a future compatibility release is
  tested and validated.
- Scratch retained under `/tmp/opencode` (`opencode-2.7.0/`, `release-v0.7.0/`,
  `evidence-2.7.0/`, `sdk-diff-270/`) is non-retained; the canonical evidence
  and handoff are under `/root/mcp-shared/chatgpt/opencode-offpeak/opencode-2.7.0-auto-update/`.

## 2026-12-27 OpenCode 2.6.7 compatibility, Psychoscript Desktop GUI, and ACP (`v0.6.0`)

**Trigger.** The newest OpenCode release is **2.6.7** (published
2026-12-22T10:06Z) and the host CLI was already on 2.6.7. The plugin's previous
release (v0.5.2) rejected OpenCode 2.5.x/2.6.x at setup and shipped a legacy
Electron `.cjs` Desktop GUI bundle that OpenCode Desktop 2.6 no longer loads:
2.6.0 replaced Electron with the native Rune app and requires a Psychoscript
`plugin.toml` folder, and `@opencode/plugin` no longer exports
`@opencode/plugin/gui`. Open issues #33 (`Support OpenCode 2.5.x`) and #31
(`ACP sessions are always UNKNOWN...`) plus open PR #32 (`feat: add ACP client
surface for headless ACP sessions`) were also pending.

**Classification.** `IMPLEMENTATION WITHIN APPROVED ARCHITECTURE` for the
server/TUI engine, compatibility range, and ACP process surface. The Desktop GUI
entrypoint moved to the host-mandated OpenCode 2.6 Psychoscript plugin format
(`gui/plugin.toml` + `gui/init.ts`, contract 1.22, `server-rpc` capability); the
server remains the single pricing authority and the GUI calls it only through
RPC.

**API contract review.** Unpacked `@opencode/plugin` 2.4.3 and 2.6.7 and
diffed them. Server/TUI surfaces used by this plugin (`model.request`,
`http.request`, `experimental.ws.handshake`, `experimental.ws.send`, `retry`,
session events, storage, `context.rpc.register`, `context.app.version`, and
`context.keymap.layer()`) kept their signatures through 2.5.0/2.5.1 and
2.6.0–2.6.7; changes were additive (push domain, optional HTTP response,
session forms, TUI inline math, generated GUI types). OpenCode 2.6 removed the
legacy Electron GUI exports and introduced Psychoscript GUI plugins; the
Desktop host contract is 1.23 and its `Server.RpcAsync` returns the raw
`{ output }` RPC envelope.

**PR #32 and ACP.** PR #32 was reviewed as a sound process-identity design
(`context.app.name === "acp"` in OpenCode's dedicated `opencode acp` server),
merged as `fb6b84f8cb8b67be88df8bc9a3936124f4fa5a46`. Verification found its
RPC `client-set` branch still rejected `acp`; that was fixed and covered.
`clients-v1` migrates a missing `acp` field to ON (fail-closed default).

**Implementation (`v0.6.0`, PR #34).** Version `0.6.0`; dependency
`@opencode/plugin@2.6.7`; engines `>=2.0.26 <2.7.0`; compat matrix admits
2.4.4–2.6.x and rejects 2.7.0. `./gui-experimental` now exports
`./gui/plugin.toml`; `gui/init.ts` implements Settings > Offpeak, `/offpeak`
composer slash command, remembered routed-chat registration against the chat's
own server, and hold/resume toasts using the native `ui.*` nodes and Desktop
services. Removed `src/gui.tsx`, `src/gui/*`, `vite.config.ts`, the Vite/Solid
GUI build dependencies, and `dist/gui-experimental.cjs`. Added the server
`command` RPC (reusing `src/commands.ts` via `runOffpeakCommand`) so Desktop
does not duplicate parsing or policy. Updated README, ARCHITECTURE, DECISIONS,
ROADMAP, RELEASING, SECURITY, CONTRIBUTING, docs, release notes, CI workflow,
and tests.

**Automated.** OpenCode **2.6.7**: `npm run lint`, `npm run typecheck`
(including `gui/tsconfig.json` against the 2.6.7 Psychoscript contract 1.23
types), `npm test` — **151 tests, 0 failures**, including the real fixture
(CLI/Desktop peak behavior + shared `command` RPC), packed-install, real-TUI
smoke/client, cancellation, recovery, and mocked-host Psychoscript GUI tests.
`npm pack --dry-run` reported 82 files (168.1 kB); no legacy GUI bundle. Agent
friendliness contract passed locally.

**Live host validation.** Isolated OpenCode 2.6.7: `features.server=true`,
`features.tui=true`, `features.gui=true`, GUI resolves to the Psychoscript
manifest, `command` RPC works through the real `{ input }` / `{ output }`
envelope, and a server started with `OPENCODE_CLIENT=acp` attributed an
unregistered chat as `ownership: "acp"` following `defaults.acp` (and released
to `protection: "OFF"` after `/offpeak acp off`). OpenCode **2.5.1** (extracted
to `/tmp/opencode/opencode-2.5.1` only): packed real-TUI smoke passed and the
shared `command` RPC worked; no host binary upgrade was performed because the
installed CLI was already 2.6.7.

**CI and release.** PR **#34** (`fix/opencode-2.6-compat`), CI run
**52062886478**: ubuntu-latest and macos-latest both passed. Merge commit/tag
target `942d3f3655771fcd12db204751d817d6104bdee0`; tag `v0.6.0`; release asset
`opencode-offpeak-0.6.0.tgz` (168099 bytes, SHA-256
`6383f72326cc196301796ba1aa337abb86680a19b88b20bb82651f1092d22597`), built
from `npm ci && npm run compile && npm pack` on `main`. Open issues #31 and #33
were closed with resolution comments; no open issues or PRs remain.

**Deployment.** Backed up `/root/.config/opencode/opencode.json` to
`opencode.json.bak-1798349422-pre-v0.6.0`, changed the plugin pin from `#v0.5.2`
to `#v0.6.0`, and ran supported `opencode reload`. `opencode plugin list`
reports `opencode-offpeak 942d3f3 #v0.6.0`; `/api/plugin` reports
`features {server:true, tui:true, gui:true}` and `state.status="active"`.
The cache folder contains `gui/plugin.toml`, `gui/init.ts`, `gui/tsconfig.json`
and no legacy `dist/gui-experimental.cjs`. Live RPC `command` and `control`
return valid envelopes; existing user protection settings (CLI OFF / Desktop
OFF / ACP ON) were not changed.

**Shared handoff.**
`/root/mcp-shared/chatgpt/opencode-offpeak/opencode-2.6.7-gui-acp-release-2026-12-27/HANDOFF.md`

**Residual limitations / user action.**

- The macOS Desktop app's own `opencode.json(c)` must be changed to
  `git+https://github.com/lutzkind/opencode-offpeak.git#v0.6.0` (or install via
  `opencode plugin add ...#v0.6.0`), then Desktop must be fully restarted;
  this host cannot update a remote macOS install. Desktop 2.6.0+ is required,
  and the first run asks to enable the plugin and approve its `server-rpc`
  capability. Check **Settings > Extensions > Plugins** for switch/Reload, then
  **Settings > Offpeak**.
- Desktop 2.5.x used the retired Electron plugin format and cannot load this
  Psychoscript GUI; its CLI/TUI works on 2.5.x. OpenCode 2.6 ignores the old
  `dist/gui-experimental.cjs` bundle.
- No macOS Desktop window exists on this host; GUI behavior is validated
  through the 2.6.7 `gui-experimental` contract declarations, the mocked
  Psychoscript-host tests, the shared RPC contract, and live server
  `features.gui=true` / manifest inspection rather than driving the app window.


## 2026-12-02 OpenCode 2.4.3 compatibility and host upgrade (`v0.5.2`)

**Trigger.** The host CLI was on OpenCode **2.4.1** while **2.4.3** was the
newest stable release (published 2026-11-29T19:38Z; 2.4.2 on
2026-11-26T00:59Z). Both are inside the plugin's declared `>=2.0.26 <2.5.0`
range, so the work was to prove the runtime contract on the exact host and to
raise the build/validation pin.

**Classification.** `IMPLEMENTATION WITHIN APPROVED ARCHITECTURE`. No change to
pricing policy, holds, transport guard, recovery, storage schema, RPC, or the
one-package/one-engine model.

**API contract review.** `@opencode/plugin` 2.4.1 and 2.4.3 were unpacked and
diffed. Four declaration files changed: `gui/host-apis.d.ts` (composer quote
wording, new `submit` button variant), `gui/icon-name.d.ts` and
`gui/solid.d.ts` (generated GUI declarations), `promise/event.d.ts` (event
domain now also excludes the experimental `experimental.space.*` events). The
SDK's build pins moved to `@opencode/theme@2.4.3` and OpenTUI `0.9.9`.
`model.request`, `http.request`, `experimental.ws.handshake`,
`experimental.ws.send`, `retry`, session events, storage, RPC,
`context.app.version`, and `context.keymap.layer()` keep their 2.4.0
signatures. No runtime code change.

**Implementation (v0.5.2).** Version `0.5.2`; dependency
`@opencode/plugin@2.4.3`; compat matrix accepts `2.4.3`; `compat.ts` doc block,
README, ARCHITECTURE, DECISIONS, ROADMAP, RELEASING, SECURITY,
`docs/development.md`, CHANGELOG, and release notes reconciled.
`dist/gui-experimental.cjs` is unchanged.

**Automated.** OpenCode **2.4.3** (new host CLI): `npm run lint`,
`npm run typecheck`, `npm pack --dry-run`, and `npm test` — **149 tests, 0
failures**, including the real fixture, packed-install, and real-TUI checks
(the real TUI test used the freshly installed 2.4.3 binary). No paid provider
traffic.

**CI.** PR **#30** (`fix/opencode-2.4.3-compat`), run **46858556012**:
ubuntu-latest and macos-latest pass.

**Release.** Merge commit and tag target `4a0dc91`; tag `v0.5.2`; asset
`opencode-offpeak-0.5.2.tgz` (168261 bytes, SHA-256
`2c502e60bf63bf67e8884cef661cdbb8b295cdde903bcb133bbe4a28c71c142a`),
byte-identical from a clean tag checkout after `npm ci && npm run compile &&
npm pack`.

**Host upgrade.** `/root/.opencode/bin/opencode` replaced atomically (rename)
from the checksum-verified `opencode-linux-x64.tar.gz` release asset
(`SHA256SUMS` verified) while the previous process kept its old inode; the
`/root/cli-persistence/bin/opencode` wrapper is unchanged. `opencode --version`
reports **v2.4.3**.

**Deployment.** `/root/.config/opencode/opencode.json` pins
`git+https://github.com/lutzkind/opencode-offpeak.git#v0.5.2`; `opencode
reload` loaded it into the running service, and the next CLI connection
restarted the background service (`reason=version-mismatch
previousVersion=2.4.2`) so `service.json` now reports **2.4.3**
(`/root/.opencode/bin/opencode serve --service`). The cache entry
`git-opencode-offpeak-a62b88c379c2` contains v0.5.2; `opencode plugin list`
reports version `4a0dc91`; the log shows `loading plugin ... #v0.5.2` for the
new server run with no `plugin operation failed`. A live TUI attached to the
service rendered `/offpeak status`: CLI protection ON, Desktop protection OFF,
`Pricing: OFF_PEAK`, `Requests: ALLOWED`.

**Exact-tag install proof.** An isolated `opencode --standalone` 2.4.3 TUI
configured only with `git+...opencode-offpeak.git#v0.5.2` completed plugin
setup (`plugin=opencode-offpeak role=cli`), rendered `/offpeak status`, and
logged no `Keymap.Provider is missing`.

**Residual limitations.**

- The Desktop app's own `opencode.json(c)` must list `#v0.5.2` and be fully
  restarted; this host cannot update a remote macOS install. Desktop 2.3.0+
  remains required.
- No Desktop/Electron window exists on this host; GUI behavior is verified
  through the packaged bundle, the installed 2.4.3 GUI SDK, and the shared RPC
  contract.
- The ceiling remains `>=2.0.26 <2.5.0`; 2.5.0 is rejected until tested.
- `opencode-free-first` remains pinned at v0.4.0 and was not modified.

## 2026-11-26 Release a hold from any location (`v0.5.1`)

**Trigger.** A Desktop/local chat was held at peak while `clientStatus` already reported
`ownership: desktop`, `protection: OFF`, `source: client-default`. `/offpeak off` persisted
the setting but the request did not continue until the next pricing boundary.

**Root cause.** OpenCode loads one plugin setup per project location in one server process,
and the typed RPC has no location selector. The engine that handled the command saved the
shared document and woke only itself; the engine holding the request kept stale in-memory
client defaults and overrides. A second issue let a stale engine overwrite another
location's per-chat override when it saved the whole map.

**Fix.** A process-wide `SETTINGS_WAKE_SUBSCRIBERS` set wakes every engine after a persisted
client/override change. Holds, guards, status reads, and recovery flushes re-read both shared
documents before deciding. Per-chat overrides use a process-wide read-merge-write lock, and
an unreadable override document fails closed to protection `ON`. No timer, polling loop,
second process, queue, or storage-format change was added.

**Tests.** 149/149 pass; lint and typecheck clean; GUI bundle rebuilt and unchanged;
`npm pack --dry-run` 80 files / 166.7 kB. New deterministic coverage for cross-location
client changes, cross-location chat overrides, merge preservation, and unreadable overrides.

**Release.** Commit `e8e79d2`; tag `v0.5.1`; asset `opencode-offpeak-0.5.1.tgz`
(166729 bytes, SHA-256 `7edb2d22…a493af`); GitHub release published.

**Deployment.** Host config pins `#v0.5.1`; `opencode reload` loaded it on the live
OpenCode 2.4.2 service; `/api/plugin` reports `active` with server/TUI/GUI features. Live
defaults remain CLI ON / Desktop OFF. The user's Desktop app must list `#v0.5.1` in its own
`opencode.json(c)` and be fully restarted; this host cannot update it.


## 2026-11-25 Simplified protection (`v0.5.0`)

**Trigger.** The user reported that the plugin had become overcomplicated and
confusing, that it should support only separate CLI/Desktop global on/off plus a
way to keep selected chats on while a global is off, and that Desktop settings
did not appear to take effect ("no matter what I set I don't get it to use peak").

**Preflight.** Canonical checkout `/root/opencode-offpeak` on `main` at
`02fdeb4`; live host OpenCode **2.4.1** with `opencode-offpeak#v0.4.4` and
`offpeak.json` containing the legacy `enabled`/`mode` fields. Classification:
`IMPLEMENTATION WITHIN APPROVED ARCHITECTURE` under the explicit current user
instruction; the user instruction explicitly replaces the v0.4.x product model.

**Root causes addressed.**
- `/offpeak off` paused automation but still blocked peak requests, with a
  confusing `PricingBlockedError` ("OFF is not an override"). This was the main
  source of "I set it but it still doesn't use peak".
- First-client-wins ownership turned any chat seen by both clients into
  `ambiguous` and permanently protected it, so a Desktop global switch could
  appear to do nothing.
- The Desktop page exposed ownership, chat pickers, session IDs, and command
  references instead of the two decisions the user wanted.

**Implementation (v0.5.0).**
- Removed the installation-wide `enabled` toggle, `auto`/`queue`/`guard` modes,
  the task queue, and all queue commands. `offpeak.json` is pricing policy only;
  legacy `enabled`/`mode` fields are accepted and ignored.
- Two persistent client globals (`clients-v1`) plus a tri-state per-chat setting
  (`on`/`off`/follow-global) in `session-overrides-v1`. An explicit chat setting
  wins over either global in both directions.
- A chat follows the client that most recently opened it; an unregistered chat
  stays protected. Existing `ambiguous` entries migrate to the last registrant.
- New command grammar: `/offpeak status|on|off|chat on|off|auto|cli on|off|desktop on|off`.
  The v0.4.x `protection`/`client`/`session` forms remain hidden aliases.
- Desktop page reduced to CLI Protection, Desktop Protection, and Off-peak
  protection for this chat. Both globals are writable there. A startup RPC is
  retried for ~3 seconds instead of leaving a permanent error while the server
  plugin registers.
- `dispose()` now awaits an in-flight recovery pump and delivery checks
  `#disposed`, preventing a replacement engine from double-admitting a
  compaction under load.

**Tests and CI (zero paid traffic).**
- `npm run lint`, `npm run typecheck`, `npm test` (**145 tests, 0 failures**),
  `npm pack --dry-run`, and a clean committed GUI bundle rebuild.
- CI PR **#29** run **45549634235**: Ubuntu and macOS pass.
- The real packed-TUI fixture loads the plugin, registers the CLI session, and
  releases the held request when CLI protection is switched off.

**Release.**
- PR **#29** merge commit `d6d24c053c90cb5d3735f44e8b3e8b6fddcbf8db`.
- Annotated tag **v0.5.0** object `3acbbd5509d9bc1e83babe9d02187604901a532c` →
  commit `d6d24c0`; release asset `opencode-offpeak-0.5.0.tgz`, **162891 bytes**,
  SHA-256 `ff84aac9c36ae48f885858a29e37db5e68c15e4e377ecef9c0133818440f2a6b`.
  GitHub asset digest matches.

**Deployment and live verification.**
- `/root/.config/opencode/opencode.json` now pins exactly
  `git+...#v0.5.0`; backup `opencode.json.bak-*-pre-v0.5.0`.
- `opencode reload` loaded v0.5.0 in the live server without restarting it
  (log `loading plugin ... #v0.5.0`).
- Live RPC on `opencode-go/deepseek-v4.1-flash`: both defaults ON, OFF_PEAK,
  requests allowed, queue counters 0.
- Temporary session verification: Desktop OFF → chat `on` effective ON with
  `override: "on"`; chat `auto` → follows Desktop OFF; Desktop restored ON; the
  temporary session was deleted.
- `/root/.config/opencode/offpeak.json` was cleaned of the legacy
  `enabled`/`mode` fields after a backup
  (`offpeak.json.bak-*-pre-v0.5.0`); the policy set is unchanged and the live
  status reports no config error.

**Residual limitations.**
- The user's macOS Desktop application must list `#v0.5.0` in its own
  `opencode.json(c)` and be restarted; this host cannot update the local app.
  A ready-to-run local agent prompt is included in the shared handoff.
- Until the local GUI updates, the v0.4.x Desktop page still works through the
  backward-compatible RPC actions, but it shows the old, larger surface.
- Legacy `opencode-offpeak/queue-v1` storage is preserved and not read.
- The version ceiling remains `>=2.0.26 <2.5.0`; 2.5.0 is rejected until tested.

**Cleanup.** Temporary verification session deleted; no test server or tmux
session remains. Build/test logs are under `/tmp/opencode/` (non-production).

## 2026-11-23 OpenCode 2.4 compatibility (`v0.4.3`) and 2.4.1 validation (`v0.4.4`)

**Trigger.** OpenCode **2.4.0** was published 2026-11-23T09:22Z. The live Desktop SSH server started 2.4.0 and `opencode-offpeak` v0.4.2, whose ceiling was `<2.4.0`, refused to load: the log recorded `opencode-offpeak requires OpenCode >=2.0.26 <2.4.0; this server host runs 2.4.0`, so peak-price protection was absent. OpenCode **2.4.1** was published at 15:57Z during the pass (macOS 12 SQLite fix, config-only providers, unread `/btw`, additive plugin automation hooks).

**Preflight.** Canonical checkout `/root/opencode-offpeak`; live host service was 2.4.0 when the failure was confirmed, and the host CLI was still 2.3.2. The work is `IMPLEMENTATION WITHIN APPROVED ARCHITECTURE`: no policy, schema, queue, service, database, or scheduler change.

**API review (published `@opencode/plugin` declarations).**
- 2.3.2 → 2.4.0: no change to `model.request`, `http.request`, the experimental WebSocket hooks, `retry`, session events, storage, RPC, `context.app.version`, or `context.keymap.layer()`. Additions: `session.job.list`, video generation, tool metadata/codemode, OAuth revoke, GUI icons, browser handles, composer send/delivery, OpenTUI `>=0.9.4`.
- 2.4.0 → 2.4.1: only `experimental.automation.{create,list,delete}` and the OpenTUI peer floor returning to `>=0.8.0`. No surface used by this plugin changed.
- 2.4 restores asynchronous plugin loading. The TUI can paint before its TUI plugin registers; an unregistered session remains `UNKNOWN`/protected once the server plugin is loaded, and the TUI re-registers on the next route change or command.

**Implementation.**
- `v0.4.3`: verified range widened to `>=2.0.26 <2.5.0`; build dependency `@opencode/plugin@2.4.0`; compat matrix accepts 2.4.x and rejects 2.5.0; docs/ranges updated; release note added.
- Real-TUI smoke test now runs with `--log-level debug` and waits for the actual `plugin operation completed ... stage=setup ... plugin=opencode-offpeak` line before typing `/offpeak`. This adapts the test to 2.4's async loading, not the runtime behavior.
- A macOS CI failure exposed a real hold-loop race: `cancelHold` could mark a hold refused while the loop was awaiting `config.read()`, and a concurrent protection-off wake-up then overwrote `refused` with `committed`, resurrecting a cancelled request. The loop now re-checks the refused state after that read and before any commit, arming exactly one transport refusal. A deterministic gated-read regression test fails on the old loop.
- `v0.4.4`: build dependency `@opencode/plugin@2.4.1`; docs and release notes record real 2.4.1 validation. Runtime code is identical to v0.4.3.

**Tests and CI (zero paid traffic).**
- On OpenCode **2.4.1** (host CLI): `npm run lint`, `npm run typecheck`, `npm pack --dry-run`, and `npm test` — **176 tests, 0 failures**, including the real fixture and packed real-TUI checks.
- On OpenCode **2.4.0** (Desktop SSH binary): full suite **176/176**.
- On OpenCode **2.3.2**: full suite **176/176** after the race fix (a first pre-fix run hit the known load-sensitive engine test; rerun passed).
- PR **#27** (`fix/opencode-2.4.0-compat`) CI run **45219367942**: Ubuntu and macOS pass.
- PR **#28** (`fix/opencode-2.4.1-compat`) CI run **45223278419**: Ubuntu and macOS pass.

**Releases.**
- **v0.4.3** tag object `b3e29dfd0acb8f0510c6ade60a243d26c17608fa` → commit `c74afcae18dabe9934411bcfa21496ed16890631`; asset `opencode-offpeak-0.4.3.tgz`, **199569 bytes**, SHA-256 `be044597c80bd0a5ee62d6cf810299046a5286a3710d96c62f9a2663cffca71d`; reproduced byte-for-byte from two clean tag archives.
- **v0.4.4** tag object `79806025b7da07a3376ed91535e18af236213970` → commit `aacceef1d134fc419e26a7d7c36b4b90c1b9d0cb`; asset `opencode-offpeak-0.4.4.tgz`, **200480 bytes**, SHA-256 `d2e47d9694bcc8b3647f27e8d0f2ac92f1da7251a913bf1eecabe0c9e89b71ab`; reproduced byte-for-byte from two clean tag archives.
- GitHub asset digests match both tarballs. Exact-tag install `git+.../opencode-offpeak.git#v0.4.4` was verified in an isolated 2.4.0 TUI: server, TUI, and `dist/gui-experimental.cjs` present, `/offpeak status` OK.

**Deployment and live verification (final).**
- Host CLI upgraded in place from **2.3.2** to **2.4.1** with `opencode upgrade 2.4.1`; the wrapper `/root/cli-persistence/bin/opencode` is unchanged.
- `/root/.config/opencode/opencode.json` now pins exactly `git+https://github.com/lutzkind/opencode-offpeak.git#v0.4.4`; backups `opencode.json.bak-*-pre-v0.4.3` and `-pre-v0.4.4` were created.
- A server restart at 17:05:06Z brought the live service to OpenCode **2.4.1** (`/root/.opencode/bin/opencode serve --service`, PID 1147130). Logs show v0.4.4 loading with no failure; `opencode plugin list` reports version `aacceef`.
- Live RPC `status` (opencode-go/deepseek-v4.1-flash): enabled, auto, CLI ON/Desktop ON, **OFF_PEAK**, requests allowed, next transition `1795482000000`, queue/waiting/failed 0.
- Live TUI on 2.4.1: `/offpeak status` rendered `Plugin: ENABLED`, `Pricing: OFF_PEAK`, both globals ON, `Requests: ALLOWED`, queue 0/0/0.
- No `opencode-offpeak` load warning after the 17:05 restart. The 14 historical guard failures in the log all predate v0.4.3.

**Residual limitations.**
- The Desktop application's own GUI bundle must list `#v0.4.4` in its local `opencode.json(c)`; this host cannot update the remote macOS install. Desktop 2.3.0+ remains required.
- No OpenCode Desktop/Electron window is available on this host; GUI behavior is verified through the packaged bundle and the installed 2.4.1 GUI SDK.
- On 2.4, `/offpeak` typed in the first seconds after a TUI launch can precede TUI plugin registration; retype after reconciliation. The server enforcement is unaffected.
- The version ceiling remains `>=2.0.26 <2.5.0`; 2.5.0 is rejected until tested.
- `opencode-free-first` remains pinned at v0.4.0 and is untouched; no dependency or import was added.

**Cleanup.** Temporary verification/config directories under `/tmp/opencode/offpeak-*`, `/tmp/opencode/release-v043*`, `/tmp/opencode/release-v044*`, and `/tmp/opencode/sdk-diff` are non-production scratch. All test tmux sessions were killed; no test server remains.

**Shared handoff.** `/root/mcp-shared/chatgpt/opencode-offpeak/opencode-2.4-compat-2026-11-23/HANDOFF.md` (manifest, verification summary, and mount checksum in that directory).

## 2026-11-23 Independent protection controls, Desktop commands, and real chat names (`v0.4.0` → `v0.4.2`)

**Scope.** Add interface-scoped global protection commands, a per-chat override control in CLI and Desktop, native Desktop composer slash commands, accurate Desktop chat titles/project names, and non-chat Desktop hold/resume feedback — without changing pricing policy, model selection, the queue schema, or adding a service/database/scheduler.

**Preflight (verified).** The canonical checkout is `/root/opencode-offpeak`; live host is OpenCode **2.3.2** with `@opencode/plugin@2.3.2`. The installed GUI SDK supports `Command.slash` natively and `ServerRef.data.session/project` exposes canonical titles/project IDs; `Sessions.current()` still clears while Settings is open, so the v0.3.3 resolution path remains. Live server was pinned to `v0.3.1` at start. Existing `clients-v1` (independent CLI/Desktop defaults) and `session-overrides-v1` (explicit chat bypass) were reused unchanged. Work fits the approved architecture.

**Implementation.**
- `src/commands.ts` is the one `/offpeak` grammar/executor shared by TUI and Desktop. Canonical forms are `/offpeak protection global on|off` (writes only the calling surface's `cli`/`desktop` field), `/offpeak protection chat on|off` (writes/clears the actual session override), and `/offpeak status` (both globals, chat source/override, effective state, queue). Existing `/offpeak client` and `/offpeak session` forms remain aliases over the same state. `src/format.ts` holds the tiny display formatter so the GUI bundle does not import policy data.
- `src/tui.ts` now passes `surface: "cli"` and the routed session to the shared command implementation.
- `src/gui.tsx` registers `/offpeak` through the installed GUI SDK's `Command.slash`, passes `surface: "desktop"`, and subscribes to `rpc.opencode-offpeak.hold`/`resume` for Desktop toasts. It does not create an engine or duplicate command/protection logic.
- `src/gui/settings.tsx` exposes exactly **Desktop Protection** and **Protection for this chat**. It shows read-only CLI Protection, real chat title/project/shortened ID, full session ID, ownership, and effective protection. The chat switch is checked when protection is effective; its description says whether the chat follows the interface/global default or is explicitly bypassed.
- `src/gui/connection.ts` resolves titles from `server.data.session.get(id).title`, then project name/canonical directory basename, then `Untitled session`, plus a shortened ID. A session absent from the synced store is loaded once via the supported session API; renames/moves follow OpenCode's reactive store. No title database or poll.
- `src/server.ts` now returns authoritative client status with session actions and with `client-set` (when a session is supplied), and documents the canonical protection commands in usage errors.
- **v0.4.1:** OpenCode can load the server plugin once per project/location. Each engine had a stale in-memory copy of the shared `clients-v1` document, so a session registration in another location could revert a global default (live-observed Desktop OFF). Writes now read the latest document under a process-wide lock and apply only the changed default/session delta; every guard, `clientStatus`, and `status` refreshes first. Read failure still means both defaults ON, ownership cleared, writes refused.
- **v0.4.2:** committed `dist/gui-experimental.cjs` (the only committed build artifact) and changed `.gitignore` so a bare git-tag install includes Desktop's GUI; CI rebuilds it and fails on drift.

**Tests and CI (all local, zero paid traffic).**
- `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm pack --dry-run`: **175 tests, 0 failures** on the final merge commit.
- New tests cover shared command parsing/output, interface-scoped global writes, per-chat on/off, status feedback, packaged-bundle command registration/slash metadata, hold/resume toasts, real/untitled/renamed titles, one-shot metadata sync, full-ID access, queue changes with waiting work, and the two-location stale-engine regression.
- Real OpenCode 2.3.2 fixture tests remain green: protected request **0** provider requests before the boundary and exactly **1** at it; peak compaction **0** before and **1** after.
- CI: PR **#24** run **45125019359** (ubuntu/macos pass); PR **#25** run **45153150539** (pass); PR **#26** run **45154766959** (pass).

**Releases.**
- PR **#24** merge commit **`5b19243f2b4dc05dabfbb28dd628d38647393894`**; annotated tag **v0.4.0** object `a1180ccfcf179190be661e0004f75bf2e27e45dd` → `5b19243`. Release asset `opencode-offpeak-0.4.0.tgz`, **192617 bytes**, SHA-256 **`51b03bdd2ffecf3c507db4376b78ec10df73a01539c4b1b321981eba3eebfd8f`**.
- PR **#25** merge commit **`23a0341e1139856f31019abd4932b9252a4ded5a`**; annotated tag **v0.4.1** object `6fd2eda083e1805368e37f92473b00398ba6d2af` → `23a0341`. Release asset `opencode-offpeak-0.4.1.tgz`, **195684 bytes**, SHA-256 **`f40d3b58b2fa5b452a13d5f3090fb95c1f5c67a3bb78d74a8449fce369efc5d7`**.
- PR **#26** merge commit **`3f0bf65920bfcc964cb5f9b8feec2e4d86419b38`**; annotated tag **v0.4.2** object `df95db17374d3fbd7d9f380bcfaf4e62c49c710c` → `3f0bf65`. Release asset `opencode-offpeak-0.4.2.tgz`, **196316 bytes**, SHA-256 **`abfe5dd200b03f299859175a709ac8de71deb9fd80e542cbdeb0aedc12ab4401`**. Committed/tarball GUI bundle SHA-256 **`94f514debf4d070ffa3bdec5a314e56c470e1fd2c0c08da38751547dd6e1ab1d`**. Both v0.4.0–v0.4.2 tarballs were reproduced byte-for-byte from two clean tag clones; GitHub asset digests match.

**Deployment and live verification (final: `v0.4.2`).**
- `/root/.config/opencode/opencode.json` pins exactly `git+https://github.com/lutzkind/opencode-offpeak.git#v0.4.2`; `opencode plugin list` reports version `3f0bf65`; `opencode reload` applied.
- `/api/plugin`: target `#v0.4.2`, version `3f0bf659...`, `features {server:true,tui:true,gui:true}`, `state.status="active"`. The installed git-tag cache now contains `dist/gui-experimental.cjs`; the actual installed bundle was loaded with the real `@opencode/plugin/gui@2.3.2` SDK and registered one settings page plus the `/offpeak` slash command (`arguments:true`) and entries **Desktop Protection**, **CLI Protection**, **Protection for this chat**, **Chat title**, **Effective protection**.
- Live RPC independence: CLI ON / Desktop OFF → `desktop on` gave CLI ON / Desktop ON → `cli off` gave CLI OFF / Desktop ON → `cli on` gave both ON. No command changed the other interface.
- Live per-chat override: a temporary session was registered as CLI, `session-off` returned `source=session-override`, `protection=OFF`, effective OFF at PEAK with both globals still ON; `session-on` returned `source=client-default`, protection ON. The session was deleted through the supported API; `session-overrides-v1` is empty.
- Live cross-location regression: a session was created in `/tmp/opencode/offpeak-live-crossloc` to boot that location's engine; Desktop was set OFF; a registration routed to that stale location preserved CLI ON / Desktop OFF; a cross-location `client` read showed Desktop OFF; Desktop was restored ON.
- Real CLI TUI (live server, temporary session): `/offpeak status` showed `CLI global protection: ON`, `Desktop global protection: ON`, `Protection for this chat: follows the CLI global (ON)`, effective ON, queue 0/0/0; `/offpeak protection global on` showed both globals and `(not modified)` for Desktop; `/offpeak protection chat off` showed explicit OFF with both globals `(not modified)` and effective OFF; `/offpeak protection chat on` restored follow-global and effective ON. All temporary sessions were deleted; tmux servers were killed.
- Final live status: enabled, `auto`, CLI ON/Desktop ON, **OFF_PEAK**, requests allowed, queue/waiting/interactive/recovery/failed all 0. Live `pricing`: `opencode-go/deepseek-v4.1-flash` → `OFF_PEAK`/allowed/`deepseek-opencode-go`; `opencode/deepseek-v4.1-flash-free` → `UNTRACKED`/allowed. No plugin load/error warnings in the recent log.

**Desktop limitation.** No OpenCode Desktop/Electron application is installed on this host. Desktop behavior is verified through the actual installed git-tag package's `gui-experimental.cjs` (features.gui=true) with the real 2.3.2 GUI SDK, the packaged-bundle tests, and the shared RPC contract — not by driving a live Desktop window. The user's Desktop machine must list `#v0.4.2` in its own `opencode.json(c)` and run Desktop 2.3.0+. The macOS Desktop install also needs the updated local checkout/tarball; the host cannot perform that remote step.

**Residual limitations (unchanged unless noted).**
- Desktop's first prompt in a brand-new draft can race registration; the server still holds the unknown peak request and releases it when registration arrives. No supported pre-submit hook exists.
- A session opened by both clients stays `ambiguous` and protected unless an explicit chat override is set.
- Headless `opencode run` remains `UNKNOWN`/protected.
- `chat on` means "follow the interface global"; it cannot force ON against a globally OFF interface. There is no explicit ON override by design.
- The Desktop chat list covers sessions open as shell tabs; it is not a separate history browser.
- The OpenCode version ceiling remains `>=2.0.26 <2.4.0`.

**Cleanup.** Temporary verification sessions were deleted through the supported API; no test servers, tmux sessions, or fixture providers remain running. Build clones/tarballs and captured pane evidence are retained under `/tmp/opencode/release-v04*`, `/tmp/opencode/v04*-*.txt`, and `/tmp/opencode/offpeak-*` as non-production scratch.

**Shared handoff.** `/root/mcp-shared/chatgpt/opencode-offpeak/independent-protection-controls-2026-11-23/HANDOFF.md` (manifest, verification summary, live/CI/release evidence, and shared-mount checksums in that directory).


## 2026-11-21 Desktop settings page keeps the current session (`v0.3.3`)

**Trigger.** On OpenCode Desktop 2.3.2 (macOS), `Settings > Offpeak > Current session` always showed **"No session focused"** with a session tab open, so the v0.3.2 row **Allow peak pricing in this session** (and Ownership / Effective protection) never rendered. Client defaults, the Desktop switch, and read-only CLI protection worked.

**Root cause (confirmed in the 2.3.2 declarations).** `@opencode/plugin/gui` defines `Sessions.current()` only while the route shows the mounted session screen: "Undefined on Home, on a draft, while the route has left the mounted screen". Opening Settings is exactly that transition, so `current()` became `undefined`. The page read only `current()`, so `targetSessionID()` was always undefined and the server returned no session block. `Sessions.list()` and `Tabs.list()` remain available: each `ShellTab` carries `session?: SessionRef` and `active`.

**Implementation.** `src/gui/connection.ts` adds `openSessions()`, `rememberRoutedSession()`, and `resolveSessionTarget()`, which follows: explicit pick → mounted session → active tab → last routed session (remembered by `gui.tsx` when `current()` was defined) → a single open session. `defaultServerID()` now prefers the resolved session's server, then a single-server session set, then the Desktop's own local (`builtin`/`sidecar`) server; `resolveTargetServer()` uses the same resolution when no server is preferred. `src/gui/settings.tsx` adds a **Session** selector when more than one session is open on the selected server, follows the selected session's server when it differs, shows **No session open** only when no shell tab owns a session, and **No session open on this server** when sessions exist elsewhere. Registration uses the resolved target session.

**Tests.** `test/gui.test.mjs` adds `settings resolves the routed session after the route leaves the session screen` (mounted, active tab, remembered, explicit pick, sole session, empty) and `the settings page prefers the session's server, then the local server`. Full `npm run check` on the merge commit: lint, typecheck, **162 tests, 0 failures**.

**Release.** PR **#23** (`fix/desktop-settings-session`), CI run **44860409578** passed on `ubuntu-latest` and `macos-latest`; merge commit **`1a252d7a2a9d519ee509306fed9f64f6d3c888a7`**. Annotated tag **v0.3.3** → `1a252d7`; release `https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.3.3` carries `opencode-offpeak-0.3.3.tgz`, **172765 bytes**, SHA-256 **`3141cbfbbc0206f0b463e08e9cd87c11cb7a6e32153249e20ae5c7693432ad73`**, digest verified through the GitHub API. Docs: CHANGELOG, README, ARCHITECTURE, RELEASING, `docs/troubleshooting.md`, `docs/releases/v0.3.3.md`.

**Host state.** Live server plugin pin remains `v0.3.1`; the fix is GUI-only and needs no server change (`session-on`/`session-off` already exist). No reload or restart was performed.

**Packaging (unchanged).** A bare git-tag install still omits `dist/gui-experimental.cjs`. Desktop on the Mac uses a local checkout of the tag; update it to `v0.3.3` in place and rebuild.

## 2026-11-19 Desktop per-session switch (`v0.3.2`)

**Trigger.** On 2026-11-19, the 06:00–10:00 UTC peak window held two interactive sessions (created 06:03:51 and 06:05:16) until the 10:00:02 boundary. The user switched **Settings > Offpeak > Desktop protection** off and the session did not resume. Live `control` RPC showed why: both sessions were `ownership: cli`, `protection: ON`, `source: client-default`, with `defaults {cli: on, desktop: off}`. The Desktop page only wrote the Desktop client default, which never applies to a CLI-owned, shared, or unregistered session.

**Implementation.** `./gui-experimental` now exposes the second level the CLI already had. `src/gui/connection.ts` adds `setSessionProtection()` (writes `session-off`/`session-on` through the routed session's server, then re-reads the authoritative `client` status, because the server's session action returns message/state only) and `sessionOverrideActive()` (override detection, deliberately separate from effective protection). `src/gui/settings.tsx` adds **Allow peak pricing in this session** under Current session; it is disabled for queue-owned sessions and its state follows the explicit override, so a client default that already permits peak is never mistaken for a session grant. `src/gui.tsx` registers the new settings entry for search. Client defaults are unchanged; the CLI default remains read-only on the page.

**Tests.** `test/gui.test.mjs` adds coverage for the write path (`session-off` → re-read, `session-on` → re-read), the missing-session rejection, and `sessionOverrideActive` vs a client default. The packaged-bundle test asserts the `session-override` entry. `npm run check` on the merge commit: lint, typecheck, **160 tests, 0 failures**. `npm pack` includes `dist/gui-experimental.cjs` and the new label.

**Release.** PR **#22** (`feat/desktop-session-override`) passed CI run **44526384933** on `ubuntu-latest` and `macos-latest`; merge commit **`791d614d2a0d630f099b4f0b7e99c5497cf6db1f`**. Annotated tag **v0.3.2** → `791d614`. Release `https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.3.2` carries `opencode-offpeak-0.3.2.tgz`, **168975 bytes**, SHA-256 **`7c15b70326c984ec1cedf04a95b0760f926e0290426342a6553342eb9edb3e54`**, digest verified through the GitHub API. `package.json`/lock are `0.3.2`; CHANGELOG, README, ARCHITECTURE, RELEASING, docs, and `docs/releases/v0.3.2.md` are updated.

**Packaging finding (open).** `opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.3.2` installs the package **without `dist/`** (verified in the OpenCode plugin cache): `exports["./gui-experimental"]` then resolves to a missing `dist/gui-experimental.cjs`. The server/TUI entrypoints are unaffected (they use the `bun` source condition). Desktop users therefore need the release tarball asset, not the bare git tag, unless the installer builds the package. The same layout applies to v0.3.0/v0.3.1. Not changed here; candidate for v0.3.3 (commit the ~10 KB bundle, or add a build step the installer actually runs).

**Host state.** The live server stays pinned at `v0.3.1`; the new Desktop switch needs no server change because `session-on`/`session-off` already exist there. No reload or restart was performed during the work to avoid interrupting active sessions.

## 2026-11-18 OpenCode 2.3.2 compatibility (`v0.3.1`)

**Reported state.** The live host runs **OpenCode 2.3.2** (released 2026-11-18T01:35Z; 2.3.1 at 00:17Z), installed before this pass. The plugin was pinned at `v0.3.0`, whose validation stopped at 2.3.0. The declared range `>=2.0.26 <2.4.0` already admitted 2.3.1/2.3.2, so the task was to verify the runtime contract, not widen it.

**API diff (verified).** npm-packed `@opencode/plugin` 2.3.0 vs 2.3.2: `dist/effect/plugin.d.ts` and `dist/promise/plugin.d.ts` narrow `experimental.generate` to `Omit<..., "video">` (video is server-only); `session.d.ts` adds `SessionIdleBackground { kind: "codemode" }`; `package.json` raises the internal `@opencode/*` set to 2.3.2. `model.request`, `http.request`, `experimental.ws.*`, `retry`, session events, storage, `rpc.register`, and the TUI context keep their signatures. The plugin uses none of the changed surfaces.

**Background compaction (new default).** 2.3.1 replaces `experimental.background_compaction` with `compaction.background` and defaults it to `true`. Source at v2.3.2: `SessionCompaction.summarize()` serves both foreground and background summaries, and both prepare through `SessionModelRequest.compaction()`, whose scope `kind` is `"compaction"`. The pre-model hold (`guardModelRequest`) and the outbound transport guard therefore cover a background summary exactly like a foreground compaction. No plugin code reads or changes compaction settings.

**Implementation.** No runtime behavior change. `package.json` is `0.3.1` and `@opencode/plugin` is `2.3.2`. Documentation (README compatibility line, ARCHITECTURE, DECISIONS, ROADMAP, RELEASING, `docs/development.md`, `docs/troubleshooting.md`, new `docs/releases/v0.3.1.md`) is updated. Test changes: the compat matrix includes `2.3.2`/`v2.3.2`; the package-layout test pins SDK `2.3.2`; both real-server tests report the host's actual version instead of a hardcoded `2.3.0`; the fixture provider returns a template-shaped summary for compaction prompts; and a new real-server test covers a peak compaction hold.

**Tests and evidence (local, zero paid traffic).** `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`: **158/158** in 155s on the installed 2.3.2. Real-server integration **2/2**: client defaults (25s) and peak compaction (57s: **0** provider requests at peak, exactly **1** at the boundary). Real TUI **2/2**. `npm pack --dry-run`: 66 files, 166.8 kB. Three isolated repeats of the client-defaults test passed.

**Observation (not reproduced).** During one heavily loaded full-suite pass (load average ~13.5), the client-defaults test released the held work as the plugin's semantic continuation ("Continue the task in this session…") instead of the original request. Four subsequent runs (three isolated, one full suite at 158/158) passed. The assertion now prints every provider request text and `OFFPEAK_KEEP_TEMP=1` retains the server temp/log directory if it recurs. Recorded as a residual observation, not a reproduced defect.

**Release.** PR **#21** (`fix/opencode-2.3.2-compat`) passed CI run **44240865729** on `ubuntu-latest` and `macos-latest` (head `6b3a85b34da960870a1d853a947b37e3eb0eae3f`); merge commit **`c320d9cda33aafde64dcaa350532344ad728a8b7`**. Annotated tag **v0.3.1** object **`352823de531948917bd6321b406787dbc93734c2`** → commit `c320d9c`. Release `https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.3.1` carries `opencode-offpeak-0.3.1.tgz`, **166815 bytes**, SHA-256 **`77562dff9f1b7e648ade9a845be243461d6c5cd188f9aef31a3890eea0fccb72`**, reproduced byte-for-byte from two clean `v0.3.1` tag archives (`npm ci` + `npm run compile` + `npm pack`); the GitHub asset digest matches.

**Production server.** `/root/.config/opencode/opencode.json` now pins only `git+https://github.com/lutzkind/opencode-offpeak.git#v0.3.1` (the `#v0.3.0` entry was removed with `opencode plugin remove`); that plugin line was the only configuration change. `opencode reload` applied. `/api/plugin` reports target `#v0.3.1`, version `c320d9c...`, `features.server=true`, `features.tui=true`, `state.status="active"`, with no plugin load warnings or errors after the reload. Live `pricing` RPC: `opencode-go/deepseek-v4.1-flash` → `OFF_PEAK`/allowed/`deepseek-opencode-go`/`nextTransition=1794981600000`; `opencode/deepseek-v4.1-flash-free` → `UNTRACKED`/allowed. Live status: enabled, `auto`, client defaults CLI ON/Desktop ON, OFF_PEAK, requests allowed, queue/waiting/interactive holds/recovery/compaction recovery/refusals/failed all 0. A live smoke through the installed release on the free model replied `offpeak v0.3.1 live ok`; its archived session was deleted through the supported API afterwards.

**Residual limitations.** Unchanged: Desktop 2.3.0+ for the GUI entrypoint, the Desktop first-draft peak race, ambiguous/shared sessions staying protected, headless `opencode run` remaining `UNKNOWN`, the `<2.4.0` ceiling, and the plugin neither reading nor changing OpenCode's compaction settings.

**Cleanup.** No test servers, tmux sessions, fixture providers, or smoke sessions remain. Release clones and the tarball are retained under `/tmp/opencode/release-v031-*` and `/tmp/opencode/opencode-offpeak-0.3.1.tgz` as non-production scratch evidence.

## 2026-11-17 Independent CLI and Desktop protection (`v0.3.0`)

**Scope.** Add persistent, independent off-peak protection defaults for OpenCode CLI/TUI and OpenCode Desktop, a native Desktop settings page, reliable client ownership without unsafe guesses, and deploy/verify the server-side release. Existing `/offpeak on|off`, `/offpeak session on|off`, queue, retry, recovery, pricing policies, and fail-closed behavior are unchanged.

**Identification decision (verified, not assumed).** The installed OpenCode 2.3.0 `model.request`, `http.request`, and experimental WebSocket hooks expose `sessionID`, `agent`, `model`, `kind`, and transport data, but no client identity. There is no supported server request-context field, header, or session-creation hook that distinguishes CLI from Desktop. The plugin therefore uses supported client-side registration through typed RPC: the TUI observes `ui.router.current()`/`ui.tabs` and registers the routed session with its connected server; the GUI observes `ctx.sessions.current()` and registers with `SessionRef.server.client` (the session's actual server, remote included). Registration is additive and idempotent. One client means that client's default; both clients mark the session `ambiguous`; no registration is `UNKNOWN`. Both ambiguous and unknown sessions stay protected. No IP/User-Agent/environment guess, undocumented internals, heartbeat, lease, polling loop, second server, DB, queue, or scheduler was added.

**Known API gap.** Desktop has no supported pre-submit hook for a brand-new draft, so its first peak request can race the GUI's registration. The server fails closed: the unknown request is held, never sent unprotected, and is released when Desktop registration arrives if Desktop protection is OFF. Off-peak requests are unaffected. Headless `opencode run` has no client extension and remains `UNKNOWN` (protected). This limitation is documented in README, ARCHITECTURE, DECISIONS, and troubleshooting; it is not presented as complete pre-request identification.

**Implementation.** One package, one server engine, one canonical policy. `src/store.ts` adds `opencode-offpeak/clients-v1` (`defaults` both `"on"` plus per-session `clients`/`ambiguous`/`updatedAt`). `src/engine.ts` adds client defaults, registration, effective precedence, persistence, bounded cleanup, and status fields. `src/rpc.ts`/`src/server.ts` add `client`, `client-set`, and `client-register` control actions. `src/tui.ts` adds `/offpeak client [cli|desktop on|off]` and reactive session registration. `src/gui.tsx`, `src/gui/settings.tsx`, and `src/gui/connection.ts` add the native `./gui-experimental` entrypoint, built by `@opencode/plugin/gui/vite` into one `dist/gui-experimental.cjs`. The GUI imports no server/engine code. `@opencode/plugin` was raised to `2.3.0` for the GUI SDK; the declared server/TUI range remains `>=2.0.26 <2.4.0`.

**Precedence.** Invalid config/`UNKNOWN` pricing fails closed; explicit `/offpeak session off` wins for that session; a single-owner session uses its client default; queue-owned sessions never inherit a client default; unknown/shared sessions stay protected. Changing one client default writes only its field and wakes existing holds through the existing signal/pump, releasing a still-waiting verified-PEAK request in place.

**Tests and evidence (all local, zero paid traffic).** `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, and `npm pack --dry-run` pass; suite **157/157**. New deterministic coverage is in `test/client-protection.test.mjs` (independent ON/OFF combinations, cross-effect isolation, explicit override precedence, migration, reload/restart persistence, deletion cleanup, unknown/shared fail-closed, held-request release, global OFF, invalid storage) and `test/gui.test.mjs` (actual packaged bundle load, one command/page, server-targeted RPC, remote error handling, no server engine in the bundle). `test/integration-client.test.mjs` runs a real OpenCode 2.3.0 server with a local fixture provider and a short simulated peak window: protected CLI sent **0** provider requests until the boundary and exactly **1** at the boundary; authorized Desktop sent exactly **1** at peak; settings survived a real server restart; deletion cleaned ownership. `test/tui-client.test.mjs` runs the real CLI TUI against an isolated server: a newly created session registered as CLI, `/offpeak client` showed the defaults, `/offpeak client desktop off` did not release the CLI request, and `/offpeak client cli off` released it with no duplicate. Packed TUI smoke passed on OpenCode **2.0.26** and **2.3.0**.

**Release.** PR **#20** (`feat/independent-client-protection`) passed CI run **44066246410** on `ubuntu-latest` and `macos-latest` (head `a9a577fa...`); merge commit **`db0489cf4635b959bdc0e2b840f6b15440424ef8`**. Annotated tag **v0.3.0** object **`3268f0522b97ccf03fe3dc9cc1f285ae19808700`** → commit `db0489cf...`. Release `https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.3.0` carries `opencode-offpeak-0.3.0.tgz`, **164582 bytes**, SHA-256 **`dbfd6aee8043da5bf4387d219f5e2b78370331c0e404de17c9b45405af8a9a7b`**, reproduced byte-for-byte from two clean `v0.3.0` tag archives (`npm ci` + `npm run compile` + `npm pack`); the GitHub asset digest matches.

**Production server.** `/root/.config/opencode/opencode.json` now contains only `git+https://github.com/lutzkind/opencode-offpeak.git#v0.3.0` for this plugin (the `#v0.2.2` entry was removed with `opencode plugin remove`). `opencode reload` applied. `/api/plugin` reports target `#v0.3.0`, version `db0489cf...`, `features.server=true`, `features.tui=true`, `state.status="active"`. Live RPC checks set CLI OFF → Desktop ON, then CLI OFF → Desktop OFF, then CLI ON → Desktop OFF, then both ON, proving one setting never wrote the other; defaults were restored to ON and persisted across another reload. Storage readback: `opencode-offpeak/clients-v1` has `defaults: {cli:"on",desktop:"on"}` and one live CLI session association; `session-overrides-v1` is empty. Live `pricing` RPC: `opencode-go/deepseek-v4.1-flash` → `OFF_PEAK`/allowed/`deepseek-opencode-go`/`nextTransition=1794963600000`; `opencode/deepseek-v4.1-flash-free` → `UNTRACKED`/allowed. Live `/offpeak status` reports `Client defaults: CLI ON, Desktop ON`, `Client ownership: cli`, `Effective protection: ON (client-default)`, `Requests: ALLOWED`, queue/waiting/failed 0. Live `/offpeak client` reports both defaults and `This session: CLI`. A production smoke session was created with no provider prompt, used for the TUI checks, then deleted through the supported API; ownership changed from `cli` to `unknown`.

**Desktop local installation (not deployed from this host).** No OpenCode Desktop app is installed or reachable in this environment, so the local GUI entrypoint was **not** deployed. It was built, packaged, loaded as the actual `dist/gui-experimental.cjs`, and its setup/RPC targeting were tested. To deploy locally, the user must list the same package in Desktop's own global `opencode.json(c)` (not `cli.json`, and not only on the remote server):

```jsonc
{
  "plugins": ["git+https://github.com/lutzkind/opencode-offpeak.git#v0.3.0"]
}
```

The server must also run `#v0.3.0` (it does). Desktop must be 2.3.0+. Then open **Settings > Offpeak**. The page selects the current session's server (or an explicit Server row), reads `client` status, and writes only `client-set {client:"desktop"}` through that server's typed RPC.

**Residual limitations.**
- Desktop first-draft peak race described above; no supported pre-submit hook exists in the installed SDK.
- Shared sessions (observed by both clients) remain protected permanently until deletion; there is no lease expiry or automatic ownership reset.
- Headless `opencode run` has no TUI/GUI extension and remains `UNKNOWN`/protected.
- Two CLI instances or two Desktop windows are one client class; no per-device distinction is claimed.
- GUI behavior is validated via the packaged bundle and shared RPC; a live Electron Desktop integration was not possible here.
- The usual queue/session recovery limitations and the explicit OpenCode version ceiling remain unchanged.

**Post-release maintenance.** Docs commit `e3fbde9` records this handoff on `main`; test-only commit `0c56ccf` serializes the test suite (`--test-concurrency=1`) so real fixture/TUI tests cannot starve deterministic timer tests. The published v0.3.0 artifact predates the serialization flag; it changes only the development test script, not runtime code or the GUI bundle.

**Cleanup.** No test servers, tmux sessions, fixture providers, or temporary production sessions remain. Release build clones and the tarball are retained under `/tmp/opencode/release-v030-*` and `/tmp/opencode/opencode-offpeak-0.3.0.tgz` as non-production scratch evidence.

## 2026-11-16 OpenCode 2.3.0 compatibility (`v0.2.2`)

**Reported state.** The live host runs **OpenCode 2.3.0** (released 2026-11-13). `opencode-offpeak` was pinned at `v0.2.1`, whose range was `>=2.0.26 <2.3.0`, so both entrypoints threw the compatibility error before registering any hook or command. Live log evidence at `2026-11-16T03:39:39.853Z`:

```text
level=WARN message="failed to load plugin" plugin.id=opencode-offpeak cause="Cause([Die(Error: opencode-offpeak requires OpenCode >=2.0.26 <2.3.0; this server host runs 2.3.0. Use an OpenCode release inside that range, or update opencode-offpeak before using a newer host, then restart OpenCode.)])"
```

Peak-price blocking was completely absent on the host. The local suite reproduced it: `npm run check` failed only the real-TUI smoke test (134/135) because `/offpeak status` never registered on 2.3.0.

**Root cause (verified, not inferred).** The failure was the guard, not a removed runtime contract. Diffing `@opencode/plugin@2.0.26` against `@opencode/plugin@2.3.0`:

- `dist/tui` declarations are byte-identical.
- `context.app.version` is still `string`; `rpc.register`, `storage`, and `session.hook` keep their signatures.
- `model.request`, `http.request`, `http.response`, `experimental.ws.*`, and `retry` hook shapes are unchanged.
- 2.3 only adds surfaces: `session.fork`, `experimental.model.resolve`, `experimental.idle`, artifacts, credentials, `session.instructions`, `session.list`, event type filters. It deprecates `generate` in favour of `experimental.generate.text`, which this plugin does not call.
- `session.wait` moved to `ExperimentalSessionApi` but remains exposed as `context.session.wait`.

**Change.** `SUPPORTED_OPENCODE_RANGE` is now `>=2.0.26 <2.4.0`; `isSupportedOpenCodeVersion` accepts minor `3` and still rejects `2.4.0` and 3.x. `package.json` `engines.opencode` is exactly the constant. Version is **0.2.2**. The `@opencode/plugin` dependency stays pinned at **2.0.26** per the 2026-11-09 decision; the source is separately typechecked against `@opencode/plugin@2.3.0`. Release metadata, README, ARCHITECTURE, DECISIONS, RELEASING, ROADMAP, SECURITY, `docs/development.md`, `docs/troubleshooting.md`, CHANGELOG, and `docs/releases/v0.2.2.md` were reconciled.

**Test changes.** `test/compat.test.mjs` accepts `2.2.7` through `2.3.99` and rejects `2.4.0`; `test/installed-package.test.mjs` and both entrypoint error regexes assert the new range. Suite remains **135 tests**. During evidence collection one full-suite run missed the shared five-second `until()` deadline while the real-TUI smoke test competed for CPU; the scenario passed on re-run and six consecutive full runs then passed. The deadline is now fifteen seconds (commit `ad1ab2e`, test-only, released artifact unchanged).

**Dual matrix (deterministic).**

| Target | Result |
|---|---|
| Host OpenCode **2.3.0** | `npm run lint`, `npm run typecheck`, `npm test` — **135/135**, including the packed-plugin real-TUI load and `/offpeak status` |
| Minimum OpenCode **2.0.26** (isolated binary at `/tmp/opencode/offpeak-260-api/opencode-2.0.26/opencode`) | packed-plugin TUI smoke — **1/1 pass** |
| Scratch `@opencode/plugin@2.3.0` typecheck | passed (source compiles against the newest declarations) |
| Pinned `@opencode/plugin@2.0.26` typecheck | passed |

**Zero-paid-traffic behavioural proof (release artifact).** The packed `0.2.2` tarball ran `opencode run --standalone` on **2.3.0** against a local fixture provider (`offpeak-fixture`, `http://127.0.0.1`) with a simulated PEAK window ending `2026-11-16T04:10:00Z`. Result: **0 provider requests before the boundary**; exactly **1** primary request at `04:10:00.075Z`; reply `fixture-reply-ok`; exit 0; same pre-titled session `ses_e1d74f8aeffeXuIka6nufVhdGE`. No real provider or paid endpoint was contacted. Evidence at `/tmp/opencode/offpeak-230/proof/summary.json`.

**Negative proof.** Packaged `dist/compat.js` accepts `2.0.26`/`2.2.6`/`2.3.0`/`2.3.99` and rejects `2.0.25`/`2.4.0` with `opencode-offpeak requires OpenCode >=2.0.26 <2.4.0; ...` and no `opencode upgrade` advice.

**Release and live install.** PR **#19** (`fix/opencode-2.3-compat-v022`) passed CI run **43802869511** on `ubuntu-latest` and `macos-latest`; merge commit **`0dc3129`**. Annotated tag **v0.2.2** object `7ac6eb639c6d3a8cfe8a14f19954aab0885916f0` → commit `0dc31298d95ece09d001250f10afa47a62d75ca6`. GitHub release `https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.2.2` carries `opencode-offpeak-0.2.2.tgz`, **135995 bytes**, SHA-256 **`14579daa6bc7cf761960958de7e52cc6f9e8d7bd3794175c3574197d20d11b97`**, reproduced byte-for-byte from two clean `v0.2.2` tag archives (`npm ci` + `npm run compile` + `npm pack`). Live config pins `#v0.2.2`; `opencode reload` applied; `/api/plugin` reports target `#v0.2.2`, version `0dc31298...`, `state.status: "active"`, server and TUI active. Live TUI `/offpeak status` on 2.3.0: `Plugin: ENABLED`, `Mode: auto`, `Policy: deepseek-opencode-go`, `Pricing: OFF_PEAK`, `Requests: ALLOWED`, next transition `Nov 16, 2026, 1:00 PM GMT+7`, queue `0 queued, 0 waiting, 0 failed`. Live `pricing` RPC: `opencode-go/deepseek-v4.1-flash` → `OFF_PEAK`/allowed/`deepseek-opencode-go`/`nextTransition=1794808800000`; `opencode/deepseek-v4.1-flash-free` → `UNTRACKED`/allowed/`No policy matches this provider.` Production `offpeak.json`, provider configuration, and the queue schema were not edited.

**Residual risk (new in 2.3).** OpenCode 2.3 no longer makes `rpc.call` wait up to five seconds for a Location that is still loading plugins. A `/offpeak` invocation in the first moments of startup could precede server-side RPC registration. The command is provided by the TUI entrypoint and normal interactive use happens after reconciliation; a probe that sent keys as soon as the composer rendered hit an unrelated early-TUI state, and no failure was observed once the TUI was interactive. No retry loop was added; this is recorded in `DECISIONS.md` and the release notes.

**Third narrow-ceiling failure.** v0.1.6 shipped `<2.1.0`, v0.2.0 shipped `<2.2.0`, and v0.2.1 shipped `<2.3.0`; each was overtaken within days. The documented policy is still an explicit verified ceiling widened per tested release. Removing the ceiling or turning the guard into a warning remains an architecture change requiring user approval and was not done. A standing finding is recorded in `DECISIONS.md`: each OpenCode minor currently needs a plugin release before the host can use it.

**Related finding (not changed here).** `opencode-free-first` v0.4.0 declares `engines.opencode: ">=2.0.26 <2.2.0"` but has no runtime version guard, so it loads and reports active on 2.3.0. Its manifest range is stale metadata, not a load failure; reconcile it in that repository rather than here.

## 2026-11-09 OpenCode 2.2.6 restoration (`v0.2.1`)

**Reported state.** The live OpenCode background service had been auto-upgraded from **2.1.3 to 2.2.6** at `2026-11-09T03:46:46Z` (`updated OpenCode from=2.1.3 to=2.2.6 method=curl`), the service was replaced at `03:47:12Z` (`reason=version-mismatch previousVersion=2.1.3`), and `opencode-offpeak` disappeared. `opencode --version` and the service both report **2.2.6**. The live spec was `git+https://github.com/lutzkind/opencode-offpeak.git#v0.2.0`, resolved to `0e4b49a7a39ed4483e95407912734ce553430f87`.

**Exact failure (live `/api/plugin`).** `opencode-offpeak` had `features: {server: true, tui: true}` but `state.status: "failed"` with:

```text
Error: opencode-offpeak requires OpenCode >=2.0.26 <2.2.0; this server host runs 2.2.6. Run `opencode upgrade` and restart OpenCode before using this plugin.
    at assertSupportedOpenCode (.../src/compat.ts:43:13)
    at .../src/server.ts:23:5
```

The TUI entrypoint was never registered either. This was a complete loss of peak-price blocking: OpenCode Go / direct DeepSeek requests would dispatch at peak rates unguarded. The server log showed the same failure at `03:47:16Z` after a reload and again at `03:47:18Z`.

**Root cause (verified, not inferred).** `src/compat.ts` declared `SUPPORTED_OPENCODE_RANGE = ">=2.0.26 <2.2.0"` and `isSupportedOpenCodeVersion` returned false for every 2.2.x value. `assertSupportedOpenCode(...)` is the first statement of `setup()` in both `src/server.ts` and `src/tui.ts`, so the plugin threw before registering hooks, commands, or guards. The failure was the guard, not a removed plugin API:

- The host's published `@opencode/plugin@2.2.6` declarations still define `App.version: string`; a runtime probe on both 2.0.26 and 2.2.6 logged `{"version":"2.2.6","type":"string"}` / `{"version":"2.0.26","type":"string"}`.
- The plugin uses only `Plugin.define`, `model.request`, `http.request`, the experimental WebSocket hooks, `retry`, session events, storage, RPC, and the TUI keymap/toast/data/model/router/tabs/client surfaces. All remain present. It defines no custom renderables, ScrollBox wrappers, or custom `RenderContext`, so the OpenTUI 0.7/0.8 changes do not apply.
- OpenCode 2.2.3's `integration.use` → `plugin.use` managed-policy split was checked separately. This host has no `/etc/opencode`, no `OPENCODE_MANAGED_POLICY`, and no `policies` block in `opencode debug config`; no `plugin.use: deny` masked the version failure. That split is an operator-policy finding, not a version-range defect.

**Change.** `SUPPORTED_OPENCODE_RANGE` is now `>=2.0.26 <2.3.0`; `isSupportedOpenCodeVersion` accepts minor `0` (patch ≥ 26), `1`, and `2`, and still rejects 2.3.0 and 3.x. The minimum stays **2.0.26**. `package.json` `engines.opencode` is exactly the constant. `@opencode/plugin` stays pinned at **2.0.26** as the minimum-host identity helper (the package imports only `Plugin.define`); the source also typechecks against a scratch `@opencode/plugin@2.2.6` install. The compatibility error no longer says `Run \`opencode upgrade\`` — that was actively wrong for a too-new host. It now says to use a release inside the range or update `opencode-offpeak` before using a newer host.

**Test changes.** `test/compat.test.mjs` now accepts 2.2.0 through 2.2.6 (plus 2.1.4), rejects 2.3.0/2.3.1 as the new ceiling, keeps the manifest/engines equality assertion, and adds an explicit test that the error never recommends `opencode upgrade`. `test/installed-package.test.mjs` and the two entrypoint error regexes were updated. The suite is **135 tests** (134 prior + the no-upgrade-advice guard). The test script now uses `node --test --test-force-exit` because the Ubuntu CI job reproducibly stalled after the engine test file in a lingering test-runner child; the tests themselves still complete normally, and 135/135 passes under Node 22 and Node 24 locally.

**Dual matrix (deterministic).**

| Target | Result |
|---|---|
| Host OpenCode **2.2.6** | `npm run lint`, `npm run typecheck`, `npm test` — **135/135**, including the packed-plugin real-TUI load and `/offpeak status` |
| Minimum OpenCode **2.0.26** (isolated binary from the official 2.0.26 tarball) | same suite — **135/135**, including the packed-plugin real-TUI load and `/offpeak status` |
| Scratch `@opencode/plugin@2.2.6` typecheck | passed (source compiles against the newest declarations) |
| Runtime `context.app.version` probe | string on both 2.0.26 and 2.2.6 |

**Zero-paid-traffic behavioural proof (published release artifact).** A pre-titled `opencode run --standalone` session used the released `opencode-offpeak-0.2.1.tgz`, a catalog-free local fixture provider (`offpeak-fixture`, `http://127.0.0.1`), and a simulated PEAK window ending at `2026-11-09T10:02:00Z`. Result: **0 provider requests before the boundary**; exactly **1** primary request at `10:02:00.067Z`; reply `fixture-reply-ok`; exit 0; same session `ses_e403f1d69ffekjHTkR9ejD5k2J` titled `Fixture titled session`. No real provider, key, or paid endpoint was contacted. An earlier pretag run with the same shape produced the same result (0 before boundary, 1 at boundary) and is retained under `/tmp/opencode/offpeak-260-api/evidence/`.

**Negative proof (release artifact).** The packaged `dist/compat.js` rejects `2.0.25` and `2.3.0` with the new message and accepts `2.0.26`/`2.2.6`; the message contains no `opencode upgrade` advice.

**Release and live install.** PR **#18** (`fix/opencode-2.2-compat-v021`) passed CI run **42577242835** on `ubuntu-latest` and `macos-latest`; merge commit `713c1de`; release-notes commit `6800991`; annotated tag **v0.2.1** object `c926b9743f0a2a2116c651ed9eda1ee6e240e8cc`, tag commit `6800991550f092d85f6366b8832faef9a82a6b09`. The release asset is `opencode-offpeak-0.2.1.tgz`, SHA-256 **`f014a9dc05f010e7d037e05ea1323707cab3835430f182f06b8c4dcbc8e2aeab`**, reproduced byte-for-byte twice from a clean `v0.2.1` tag archive + `npm ci` + `npm run compile` + `npm pack`; the GitHub asset digest matches. Live install: `/root/.config/opencode/opencode.json` pins exactly `#v0.2.1` (the `#v0.2.0` entry was removed with `opencode plugin remove`); `opencode reload` applied; `/api/plugin` reports target `#v0.2.1`, version `6800991550f092d85f6366b8832faef9a82a6b09`, `state.status: "active"`, server and TUI active. Live TUI `/offpeak status`: `Plugin: ENABLED`, `Mode: auto`, `Policy: deepseek-opencode-go`, `Pricing: OFF_PEAK`, `Requests: ALLOWED`, next transition `Nov 10, 2026, 8:00 AM GMT+7`; live `pricing` RPC returned `OFF_PEAK`/allowed for `opencode-go/deepseek-v4.1-flash` and `UNTRACKED`/allowed for Zen. Production `offpeak.json` and provider configuration were not edited.

**PR #17.** Closed with a comment crediting @jasontally. Its direction was correct, but its CI never executed, it predated 2.2.6, it left `test/installed-package.test.mjs` and the engine test-runner stall unresolved, and it did not ship a release or live install. The canonical fix reproduces the validation independently; credit is in the commit and CHANGELOG.

**Architecture drift finding.** This is the second narrow-ceiling failure: v0.1.6 shipped `>=2.0.26 <2.1.0`, and v0.2.0 shipped `<2.2.0`, each overtaken within days. The deliberate decision in `DECISIONS.md` is to keep an explicit verified ceiling and widen it per tested release, re-verifying the minimum; removing the ceiling or turning the guard into a warning would be an architecture change and was not done. No `ARCHITECTURE CHANGE PROPOSED` item was required for this release.

**Remaining limitations.** The ceiling still requires maintenance when a new minor line ships. A managed `plugin.use: deny` can still prevent loading independently of the version range. The 2.2.3 OpenTUI changes would matter to a plugin with custom renderables; this plugin has none. A TUI process started before the reload keeps its old TUI entrypoint until relaunched; the server-side plugin is v0.2.1. Peak-priced dispatches in an explicitly overridden session remain real peak-rate inference by design.

## 2026-10-23 v0.2.0 — OpenCode 2.1 compatibility and canonical pricing RPC (backfilled)

This entry was missing from the handoff even though v0.2.0 introduced the `<2.2.0` ceiling that broke the 2.2.6 host. It is recorded here from the repository, GitHub, and live evidence.

**Release.** PR **#16** (`feat/opencode-2.1-and-pricing-rpc`) merged at `2026-10-23T04:25:53Z` as **`0e4b49a7a39ed4483e95407912734ce553430f87`**; CI run **39900181740** passed on `ubuntu-latest` and `macos-latest`. Annotated tag **v0.2.0** object `76e06c0df3200ee26154d7b84cbf137520dcbfad`, tag commit `0e4b49a`. GitHub release published `2026-10-23T04:26:03Z`; **no tarball asset was attached** (the publish workflow job was skipped because npm trusted publishing is not enabled). The live install pinned `#v0.2.0`, resolved to `0e4b49a`.

**Content.** Extended the tested range from `<2.1.0` to **`>=2.0.26 <2.2.0`**, validated on the then-current production **2.1.3**; added the read-only canonical `pricing` RPC for `opencode-free-first` `free-only`/`peak-only`; 134 deterministic tests including the real 2.1.3 TUI load and `/offpeak status`. The release changed no pricing policy, provider configuration, queue schema, or guard semantics.

**Defect introduced.** The `<2.2.0` upper bound was again too narrow. The release's real-TUI validation covered 2.1.3 only; it did not test any 2.2.x host. OpenCode 2.2.0 shipped four days later (2026-10-27), and the host auto-upgraded to 2.2.6 on 2026-11-09, at which point both entrypoints refused to load. The missing handoff entry is itself part of the continuity defect this pass repairs.

## 2026-10-16 session-scoped off-peak protection (`/offpeak session on|off`, v0.1.10)

**Feature.** One interactive session can deliberately run through a peak window while every other session stays protected. `/offpeak session off` disables off-peak protection for the current session only; `/offpeak session on` restores the default (ON for every session). There is no timer, no expiry, no duration syntax, and no session ID typing. Status responses are exactly "Session off-peak protection disabled. This session may use verified peak-priced inference." / "Session off-peak protection enabled. Peak-priced requests will wait for off-peak."

**Exact pricing semantics.** The override authorizes only requests that evaluate `PEAK` under a verified policy, and only for that one interactive session: primary, compaction, title, and generate alike (the user authorized the session, not a request kind). It is checked after every fail-closed guard, so `UNKNOWN` models and invalid configuration still block, and `OFF_PEAK`/`FLAT`/`UNTRACKED` behavior is unchanged. It never applies to a queue-owned session — a background task running in the same OpenCode session keeps its own semantics, and `/offpeak run-now <task-id>` remains the task-scoped authorization.

**Storage.** A tiny plugin-storage document `opencode-offpeak/session-overrides-v1` holds only explicit `protection: "off"` entries keyed by session ID with an update timestamp; absence means ON. It survives TUI restarts, plugin reloads, and full server restarts (verified). OpenCode's supported `session.deleted` event removes an entry; stale entries are also reaped by bounded lazy cleanup on start-up, session commands, and status reads. Cleanup only trusts a confident not-found signal (`SessionNotFoundError` or an explicit "Session not found" error — the server driver now throws one instead of leaking a `TypeError`); a transient error keeps the entry. No timer, no periodic sweep, no second config or database.

**Current-session identification.** The TUI entrypoint resolves the current interactive session from OpenCode's supported command context: `ui.router.current()` (the focused route) first, then the active entry of `ui.tabs.list()`. On the home screen, where no session is focused, the command refuses with "No current OpenCode session is focused." rather than guessing; normal in-session use never touches an ID, a private UI internal, or a shared runtime.

**Precedence (explicit, documented).** `/offpeak session off` is an explicit, session-scoped authorization for verified peak inference, newer and more specific than the global automation state. It applies in `auto`, `queue`, and `guard` modes and even while the plugin is globally OFF — for that one session only. `/offpeak off` itself is unchanged and remains passive: it pauses queue starts and auto-resume, starts nothing, releases nothing, blocks every session that was not explicitly switched off, and blocks every task. This resolves the one semantic collision (global OFF) deliberately and is documented in README/ARCHITECTURE/DECISIONS; `/offpeak off` was not silently redefined.

**Hold and recovery wake behavior.** The hold loop re-reads the override after every signal wake-up, and `setSessionProtection` notifies the existing engine signal and pump, so an already-parked request commits in place: no `continue` prompt, no re-sent message, no duplicate provider call, no polling, same session. Persisted recovery entries for that session (deferred primary, retry-failure, pending title, pending compaction) are released on the same pass, preserving the v0.1.9 order — compaction first, then primary continuation, then title check — and at-most-once delivery (verified across the boundary in tests). Other sessions' entries and other classes are never clobbered. Switching protection back on changes nothing for a request already dispatched; the next request that crosses the guard waits normally again.

**Cancel/refusal interaction (v0.1.7/v0.1.8 preserved).** A refused hold is handled before the override check and is never resurrected by `/offpeak session off`; the armed refusal is still consumed once at the transport boundary and still suppresses offpeak's own retry recovery. A committed dispatch is never recalled, and a late `cancelHold` still reports `committed`. `noteRetryFailure` returns "pass" for an overridden session (a retryable provider failure is not a pricing hold there) instead of registering a duplicate recovery.

**Compaction interaction (v0.1.9 preserved).** With protection ON, the pending-compaction/compact-first behavior is untouched (tested). With protection OFF, a manual `/compact` during PEAK runs immediately and leaves no `pending-compaction` marker; the next prompt works normally. After protection is restored, a later compaction during PEAK waits and completes at the boundary in compact-first order ahead of the prompt behind it (all four behaviors re-verified with the real TUI).

**Multi-session isolation.** Overrides are strictly per session ID. Real-TUI proof: while session A ran at peak under the override, session B (default ON) stayed held for the whole window and ran exactly once at the boundary; A's own protection was then restored and its next request waited again. `/offpeak status` reports the queried session's protection, and at PEAK with protection off renders `Pricing: PEAK` / `Session protection: OFF` / `Requests: ALLOWED (session override)` — never an off-peak pricing report.

**Baseline verified before any change (not assumed).** OpenCode CLI + background service `2.0.30`; live plugin spec `…git#v0.1.9` at commit `b7c4bd1d…` (server+tui active); `package.json` `0.1.9`; `main` `fe41cb4` = `origin/main`; latest release v0.1.9; `npm run lint`, `npm run typecheck`, `npm test` **115/115**; PR #14 CI passed; no open PRs/issues; the audit's stale-current-state wording in README (install `#v0.1.6`, validation "through 2.0.27") and in the HANDOFF lower current-state sections was confirmed before being fixed; the only remote branch besides `main` was the merged `fix/hold-cancel-without-interrupt`.

**Automated tests.** `npm run lint`, `npm run typecheck`, `npm test` — **134/134** (all 115 v0.1.9 tests unchanged + 19 new deterministic cases in `test/session-override.test.mjs` plus entrypoint coverage): default ON; session off/on; current-session identity through the entrypoints; persistence across plugin reload and server restart (same storage); PEAK+ON waits; PEAK+OFF allows; a held primary wakes immediately with exactly one provider call; session on makes the next request wait; OFF_PEAK/FLAT/UNTRACKED unchanged; UNKNOWN and invalid config fail closed under the override; title/compaction/generate coverage; deferred, retry-failure, pending-title, and pending-compaction recovery delivery; recovery ordering and non-clobbering; user-cancel/refusal interaction; committed-race behavior; queue-task non-inheritance; run-now unchanged; queue/guard mode behavior; global-ON unchanged and global-OFF precedence; `session.deleted` cleanup and lazy pruning (existing sessions kept, transient errors kept); notification behavior (exactly one hold + one `override` release; auxiliary holds silent); and the compact-first regression both ways. `npm pack --dry-run` validated.

**Real OpenCode 2.0.30 fixture validation (real TUI + local fixture provider; zero paid traffic).** Harness: `/tmp/opencode/offpeak-ux/harness/session_driver.py` (retained scratch tooling, built on the existing `ux_driver.py`/`fixture-server.mjs`). Evidence: `…/runs/session-override-3`, `session-override-reload-2`, `session-override-restart-1`, `session-override-compact-2` (summaries and logs copied into the shared handoff).

| Scenario | Result |
|---|---|
| `session-override` (real TUI, two sessions) | A's request held in PEAK, `/offpeak session off` released it immediately (override toast) with exactly one primary provider request **before** the boundary; B (default ON) held through the same window and ran exactly once at the boundary; `/offpeak session on` restored waiting for A's next request, which ran exactly once at the boundary; 3 holds / 3 resumes (`override`, `release`, `release`); two sessions, A: 2 user messages, B: 1; recovery and overrides clean |
| `session-override-reload` | P0 held → session off → immediate release; `opencode reload --server`; P1 ran immediately after the reload (override persisted, exactly 1 hold across the whole run) |
| `session-override-restart` | P0 held → session off → immediate release; full server restart with A OFF; storage readback shows the override; wake status reports `sessionProtection: OFF`; `opencode run --session` P1 ran immediately during PEAK |
| `session-override-compact` | Under the override, `/compact` ran immediately during PEAK (summary call; no `pending-compaction` marker in storage) and the next prompt ran immediately; after `/offpeak session on`, a new `/compact` did **not** run early, completed at the boundary, and the prompt behind it ran once in compact-first order |

Flake fixed during validation: the repeating toasts make pane-text occurrence counts unreliable for the second hold; the driver now treats the SSE timeline as authoritative for hold/resume counts, and held-request checks exclude flat title and summary calls.

**Documentation reconciliation (Phase 18).** README install tag and compatibility text now point at v0.1.10 / validated 2.0.26, 2.0.27, 2.0.30; a full `/offpeak session on|off` section documents scope, default, persistence, session identification, semantics, wake behavior, cancel interaction, queue separation, precedence, status output, and compaction; CHANGELOG 0.1.10; RELEASING current release; `docs/configuration.md` and `docs/troubleshooting.md` updated; ARCHITECTURE gains a session-protection section; DECISIONS records the per-session authorization and both collision decisions; the HANDOFF lower current-state sections (Repository and compatibility, Architecture, Implemented behavior, User action required) were corrected. Historical release sections were left intact.

**Release and live state.** v0.1.10 — PR #15, CI run `38926491431` passed on `ubuntu-latest` and `macos-latest`; merge/tag commit `b2ce8f0cbcfc6dcc7118a585d52c0176e521e13f` (annotated tag object `4943a1883c921561e0e068260df8434a591bb237`); release asset `opencode-offpeak-0.1.10.tgz` SHA-256 `024c1ee5bcfae972178f7ed92b99818b96e6222a9464b4ceba5ef9ade4f2ad51`, reproduced byte-for-byte twice from a clean tag archive + `npm ci` + `npm run compile` + `npm pack` (GitHub asset digest matches); a clean consumer installed the tarball and loaded both entrypoints (0.1.10). Live install: `/root/.config/opencode/opencode.json` pins exactly `#v0.1.10` (the `#v0.1.9` entry removed with `opencode plugin remove`); `opencode reload` applied; `/api/plugin` reports `b2ce8f0cbcfc6dcc7118a585d52c0176e521e13f` with server+TUI active. Live `/offpeak status` is ON/`auto` with queue, waiting, interactive, holds, refusals, recovery, titleRecovery, compactionRecovery and failed all 0; the storage documents `queue-v1`/`recovery-v1` are empty and `session-overrides-v1` is empty. Live session-protection RPC check (traffic-free, on a smoke session): status `sessionProtection: ON` → `session-off` wrote the override to storage and status reported `OFF` → `session-on` removed it; both test sessions were deleted through the supported session API afterwards. Live OFF_PEAK smoke replied exactly `offpeak v0.1.10 live ok` through the installed release (its session was titled and then deleted). Production policies and provider configuration were not edited.

**Branch housekeeping.** `fix/hold-cancel-without-interrupt` was proven merged before deletion (ancestor of `origin/main`, PRs #12/#13 both MERGED, no unique commits) and removed from `origin` and locally. The merged `session-protection` branch was removed after the merge. Remote branches are now `main` only; the local-only `peak-defer` branch (v0.1.4-era, superseded, not on origin) remains intentionally in place per the v0.1.6 housekeeping note.

**Remaining intentional limitations (v0.1.10).** While a session's protection is off, its peak-priced dispatches are real peak-rate inference and are billed accordingly (that is the point of the explicit authorization). `/offpeak session on|off` needs a focused session; it refuses on the home screen. The override is per plugin location like the queue (two plugin instances for one location are not coordinated — the existing shared-queue class). A model that matches neither a peak nor a flat list under a configured provider still fails closed at all hours until a verified policy update ships. Notifications are TUI-only by design; a TUI process started before the reload keeps its old TUI entrypoint until relaunched (the server-side plugin is v0.1.10).

**Build-animation conclusion retained.** OpenCode 2.0.30 exposes no supported parked/waiting execution state, so a held request necessarily reports `running` in the TUI until its execution settles. This pass did not change that lifecycle and added no workaround; the v0.1.6 investigation and its conclusion stand (see the held-request UI investigation section), and the hold/release/override toasts plus `/offpeak status` remain the authoritative waiting signals.

## 2026-10-16 pending-compaction recovery (v0.1.9)

**Reported workflow.** Compact an existing session first, then send the next prompt. During OFF_PEAK that is uneventful; during PEAK the compaction was held like any other request, but after a plugin reload, a full server restart, or the 60-minute inactivity sweep the compaction ended as a terminal **failed** compaction (the red terminal state) and the prompt queued behind it was stranded: at OFF_PEAK nothing resumed and the compaction never ran.

**Live evidence on this host (reconstructed, not assumed).** Two real manual compactions created at 03:36:45Z and 03:40:44Z inside the 01:00–04:00Z peak window were held correctly (zero provider traffic) and failed with `PricingBlockedError: Offpeak plugin is shutting down; request blocked.` at exactly 03:49:38Z, when the 2.0.27→2.0.30 upgrade replaced the background service. Both sessions (`ses_ebfcd1ef4ffewnnZSpAD2OSx2c`, `ses_ebfe2b131ffeHv3UWb8nK8J7YT`) had **no** recovery entry — the compaction hold was memory-only — so OpenCode's own recovery could not resume them: the sessions sat idle after the restart and were only continued manually at 04:02Z. The primary holds that failed in the same shutdown were continued at the 04:00Z boundary by their persisted deferrals, which is exactly the difference the fix closes.

**Root cause (source-traced).** A held compaction goes through `SessionModelRequest.prepare` with `kind: "compaction"` (`packages/core/src/session/model-request.ts`; manual and automatic compaction share that kind). Until v0.1.8 the engine persisted recovery only for `primary` (`deferred`), `retry-failure`, and `title` (`pending-title`) holds; a compaction hold existed only in the plugin instance's memory, so any disposal failed it closed with nothing to recover. Two ordering facts shaped the fix: OpenCode's runner keeps a pending compaction ahead of queued prompts (`packages/core/src/session/inbox.ts` reorders earlier steers behind a pending compaction "so their text stays verbatim after the checkpoint"), and `session.compact` is the supported semantic trigger for OpenCode's own compaction.

**Fix (v0.1.9).**

- A held compaction (any settled-recovery session) persists a **`pending-compaction`** marker (same minimal shape as the other classes; no raw provider replay). As soon as the recovered session is settled and idle, the plugin admits OpenCode's own compaction again; the re-triggered request holds at the pre-model guard through the peak window, so recovery still sends zero peak-priced traffic. Delivery does not wait for the boundary: admitting it early is what restores compact-first order after a restart (the marker may be admitted while the session is idle even in peak), and unlike a primary continuation the marker is **not** dropped merely because another turn succeeded — the user asked for a compaction that never ran.
- **Native ordering is preserved.** When a compaction is recovered alongside a primary continuation for the same session, both are admitted in the same pass — compaction first, continuation behind it — so the continuation is not considered stale by the compaction's success. The earlier-started prompt that was waiting in the inbox follows the recovered compaction by OpenCode's own priority.
- **Recovery classes are independently owned.** `model.request` holds supersede only a marker of their own kind, and the transport guard now clears only its own class (`title` → title; `compaction` → pending-compaction; `primary`/legacy → primary origins; `generate` → none). A compact request can no longer clear a primary deferral or a pending title. The flush order at the allowed window is compaction → primary → title. `/offpeak status` adds `compactionRecoveryWaiting` (and the TUI renders `Compaction recovery: N session(s) waiting for off-peak`).
- **Duplicate-race guard.** `session.outcome` only changes at settlement, so a running turn still reports its previous outcome; the engine now tracks live holds (per session) and the execution state from OpenCode's own `session.execution.started` / terminal events, and recovery delivery skips any entry whose session is owned by a live hold or a running execution (ending either wakes the engine through the existing pump). This closes the race — reproducible in isolation, and visible in the v0.1.8 comparison run — where a boundary release and a recovery admission both fired for one request, producing a duplicate continuation.
- **Cancel semantics unchanged and preserved.** A user cancel (Escape) clears the marker and nothing continues; the v0.1.7/v0.1.8 `cancelHold` path removes the marker through the same `deferralOrigin` it already removes deferrals with. Inactivity/supersede keep the marker; OFF keeps it without delivery; queue-owned holds keep their task semantics.

**Tests.** `npm run lint`, `npm run typecheck`, `npm test` — **115/115** (99 v0.1.6 + 7 hold-cancellation + new pending-compaction coverage). New deterministic coverage includes: the compaction hold persists and removes its marker; a lost hold re-admits OpenCode's compaction once at recovery; reload; the exact compact-first → prompt fixture semantics (including a fake compaction that completes before the continuation is evaluated); running-hold and running-execution guards (no duplicate, no drop-on-success); inactivity/supersede keep the marker while user cancel clears it; three-class coexistence and per-class guard clearing (compaction never clears a primary deferral; generate clears nothing); at-most-once delivery across repeated flushes.

**Real OpenCode 2.0.30 fixture validation (local fixture provider; zero paid traffic).**

| Scenario | Result |
|---|---|
| `compact-first` (real TUI, `/compact` then prompt during PEAK) | compaction held with zero peak-priced traffic; boundary ran the compaction (one summary call) and then the prompt (one primary); same session; recovery clean |
| `compact-reload` (plugin reload while held) | same outcome: one compaction + one prompt at the boundary; clean recovery |
| `compact-restart` (full server restart while held, prompt re-sent via `opencode run --session` after the location woke) | the lost compaction failed closed on the old process; the new instance re-admitted OpenCode's compaction as soon as the location woke; at the boundary the compaction ran exactly once (one summary call), then the prompt ran exactly once (one primary); same session; recovery clean |
| `compact-restart` against v0.1.8 (control, identical harness) | compaction never ran (0 summary calls, no completed compaction row) and the queued prompt produced a duplicate: two user messages (the prompt plus a plugin continuation), two primary calls, plus one failed compaction row |
| `go-peak` animation regression (real TUI) | hold/resume toasts, zero peak-priced traffic, boundary release, exactly one hold and one release notification, single session |

Evidence-integrity note: the fixture harness now uses a local-only provider id (`offpeak-fixture`) because models.dev today began serving a real `opencode-go` provider entry, which shadowed the fixture endpoint in fresh isolated runs; the fix is confined to the harness and prevents any fixture run from resolving a real provider (no fixture run ever reached a paid endpoint: the requests were rejected without credentials).

**Release and live state.** v0.1.9 — merge `b7c4bd1dfb5c4aab012d607cceb24b472e3fbe43` (PR #14; CI run `38889845824` passed on `ubuntu-latest` and `macos-latest`), tag object `eb78b72b6ddd8fbc502ba28a6756e5201dacb68c`, tarball `opencode-offpeak-0.1.9.tgz` SHA-256 `d6abcb1a4f8e2bf2e633f68defdb3444e2a665d984486bb968c1d46826a04059` — was installed live on the shared service (`/api/plugin` version `b7c4bd1d…`, server+tui active, `opencode reload` applied). `/offpeak status` is ON/`auto` with queue, waiting, interactive, recovery, titleRecovery, compactionRecovery and failed all 0; the live OFF_PEAK smoke replied `offpeak v0.1.9 live ok` and its session was removed afterwards. The production policies and provider configuration are unchanged from v0.1.8 (the stored policy file was never edited). The work was developed on branch `pending-compaction` rebased onto v0.1.8 (v0.1.7/v0.1.8 shipped concurrently by the hold-cancellation pass; both feature sets are present in v0.1.9, and both suites pass together: 115/115).

**Remaining limitation.** A compaction that finished its failed attempt on a disposed instance still records that one failed attempt (fail-closed by design); the recovery then completes the compaction semantically at the next opportunity. A plugin/server shutdown cannot avoid that terminal record, because OpenCode offers no "parked" execution state (see the held-request UI investigation above).

## 2026-10-16 hold cancellation (`cancelHold`, v0.1.7)

**What changed.** A held request can now be cancelled generically and without ending the session. New RPC method on the existing channel: `opencode-offpeak.cancelHold { sessionID, reason? } -> { cancelled, state, model? }`. The held-request state (`holding` / `committed` / `refused`) is a single synchronous transition, so a cancellation and an allowed-window release can never both win. A cancelled hold returns from the loop and arms a one-shot refusal; the transport-boundary hooks registered *before* the pricing guards consume it and replace the request with a credential-free placeholder aimed at a closed loopback endpoint (`127.0.0.1:1`, marker header `x-opencode-offpeak-refused`). OpenCode classifies that as a retryable transport failure, so its own retry machinery continues the same execution on the route the caller selects — no `session.interrupt`, no synthetic continuation, no lost turn. A refused placeholder is skipped by the pricing guard, expires after 60s, and is dropped when a fresh hold starts. `noteRetryFailure` ignores a refusal this plugin produced, so the v0.1.3 retry recovery cannot duplicate the caller's resumed work. `/offpeak status` adds `interactiveHolds`, `armedRefusals`, `cancelledHolds`, `refusedRequests`.

**Why it is needed.** The consuming plugin (`opencode-free-first`) reclaims a peak-held paid request when the free route becomes usable again. Cancelling the hold previously required `session.interrupt`, and OpenCode 2.0.30's headless runner treats any interruption as terminal, so `opencode run` exited before the resumed work finished. OpenCode's plugin API offers no other mechanism: session hooks have no typed failure channel (a hook that throws fails the execution), so a transport-level refusal is the only supported way to hand the retry decision back to OpenCode.

**Scope.** Generic infrastructure: this plugin learns nothing about the caller or the reason, a queue-owned hold is never cancellable this way (`state: "task"`), and the capability is inert when unused. No new process, scheduler, database, queue, or credential path; no session, transcript, or model-context mutation; the paid-dispatch guarantee is unchanged (a refused request cannot be sent).

**Validation.** `npm run lint`, `npm run typecheck`, `npm test` — **106/106** (99 existing + 7 new in `test/hold-cancel.test.mjs`: cancellation arms the refusal, the refusal is one-shot and never leaks onto another request/model/kind, expiry and supersession by a fresh hold, the committed-race report, a session with no hold, queue-owned holds untouched, and retry-recovery suppression). The consuming plugin's coexistence suite exercises the same flow with the real CLI, including a headless `opencode run` that stays attached and prints the resumed result while the paid provider receives zero requests.

**Coexistence note.** This work was developed in a git worktree (`/root/agent-tmp/opencode/offpeak-hold-cancel`) because another agent was concurrently editing the canonical checkout's `src/store.ts`/`src/engine.ts` for the pending-compaction recovery. Nothing of that in-flight work was touched; the canonical checkout was restored to exactly the concurrent agent's state before this branch was cut.

## 2026-10-16 held-request UI investigation (no code change; v0.1.6 unchanged)

**Reported symptom:** during a peak window, an interactive prompt is correctly held (toast shown, zero provider traffic), but OpenCode's normal "building/working" animation keeps running; later it stops by itself; the persisted hold remains healthy; at off-peak the same session continues.

**Baseline verified live (2026-10-16):** OpenCode CLI and background service **2.0.30** — the host was upgraded from 2.0.27 at 03:49:24Z (`updated OpenCode from=2.0.27 to=2.0.30 method=curl`, service replaced with `reason=version-mismatch previousVersion=2.0.27`; the old 2.0.27 service process still runs and was not touched). Plugin spec `git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.6`, live commit `1fe61d2f5979f6f4df32208df7ed3f1cea8c9ae6` active (server+tui). `/offpeak status`: ON / `auto`, queue/recovery/titleRecovery/interactive all 0; Go DeepSeek PEAK policy and Zen flat-priced pass-through correct. Repository `d287f5b` clean; v0.1.6 the latest release; no open PRs/issues; lint, typecheck, **99/99 tests**, and `npm pack --dry-run` all pass.

**Exact cause (source-traced against upstream `anomalyco/opencode` v2.0.27 and v2.0.30 — every relevant file byte-identical between the tags):** OpenCode's TUI shows the animated spinner + `esc interrupt` in the prompt footer exactly while `data.session.status(sessionID) === "running"` (`packages/tui/src/component/prompt/index.tsx`); that status is set only by `session.execution.started` and cleared only by `session.execution.succeeded|failed|interrupted` (`packages/client/src/solid/data.ts`). The plugin's hold runs inside `SessionModelRequest.prepare` (`packages/core/src/session/model-request.ts`), i.e. **after** the drain started, and no settlement event can exist while the hook promise waits — so the animation is OpenCode truthfully reporting an active execution with zero provider traffic. `DataSessionStatus` is exactly `"idle" | "running"`; no waiting/parked session state exists in the client, plugin API, protocol, or TUI.

**Why it eventually stops:** (a) normally the boundary release continues the **same execution** — the animation does not stop, it flows into the real request; (b) OpenCode's 60-minute location-activity sweep interrupts the execution with `reason=inactivity` (`packages/core/src/location-activity.ts`, TTL 60 min, sweep 1 min) — the "stops after some time by itself" path — and the plugin keeps the deferral, delivering the continuation at the next allowed window; (c) a service shutdown/reload ends the execution (live incident below); (d) a user cancel (double Escape) ends it and clears the deferral. All four paths were reproduced with the real TUI against a local fixture provider (zero paid traffic) on 2.0.30 and cross-checked on the real 2.0.27 binary; details and raw evidence in the shared handoff.

**Live incident reconstruction:** session `ses_ebd3c5c20ffeLytWmmLXcXMO0i` ("Greeting", prompt `say hi` at 03:31:20Z inside the 01:00–04:00Z peak window) was held; the 2.0.27→2.0.30 upgrade replaced the service at 03:49:38Z and 4 held sessions failed closed (`PricingBlockedError: Offpeak plugin is shutting down; request blocked.`); the persisted deferrals continued the same sessions at the 04:00:00Z boundary. The observed "animation stops by itself" was the service replacement, followed by the correct same-session continuation.

**Decision — no code change (v0.1.6 remains canonical).** Every supported mechanism was inspected in source before rejection: `session.interrupt` is the only API that ends the `running` state but it terminates the turn with a `reason=user` interrupt (indistinguishable from a user cancel; would clear the deferral) and requires the synthetic `Continue the task…` prompt — a cancel/restart, not a parking state; holding the `prompt` admission hook would keep the session idle but the prompt is not durable before `admission.admit` and its prepare region is interruption-sensitive (`Effect.uninterruptibleMask(restore)`), regressing durable deferral and reload/restart recovery; a TUI `replace` slot takeover of `prompt.footer.status` is public API but suppresses the boundary's default content *and every claim inside it* for **every mounted footer** while registered, including unrelated sessions' location/`esc`/move state and the built-in `/btw` indicator, with no way to re-render the suppressed originals — a broad UI takeover, not a state transition. No fragile workaround was implemented; the hold toast (15 s, by design) and `/offpeak status` (`Interactive: N request(s) waiting for off-peak`) remain the authoritative waiting indicators.

**Documentation updated:** the "Interactive message waits at peak" section of `docs/troubleshooting.md` now states the platform limitation, the transient-toast/persistent-status guidance, and the exact stop paths. No source, test, configuration, or release change; v0.1.6 tag and artifacts untouched.

**Remaining limitation (platform, not plugin):** OpenCode 2.0.26–2.0.30 has no supported waiting session/execution state, so a held request necessarily looks "running" in the TUI until its execution settles. Revisit if OpenCode adds a parked/waiting execution state or a per-instance footer override.

## Release status

`opencode-offpeak` v0.2.1 is the canonical release:

```sh
opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.2.1
```

- Release: `https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.2.1`
- Tag commit: `6800991550f092d85f6366b8832faef9a82a6b09` (annotated tag object `c926b9743f0a2a2116c651ed9eda1ee6e240e8cc`; merge of PR #18 `713c1de` plus release-notes commit `6800991`)
- Implementation commits: `c24ba7b` (`fix: support OpenCode 2.2 through 2.2.6`), `69c6d3a` (`test: force the Node test runner to exit after completion`), `713c1de` (PR #18 merge), `6800991` (v0.2.1 release notes)
- Attached `opencode-offpeak-0.2.1.tgz` SHA-256: `f014a9dc05f010e7d037e05ea1323707cab3835430f182f06b8c4dcbc8e2aeab` (reproduced byte-for-byte twice from a clean `v0.2.1` tag archive + `npm ci` + `npm run compile` + `npm pack`; the downloaded GitHub asset digest matches)
- CI: PR #18 `verify` passed on `ubuntu-latest` and `macos-latest` (run `42577242835`). Two earlier runs of the same workflow (`42573358480`) were cancelled after the Ubuntu test-runner child stalled; the `--test-force-exit` fix made the suite exit deterministically.
- Live install: `/root/.config/opencode/opencode.json` pins exactly `#v0.2.1` (the `#v0.2.0` entry was removed with `opencode plugin remove`); `/api/plugin` reports target `#v0.2.1`, version `6800991550f092d85f6366b8832faef9a82a6b09`, `state.status: "active"`, server+TUI active; `opencode reload` applied. Live TUI `/offpeak status`: `Plugin: ENABLED`, `Mode: auto`, `Policy: deepseek-opencode-go`, `Pricing: OFF_PEAK`, `Requests: ALLOWED`, next transition `Nov 10, 2026, 8:00 AM GMT+7`. Live `pricing` RPC: `opencode-go/deepseek-v4.1-flash` = `OFF_PEAK`/allowed; Zen = `UNTRACKED`/allowed. Production `offpeak.json` and provider configuration were not edited.
- The `v0.1.0` through `v0.2.0` tags were not mutated and remain installable. v0.2.0 has no attached tarball asset; v0.2.1 does.

## 2026-10-15 v0.1.6 — direct DeepSeek API, verified Zen semantics, held-request feedback

**Scope:** first-class support for the direct DeepSeek API provider, a correct and documented stance for OpenCode Zen, and immediate non-chat feedback when a prompt is intentionally held for off-peak pricing — with every v0.1.5 safety and recovery guarantee preserved.

**Provider identities were verified live against OpenCode 2.0.27 before any implementation** (`GET /api/provider`, `GET /api/model`, `opencode.ai/docs/go`, `opencode.ai/docs/zen`, `api-docs.deepseek.com/quick_start/pricing`):

| Provider ID | Registry name | Live models (2026-10-15) | Pricing semantics |
|---|---|---|---|
| `opencode-go` | OpenCode Go | `deepseek-v4.1-flash`, `deepseek-v4-pro`, `deepseek-v4-flash`, `deepseek-v4-flash-vision-exp` + 27 others | DeepSeek models have Off-Peak/Peak tiers; every other documented model has one all-hours price |
| `deepseek` | DeepSeek (direct API, `https://api.deepseek.com`) | `deepseek-flash` (DeepSeek-V4.1-Flash), `deepseek-v4-pro` (DeepSeek-V4-Pro-0813) | Peak 01:00–04:00 and 06:00–10:00 UTC Mon–Fri excluding Chinese public holidays; off-peak otherwise; legacy aliases `deepseek-v4-flash`/`deepseek-v4-flash-vision-exp` still accepted and billed at the Flash price |
| `opencode` | OpenCode Zen (`https://opencode.ai/inference/v1`) | 10 models in the live registry (`deepseek-v4.1-flash-free`, `big-pickle`, `cat-jam-free`, …) | One flat all-hours price per model — no peak/off-peak tiers anywhere on the pricing page |

**Implementation:**

- **`deepseek-api` built-in policy (provider `deepseek`)** with the explicit four-ID list (no `deepseek-*` wildcard), reusing the shared `DEEPSEEK_PEAK_WINDOWS` constant and the shared `CHINA_PUBLIC_HOLIDAYS` calendar — no duplicated schedule or holiday logic. Active discovery of the id/date is in `src/policy.ts`.
- **Newly shipped built-in policies reach existing installs:** a stored `offpeak.json` that contains only unmodified copies of the shipped policies appends missing built-ins at read time; any customization makes the stored set authoritative. Verified against the unchanged live file: it now reads as `deepseek-opencode-go` + `deepseek-api` (both with holidays).
- **Zen is documented, not simulated.** No policy exists for provider `opencode`, so requests are never delayed and a new Zen model can never be blocked because a DeepSeek policy exists elsewhere. A verified provider fact (`VERIFIED_FLAT_PROVIDERS`, with source and `verifiedAt`) explains it in status output.
- **`FLAT` pricing state** for vendor-documented all-hours models (Go non-DeepSeek models): allowed, no transition, never held. `/offpeak status` now distinguishes `PEAK`, `OFF_PEAK`, `FLAT`, `UNTRACKED` (with the Zen note) and `UNKNOWN` (blocked with an actionable message: "…is not in the verified off-peak pricing policy for this release. Update opencode-offpeak or add a verified custom policy before using this model.").
- **Held-request feedback** (server `src/engine.ts`/`src/server.ts`, events declared in `src/rpc.ts`, rendered in `src/tui.ts`): a primary interactive hold emits exactly one `rpc.opencode-offpeak.hold` (session, next transition, display-zone deadline such as `08:00 Asia/Bangkok`) and, on release or on a delivered recovery continuation, at most one `rpc.opencode-offpeak.resume`. The TUI subscribes with the supported `context.data.on(...)` API and renders `context.ui.toast.show(...)`. Notifications never enter the session, transcript, or model context; headless runs have no subscriber and stdout stays untouched; auxiliary `title`/`compaction`/`generate` holds are silent; queue-owned sessions keep their queue/status semantics; a user cancel produces no resumption; announcements are instance-scoped so reloads and restarts cannot duplicate them.
- **No guarantee was weakened:** the hard no-PEAK-traffic barrier, same-session recovery, at-most-once delivery, fail-closed `UNKNOWN`, OFF/`queue`/`guard`/`run-now` semantics, retry veto, holiday evaluation and pending-title behaviour are all unchanged, and the 99-test suite includes the v0.1.5 regressions.

**Automated tests:** `npm run lint`, `npm run typecheck`, `npm test` — **99 tests pass** (86 in v0.1.5); `npm pack --dry-run` validated. New coverage: direct DeepSeek window boundaries, weekends, holidays, legacy aliases and unknown-model fail-closed text; provider isolation (the Go policy never covers `deepseek` and vice versa); Zen pass-through for current and hypothetical new models plus the verified note; the `FLAT` state and the display-zone formatter; notification semantics (exactly one hold, exactly one release, silence for auxiliary kinds, no resumption after user cancel, continuation notification after an inactivity recovery, no duplicates across reloads, queue-owned silence, off-peak silence); read-time adoption of newly shipped built-in policies and preservation of customized sets.

**Real OpenCode 2.0.27 validation (local fixture provider, zero paid/peak provider traffic):**

| Scenario | Result |
|---|---|
| OpenCode Go shape, real TUI (`tmux` + `opencode --standalone`) | hold toast at +0.9s; **zero primary provider traffic during the simulated peak window**; resume toast at the boundary; reply rendered; one session, one user message, automatic title; exactly one primary + one flat title request; `/offpeak status` during the hold showed `Pricing: PEAK`, `Requests: BLOCKED`, `Interactive: 1 request waiting for off-peak`, correct policy ID |
| Direct DeepSeek, headless with the server event stream captured | exactly one `rpc.opencode-offpeak.hold` and one `rpc.opencode-offpeak.resume` (`kind: release`); both provider requests (title + primary) only at the boundary; clean recovery state; clean stdout; exit 0; automatic title |
| Zen (`opencode/deepseek-v4.1-flash-free`) in the real TUI | no hold toast; reply inside the simulated peak window (+0.9s); status `Pricing: UNTRACKED`, `Requests: ALLOWED (no policy needed: …)`, `Next transition: none` |
| Reload during the hold | exactly one hold and one resume (no duplicates); both requests only at the boundary |
| Full server restart during the hold | exactly one resume with `kind: continuation`; exactly one continuation; no duplicate original prompt; automatic title; clean recovery state |

**Known platform race (pre-existing, not introduced here):** if `opencode reload` tears down the plugin generation while a released automatic-title request is still in flight, OpenCode's own title commit can be dropped and the session stays untitled until the next prompt. Reproduced with the shipped v0.1.5 plugin under the identical harness (1 of 3 runs kept the title, 2 of 3 did not) and with v0.1.6; the pending-title marker watches for the title and is then dropped with a diagnostic, and the plugin deliberately never mutates a session title (see the v0.1.5 section).

**Live installation (OpenCode 2.0.27):** `opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.6` (the `#v0.1.5` entry was removed with `opencode plugin remove`); `/api/plugin` reports `#v0.1.6` at commit `1fe61d2f5979f6f4df32208df7ed3f1cea8c9ae6` active; the server entrypoint loads from cache `git-opencode-offpeak-7585d22738a7/1792073972071`; `opencode reload` applied. `/offpeak status`: ON, `auto`, OFF_PEAK, queue/waiting/interactive/recovery/titleRecovery/failed all 0, and `pricing` for each provider class reports `deepseek-opencode-go` (Go), `deepseek-api` (direct, adopted without editing the file), `FLAT` for `gpt-6-luna`, and `UNTRACKED` + the Zen note for `opencode`. Live OFF_PEAK smoke at 14:21Z: session `ses_ec00ff034ffe4vmWVAoGEuDcCh` replied `offpeak v0.1.6 live ok` and received the automatic title `Exact reply: offpeak v0.1.6 live ok`; the test session was removed afterwards through the supported session API, leaving `session_v2`, `session_message`, queue and recovery clean.

**Housekeeping:** the merged `release/v0.1.5` and `release/v0.1.6` branches were deleted locally and on `origin`; the local-only `peak-defer` branch (a v0.1.4 development branch whose content is superseded by the released v0.1.4 code, not merged, not on `origin`) was inspected and intentionally left in place rather than discarding unique commits; stale current-state references in the lower sections of this file were corrected to point at v0.1.6.

**Remaining intentional limitations (v0.1.6):** a model that matches neither the peak nor the flat list under a peak-priced provider still fails closed at all hours until a verified policy update ships; the plugin cannot force a title regeneration for an idle session (OpenCode 2.0.27 exposes no plugin-facing regeneration call — see v0.1.5); notifications are TUI-only by design (headless clients have no subscriber); the annual policy review now also re-checks the direct-API model list and the Zen pricing page; a TUI process started before this install keeps its old TUI entrypoint until relaunched (the server-side plugin is v0.1.6 and a fresh TUI loads v0.1.6).

## 2026-10-15 v0.1.5 — automatic titles restored and pending-title recovery

**Reported symptom:** sessions completed successfully but never received their automatic OpenCode-generated title, noticed after work was deferred through a PEAK window.

**Live state before the fix (verified):** OpenCode CLI and background service **2.0.27**; `/root/.config/opencode/opencode.json` pinned exactly `git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.4`; `/api/plugin` reported version `4244f177afe0adfc0017d8dcc695a05274be7d27` with server+TUI active; `/offpeak status` ON / `auto` / OFF_PEAK with queue, recovery, interactive and failed all 0. The plugin's own KV documents (`opencode-offpeak/queue-v1`, `opencode-offpeak/recovery-v1`) were empty.

**Root cause (reproduced, not assumed):** OpenCode prepares automatic session naming as its own `title` model request that uses the provider's *small* model, not the session model. `SessionContext.selectTitle` resolves `model.small(providerID)` (families `gpt-luna`, `gemini-flash-lite`, `gemini-flash`, `claude-haiku`); for `opencode-go` that is `gpt-6-luna`. The built-in policy listed only the four DeepSeek models, so every title request evaluated `UNKNOWN` for a configured provider and the v0.1.4 `model.request` guard failed it closed — at every hour, not only during PEAK. The first observed loss is exactly when the plugin went live on 2026-10-11: every later real session has a NULL title (checked directly in `session_v2`).

- Fixture reproduction with the live shape (provider `opencode-go`, models `deepseek-v4.1-flash` + `gpt-6-luna`, the stored pre-release policy copy): v0.1.4 blocked the title request (`model.request kind=title model=opencode-go/gpt-6-luna`, exit 0, one provider request total, session untitled); the same config on this release adopted the flat model list from the stored copy and generated the title.
- Live probe on 2026-10-15 05:39Z (OFF_PEAK, before the fix): `opencode run --standalone` completed with `title probe ok` and the session row was `<NULL>`.

**Title lifecycle (OpenCode 2.0.27 source):** `SessionTitle.generate` runs only (a) when a root session's input is promoted and the session is untitled, or (b) through the HTTP handler `PATCH /api/session/:id {"title": ""}`. `isExactRootFallback` treats a missing title or the exact `New session - <created ISO>` string as untitled; the rename commit is guarded by a sequence compare-and-set and by `current.title !== session.title`, so a concurrent rename (or a manual rename) wins. OpenCode does not retry an interrupted title request on its own.

**Fix (v0.1.5):**

- `flatModels` in the policy schema: explicit, vendor-documented patterns for models with a single all-hours price. The Go pricing table lists Off-Peak/Peak tiers only for the DeepSeek models, so the built-in policy declares the documented flat models (GPT 6/5.6 Luna, Claude Haiku 5.5, Gemini 4 Argon Contributor, GLM, Kimi, LongCat, MiMo, MiniMax, Muse Spark, Qwen, Hy, Space Bunny, Step 5 Preview Free, Cat Jam Free, Grok). `models` wins on overlap; an unmatched model still fails closed, so an unlisted future model can never silently gain peak traffic. An unmodified stored copy of the built-in policy adopts the flat list at read time — which is how the live install picked it up without editing `offpeak.json`.
- A held title request persists a semantic `pending-title` recovery entry. Recovery entries are keyed per origin (`legacy`/`deferred`/`retry-failure`/`pending-title`), so a session can carry a primary continuation and a title marker at the same time; v0.1.4 stored only one entry per session, so a held title could shadow a primary deferral (a latent hazard this release removes).
- Delivery is a check, never a replay or a mutation: a session that already has a title (generated, concurrent, or manually renamed) clears the marker without any request; a session that still needs one is left to OpenCode's own generation, which every interruption path re-triggers through the same input promotion that continues the session. Stale markers are dropped with a diagnostic after the settle cap. `/offpeak status` reports `titleRecoveryWaiting`.
- The plugin never calls `session.update` for titles. In the 2.0.27 plugin host, `update({ title: "" })` renames the session to an **empty** title (it lacks the HTTP handler's regenerate branch); a fixture run proved this can also discard a legitimately generated rename through OpenCode's own sequence guard (observed empty title in the first restart run before the delivery was corrected). The driver therefore exposes no title-mutating call at all.
- The transport guard (`http.request`, `experimental.ws.handshake`, `experimental.ws.send`) now receives the request kind and removes only its own recovery class: a released title clears a pending title, a released primary clears a primary continuation, and neither can clear the other.

**Automated tests:** `npm run lint`, `npm run typecheck`, `npm test` — **86 tests pass** (71 before); `npm pack --dry-run` validated. New deterministic coverage: flat models allowed inside DeepSeek peak windows, DeepSeek windows unchanged, overlap precedence, ambiguous and invalid lists failing closed, pending-title persistence across reload, manual-rename and already-titled safety, the exact creation-time fallback still counting as untitled, child and missing sessions, user cancel versus inactivity, at-most-once semantics across repeated reloads, coexistence with a primary deferral, and read-time adoption of the flat list by an unmodified stored policy.

**Real-binary validation (OpenCode 2.0.27 + local fixture provider, no paid traffic):**

| Scenario | Result |
|---|---|
| Live-shaped config under v0.1.4 (OFF_PEAK) | title request `opencode-go/gpt-6-luna` blocked, session left untitled, 1 provider request |
| Live-shaped config under v0.1.5 (stored pre-release policy copy) | flat list adopted, title request allowed, title generated; 1 title + 1 primary request |
| PEAK window, covered title model, uninterrupted (`peak-both`, `peak-primary`) | zero provider traffic during PEAK; `pending-title` + `deferred` markers persisted together; both released at the boundary; exactly one title + one primary request; recovery clean |
| PEAK + `opencode reload` | markers persisted; original holds released at the boundary; one title + one primary request; no duplicate prompt; recovery clean |
| PEAK + full server restart | markers survived in storage; new instance reported `recoveryWaiting: 2`, `titleRecoveryWaiting: 1`; boundary produced exactly one continuation and exactly one native title request; session titled; recovery clean |
| Uncovered title model during PEAK (`peak-luna-uncovered`) | title request still fails closed; zero provider traffic; only the primary request at the boundary (deliberate `UNKNOWN` invariant) |

**Live installation:** `opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.5` (the `#v0.1.4` entry removed with `opencode plugin remove`); `/api/plugin` reports `#v0.1.5` version `f9069e8918edb3df6ed407b2f1f90182d93036a9` active; cache `git-opencode-offpeak-aa46d2693f65/1792060013697` resolves commit `f9069e8`; `opencode reload` applied. `/offpeak status`: ON, `auto`, OFF_PEAK, queue/recovery/interactive/titleRecovery/failed all 0. Live policy read path verified against the unchanged stored `offpeak.json`: the adopted flat list has 15 patterns; `gpt-6-luna`/`gpt-5.6-luna`/`claude-haiku-5-5` are OFF_PEAK at all hours including 2026-10-16T02:00Z while `deepseek-v4.1-flash` is PEAK there and an unlisted model is `UNKNOWN`. Live OFF_PEAK smoke (10:28Z): session `ses_ec0e4b113ffetGhgbGpJRgpp4d` replied `offpeak v0.1.5 live ok` and received the automatic title `Exact reply requested: offpeak v0.1.5 live ok`; the test session was removed afterwards through the supported session API, leaving `session_v2`, `session_message`, queue and recovery clean.

**Remaining intentional limitations (v0.1.5):** a title request for a model that matches neither the peak nor the flat list still fails closed at all hours (the invariant; extend the policy for new models); the plugin cannot force a title regeneration for an idle session that never receives another promotion, because OpenCode 2.0.27 exposes no plugin-facing regeneration call and its plugin-host `session.update` cannot regenerate — in practice every interruption path re-triggers naming through the continuity promotion, and a pending marker that never sees a title is dropped with a diagnostic after the settle cap; the annual policy review must also re-check the flat model list against the Go pricing table; a TUI process started before this install keeps its old TUI entrypoint until relaunched (the server-side plugin is v0.1.5 and a fresh TUI loads v0.1.5).

## 2026-10-14 v0.1.4 — pre-model peak deferral (the remaining header timeout)

**Live state before the fix (verified, not assumed):** OpenCode CLI and the background service ran **2.0.27**; `/root/.config/opencode/opencode.json` pinned exactly `git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.3`; `/api/plugin` reported `opencode-offpeak` at `38c8cb250c48c50aecd972eff64840e1f68d0cfa` with server+TUI active; the server loaded `src/server.ts` from the v0.1.3 tag cache `git-opencode-offpeak-fabcc95a158b`. The single TUI process (PID 4053968) started 2026-10-14 07:49, after the v0.1.3 install, so the loaded server and TUI code were v0.1.3. Live `/offpeak status`: ON, mode `auto`, OFF_PEAK, queue/recovery/failed all empty.

**The reported error was real and live.** `/root/.local/share/opencode/log/opencode.log` contains the exact sequence: this session's task prompt was submitted at `2026-10-14T09:30:29Z` (PEAK 06:00–10:00 UTC) and the server logged `Failed to drain Session — AI.Error.Transport: Timed out waiting for response headers` at `09:35:29Z` — **exactly 5 minutes later**. The v0.1.3 retry hook vetoed the retry and the persisted recovery delivered the same-session continuation at the `10:00:00Z` boundary (DB message seq 11). Earlier identical failures were logged at 06:05, 06:10, 07:54, 07:55, 08:04 and 09:35 UTC on 2026-10-14 — all inside PEAK windows.

**Root cause (OpenCode 2.0.27 source, verified in `packages/ai` / `packages/core`):** the provider transport wraps `runtime.http.execute(...)` in `Effect.timeoutOrElse(request.http.headerTimeout ?? 300_000ms)` (`packages/ai/src/route/transport/http.ts`), and the plugin's `http.request` hook is invoked *inside* that wrapped call (`packages/core/src/session/model-request.ts` builds `options.http` middleware that triggers `http.request` and then calls the real handler). The response-header-timeout clock therefore starts at attempt start, before the hook chain completes; the v0.1.2–v0.1.3 hold inside `http.request` could not outlast it. `model.request`, by contrast, is triggered in `SessionModelRequest.prepare()` — after the `context`/`title` hooks and **before** `steps.attempt` starts the transport attempt. The default header timeout is `DEFAULT_HTTP_TIMEOUT_MS = 300_000` (`packages/ai/dist/schema/options.js`), which matches the observed 5-minute gap exactly.

**Deterministic reproduction (real 2.0.27 binary + local fixture provider, no paid traffic):** a probe plugin holding `http.request kind=primary` for 10s with a 5s provider `headerTimeout` reproduced the failure — the timeout fired 5s in, the hook kept running (a stale waiter; JS promises are not effect-cancelled), OpenCode retried 4 times and the turn ended with `Error: Timed out waiting for response headers`, exit code 1, and the fixture received only the title request. The same hold applied to `model.request kind=primary` produced **no timeout**: the hold ran to completion, the provider request was sent only after release, and the run exited 0 with one reply. With the actual v0.1.3 plugin and a short simulated PEAK window, the same harness failed at +5.1s (`Failed to drain Session` at 11:03:29.7Z for a submission at 11:03:24.6Z) and the session continued only through the retry-recovery continuation at the boundary.

**Fix (v0.1.4):**

- The pre-model `model.request` hook defers a peak-priced request in `auto` mode before any provider attempt (or its header-timeout clock) exists. Nothing reaches the provider while pricing is blocked; the same session continues the same turn when the boundary arrives. No timeout to outlast, no retry used as the waiting mechanism, no synthetic continuation, no duplicate prompt, no new session.
- The transport guard (`http.request`, `experimental.ws.handshake`, `experimental.ws.send`) is unchanged and remains the final hard barrier; `queue`/`guard`/OFF behavior for interactive requests is exactly as before, and UNKNOWN still fails closed.
- A held **primary** interactive request persists a deferral (`RecoveryRepository`, origin `deferred`, minimal metadata) while it waits and removes it again on normal release, so a plugin reload or server restart during PEAK still delivers exactly one same-session continuation once the allowed window arrives (a reload keeps the original hold alive when the plugin instance survives; a restart delivers the continuation as soon as the location is next active and pricing allows). The origin field distinguishes deferrals from v0.1.3 retry failures and is backward compatible with stored entries.
- **Origin-aware interrupts:** the plugin subscribes to OpenCode's event stream (`session.execution.interrupted`). `inactivity` (OpenCode's 60-minute location-activity sweep) keeps the deferral and aborts the stale hold; `user` clears a deferral and aborts the hold (a cancel never continues); `superseded`/`shutdown` abort the hold and leave the outcome to OpenCode's own execution-claim recovery. No new runtime, daemon, database, scheduler, or polling loop.
- The **v0.1.3 cross-boundary recovery is preserved**: a request that started OFF_PEAK, was accepted, and failed retryably after crossing into PEAK still has its retry vetoed (`decision = { retry: false }`) and continues in the same session at the next allowed window.

**Chinese public holidays are full-day OFF_PEAK (v0.1.4):**

- Rule source: DeepSeek's official pricing documentation (`https://api-docs.deepseek.com/quick_start/pricing`): "Peak hours are 01:00 - 04:00 and 06:00 - 10:00 UTC, Monday through Friday, **excluding Chinese public holidays**. All other hours are off-peak, including weekends and **Chinese public holidays in full**." The OpenCode Go pricing page documents the same weekly windows for this provider.
- The policy model gains optional full-day OFF_PEAK exception calendars (`year`, `dates`, `timeZone`, `source`, `verifiedAt`, `description`). A listed date overrides every weekly PEAK window for the whole calendar day, evaluated in the calendar's own time zone (`Asia/Shanghai`), so the host-local time zone never matters. `nextTransition` skips holiday PEAK windows (the scan now covers 14 days so the 9-day Spring Festival cannot hide the next real transition).
- The 2026 calendar ships in `src/holidays.ts`, sourced from the official State Council notice 国办发明电〔2025〕7号 (`https://www.gov.cn/gongbao/2025/issue_12406/202511/content_7048922.html`, published 2025-11-04): **Jan 1–3, Feb 15–23, Apr 4–6, May 1–5, Jun 19–21, Sep 25–27, Oct 1–7** (33 dates; Jan 1–3 confirmed, etc.). Weekend make-up working days (Jan 4, Feb 14, Feb 28, May 9, Sep 20, Oct 10) remain OFF_PEAK because weekends are always off-peak and are deliberately not modelled as workdays. A year without a calendar keeps the deterministic weekly schedule — no future dates are guessed.
- **Annual maintenance is required**: the State Council publishes the next year's arrangement each November; add the next calendar to `src/holidays.ts` (one data update; `docs/pricing-policies.md` documents the shape).
- **Provider caveat (annual re-check):** OpenCode Go's own page omits the holiday clause, and upstream issue `anomalyco/opencode#53071` (open since 2026-10-04, no vendor reply) reports peak-rate billing during the 2026 National Day holiday; the account's October aggregate usage is also consistent with nominal billing. Go exposes no per-request billed cost, so the task's October 1–7 billing comparison is not observable and was explicitly non-blocking. The rule is implemented per the canonical DeepSeek documentation and the later task instruction; re-check the upstream issue and both pricing pages before each yearly calendar update.
- **Config migration:** a stored `policies` array that is an unmodified copy of the built-in policy (same id, providers, models, time zone, multiplier, weekly windows) adopts the built-in holiday calendar when read in `src/config.ts`. The live `/root/.config/opencode/offpeak.json` persisted such a copy from an earlier toggle, so the live install gained the holidays without editing the file; customized policies and explicit `holidays` lists are preserved exactly.

**Automated tests (71 pass — `npm run lint`, `npm run typecheck`, `npm test`, `npm pack`):** new deterministic coverage for the pre-model deferral released by the scheduled boundary timer with zero provider traffic, auxiliary-kind holds without deferrals, a queue-owned session held at the guard returning to RUNNING at the boundary, deferral persistence across a plugin reload, user/inactivity/shutdown interrupt semantics, normal-release deferral cleanup, stored-policy holiday adoption, and the full 2026 holiday policy (every period off-peak in both peak windows, make-up workdays off-peak, adjacent days normal, `nextTransition` skipping holidays, Asia/Shanghai calendar-time-zone semantics with synthetic policies, unknown years deterministic, validation fail-closed, empty holiday lists). Existing suites cover OFF/`queue`/`guard`/run-now/UNKNOWN/UNTRACKED/non-retryable/restart-recovery semantics unchanged.

**Real OpenCode 2.0.27 fixture validation (v0.1.4 build, local fixture provider, short local policy windows, no paid traffic):** interactive PEAK submission deferred for the whole window with zero fixture requests, released exactly at the boundary minute, one session, one user + one assistant, exit 0; OFF_PEAK→PEAK crossing veto with zero provider traffic during PEAK and one same-session continuation at the boundary; queue task queued during PEAK waited in `WAITING_OFFPEAK`, auto-started exactly at the boundary and completed with one session and one request; `opencode reload` and a full server restart during a deferral both ended with exactly one continuation and no duplicate prompt; the v0.1.3 plugin under the same harness fails at +5.1s as described above.

**Live installation (OpenCode 2.0.27):**

- `opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.4` now lists exactly `#v0.1.4` in `/root/.config/opencode/opencode.json` (the stale `#v0.1.3` entry was removed with `opencode plugin remove`); cache `git-opencode-offpeak-c5f94a9feee0` contains the v0.1.4 sources including `src/holidays.ts`.
- The shared background service was reloaded with the supported `opencode reload`. `/api/plugin` reports `opencode-offpeak` at `4244f177afe0adfc0017d8dcc695a05274be7d27` with server+TUI active; `/offpeak status` reports ON, `auto`, OFF_PEAK, empty queue/recovery.
- Live holiday verification with the released code against the live config file: `2026-10-01T02:00Z` (National Day, Thursday, nominal PEAK window) → **OFF_PEAK**, `2026-10-12T02:00Z` (normal Monday) → **PEAK**, `2026-10-10T02:00Z` (adjusted Saturday workday) → **OFF_PEAK**.
- Safe live OFF_PEAK smoke: `opencode run -m opencode-go/deepseek-v4.1-flash` replied `offpeak v0.1.4 live ok` at 11:10 UTC (OFF_PEAK) through the live plugin.
- The TUI process PID 4053968 (started 07:49, before v0.1.4) still executes the v0.1.3 **TUI entrypoint** until it is relaunched; the server-side plugin is v0.1.4 and a fresh TUI loads v0.1.4. Only that TUI needs relaunching for the TUI-side code; no unrelated session was terminated.

**Remaining intentional limitations (v0.1.4):** shutdown/reload fails a live deferral closed rather than guessing (the persisted deferral delivers the continuation instead); after a full server restart the continuation is delivered when the session's location is next active (OpenCode boots location services and plugins lazily) and can therefore lag the boundary; a request that passes `model.request` in OFF_PEAK and reaches the transport guard just after PEAK begins is still held at the transport guard (the final barrier) and could hit the 5-minute header timeout in that sub-millisecond boundary case; a user cancel clears a deferral and never auto-continues; OpenCode Go's holiday billing is not independently verifiable (annual re-check above); the retry hook still does not expose the request kind, so auxiliary retries during PEAK register a recovery entry like v0.1.3 did (a primary deferral for the same session supersedes it).

## Housekeeping and documentation

- Stale current-state wording from previous releases was corrected in this release: package/install references now point at v0.1.4 (`README.md`, `RELEASING.md`, `docs/troubleshooting.md`), the v0.1.2-era "held at the boundary" descriptions were rewritten for the pre-model deferral (`README.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `docs/concepts.md`, `docs/configuration.md`, `docs/queue.md`), and the old "User action required: None. The v0.1.2 GitHub release…" wording is superseded by this section. Historical release sections were left intact.
- Branch housekeeping: the merged `release/v0.1.1`, `release/v0.1.2`, and `release/v0.1.3` branches were deleted locally and on `origin` (the tags keep the releases); `release/v0.1.4` was deleted after the merge.

## 2026-10-13

## 2026-10-13 OpenCode 2.0.27 upgrade and validation

**Upstream:** the latest official OpenCode v2 release is **2.0.27** (published 2026-10-12 04:15 UTC; verified through the official update channel `https://opencode.ai/update/api/latest/cli/opencode`, the official npm `@opencode/cli@latest`, the official changelog, and the official GitHub tag `v2.0.27`). No 2.1.x release exists. The live installation was on 2.0.26 because the binary was last installed 2026-10-09 (before 2.0.27 was published) and the update policy is the default `notify`, so nothing auto-upgrades; a running background service also keeps executing the binary it started with until it is restarted.

**Compatibility:** the `@opencode/plugin` package diff between 2.0.26 and 2.0.27 has identical file lists; the only changes are internal version bumps and one `effect` import path in `dist/promise/adapter.js`. No public plugin API surface changed.

**Validation (all passed):**

- Isolated run of the real 2.0.27 binary with the exact `#v0.1.2` tag and a local OpenAI-compatible fixture provider: server + TUI entrypoints load; `/offpeak status`, `pricing`, `off`, `on`, `queue`, `list`, `cancel`, `remove`, `retry`, `resume`, and `run-now` all work; interactive peak hold with zero provider traffic until the boundary minute; automatic boundary release in the same session; queue-owned auto-resume; queue-mode resume; UNKNOWN fails closed; UNTRACKED passes through; OFF stays passive; FAILED to retry to COMPLETED; persistence across a TUI restart; one user and one assistant message per request (no duplicates).
- Repository suite: 45 tests pass with `@opencode/plugin@2.0.27` in `node_modules` and the 2.0.27 host binary for the real TUI smoke test. The `package.json` dependency pin stays at 2.0.26 by design (the minimum supported version) and the package test enforces it.
- Live CLI upgraded through the official v2-aware path (`opencode upgrade 2.0.27 --method curl`, not the legacy `/install`); the installed binary hash matches the official 2.0.27 artifact byte-for-byte.
- Live background service restarted at a quiet moment (it hosts other active sessions) and verified on 2.0.27: `/api/info`, the CLI, and a fresh TUI all report 2.0.27; plugin `#v0.1.2` is active with no startup failures.
- Live boundary test with a short temporary policy: an interactive request was held (`Interactive: N requests waiting for off-peak`) and released at the boundary in the same session (1m48s) with exactly one user and one assistant message; a queue task queued during the window completed at the boundary in one session/prompt; the production policy was restored afterwards.
- `opencode reload` persistence: a task queued while the plugin was OFF persisted across the reload (`QUEUED`) and completed after `/offpeak on`.

**Decision:** no code or compatibility-metadata change was required. `engines.opencode` already covers 2.0.27 (`>=2.0.26 <2.1.0`), and the API package pin stays at the minimum supported 2.0.26, so no new plugin release was cut; `v0.1.2` remains the installed release.

**Residual state:** the long-running user TUI (PID 1366942, started before the upgrade) still executes 2.0.26 host code until it is restarted; it is inside the supported range and causes no failures. Fresh TUIs run 2.0.27. The separate `tui-package` scratch service from an earlier phase was left untouched. No temporary test policies or test tasks remain; the queue is empty and the plugin is ON in `auto` mode.

## 2026-10-13 peak-aware retry recovery (v0.1.3)

**Root cause:** a request that starts during OFF_PEAK can cross into PEAK and fail with a retryable transport error (`Timed out waiting for response headers`). Two mechanisms then lose the work: (a) OpenCode retries the request up to three times, and each retry is a new paid request that would either reach the provider or be held by the guard during PEAK and time out while held, because the header-timeout clock starts at attempt start; (b) when the retry budget is exhausted, the turn fails terminally and the plugin has no pending pre-transport request left to release at the next boundary.

**OpenCode 2.0.27 retry lifecycle (measured with the real binary and a local withholding fixture, not assumed):**

- Header timeout → `error.type = provider.transport`, default decision `{ retry: true, delay }`; retry hook calls at attempts 2, 3, 4, then `{ retry: false }` at attempt 5 (three retries, four physical attempts).
- `provider.internal` (500/503) and `provider.rate-limit` (429) are retryable; `provider.invalid-request` (400) is terminal at attempt 2 (`{ retry: false }`).
- Every retry attempt re-enters `context` → `model.request` → `http.request`, so the guard sees every physical attempt.
- The header-timeout clock starts at attempt start, before the hook chain completes; a guard hold longer than the provider's header timeout times out while held. This is why very long peak holds could previously fail.
- The retry hook runs after classification and before any retry is scheduled; `event.decision` is mutable; the hook receives `{sessionID, agent, model, error, attempt, decision}` (no request kind).

**Implementation (v0.1.3):**

- `src/server.ts` registers `context.session.hook("retry", ...)`; `src/engine.ts` adds `noteRetryFailure()`: when the plugin is ON, mode is `auto`, the failure is retryable (`willRetry` or a retryable error type), and the model's policy is blocked, the engine returns `hold` and the hook sets `decision = { retry: false }`.
- Queue task: `RUNNING` → `WAITING_OFFPEAK` (persisted task state, session ID kept); the existing pump resumes it at the next allowed window with the existing safe continuation prompt.
- Interactive session: minimal recovery metadata (`sessionID`, provider/model, location) is persisted in OpenCode plugin storage (`opencode-offpeak/recovery-v1`); the engine delivers the same continuation once, at the next allowed window, only when the session has settled with a failed/interrupted outcome. New session requests supersede a pending recovery; sessions that never settle are dropped without sending.
- No new runtime, scheduler, database, daemon, or polling loop: delivery is driven by the existing pump, signal, and boundary timer; `/offpeak status` shows `recoveryWaiting` as `Recovery: N session(s) waiting for off-peak`.

**Safety:** no retry reaches the provider while pricing is blocked; the continuation never replays the failed provider request, never creates a session, and never duplicates the user prompt; non-retryable failures stay `FAILED`; failures while pricing is allowed keep normal retry behavior; OFF/`queue`/`guard` modes and `run-now` overrides are unchanged; UNKNOWN fails closed; UNTRACKED passes through; ambiguous `RUNNING`-after-crash still requires an explicit retry.

**Automated tests:** 52 pass (lint, typecheck, tests, pack), including the new retry-recovery suite listed in `docs/releases/v0.1.3.md`.

**Isolated end-to-end evidence (real 2.0.27 + local fixture provider withholding headers until the window end):** a queue task and an interactive message started during OFF_PEAK, failed retryably after crossing into PEAK, were vetoed (no further retry events), produced zero provider requests during the entire PEAK window, stayed `WAITING_OFFPEAK`/`Recovery: 1`, and both continued in their same sessions at the boundary with the continuation prompt.

**Live validation (OpenCode 2.0.27 + v0.1.3 on the shared server, 2026-10-13):**

- Normal off-peak DeepSeek operation: `opencode run -m opencode-go/deepseek-v4.1-flash` replied `offpeak v0.1.3 live ok`.
- Temporary local fixture provider + short test policy (both removed afterwards): an interactive `opencode run` message and a queue task started during OFF_PEAK, failed retryably after crossing into PEAK, were vetoed, produced **zero fixture requests during the entire PEAK window**, stayed `WAITING_OFFPEAK`/recovery, and both continued in their **same sessions** at the boundary — the task `COMPLETED` (`ses_eca59f7a7fferT5ghI5ZhcL5dE`) and the interactive session succeeded (`ses_eca5a0b3affe3ZgfqjjoYfdmiK`, 2 user / 2 assistant messages) with the continuation prompt.
- The production policy and provider configuration were restored, the test task was removed, the queue is empty, the fixture stopped, and the plugin is ON in `auto` mode.

**Remaining intentional limitations:** the retry hook does not expose the request kind, so auxiliary requests are not distinguished from the agent loop; a session that never settles is not continued automatically; recovery entries are scoped to the plugin location, and two plugin instances for the same location are not coordinated (the same class as the existing shared queue).

## 2026-10-12 interactive boundary wait (v0.1.2)

**Defect:** a normal interactive OpenCode request for a supported model was thrown away at peak pricing. Queue-owned `auto` tasks already waited for the next boundary, but `guardRequest()` had no interactive equivalent, so a user message sent during peak failed with `PricingBlockedError` and nothing happened when off-peak returned.

**Fix:**

- `guardRequest()` now holds a normal interactive request at the provider transport boundary when the plugin is ON, mode is `auto`, and the model matches a configured policy that is currently blocked. It creates no task, session, or persistent state.
- The hold reuses the existing shared signal plus one timer scheduled for the policy's `nextTransition`; it is released exactly once when the plugin is enabled and pricing allows. There is no new daemon, scheduler, database, or polling loop.
- `queue`/`guard` modes still block interactive peak requests immediately; OFF stays passive and never releases a held request; UNKNOWN still fails closed; UNTRACKED still passes through; shutdown fails a held request closed instead of releasing it under an uncertain pricing state.
- `/offpeak status` reports held interactive requests (`interactiveWaiting`).
- Deterministic manual-clock tests cover the hold, the boundary release without external wake-ups, single release, same-session preservation, no duplicate prompt/session, OFF passivity, fail-closed shutdown, mode semantics, and unchanged queue-owned auto resume. The server entrypoint test exercises the real hook end to end.

**Live validation (OpenCode 2.0.26, 2026-10-12):**

- Three consecutive real-TUI holds on the shared live server with a short deterministic test policy (temporary policy scoped to `opencode-go/deepseek-v4.1-flash`, real time off-peak): each interactive reply completed exactly at the scheduled boundary with no further input; each session ended with exactly one user and one assistant message.
- One live queue-owned task queued during a blocked window went `WAITING_OFFPEAK` and resumed automatically at the boundary in one session with one prompt.
- A final combined check against the installed `#v0.1.2` tag: interactive reply at the boundary (`offpeak final ok`) and queue-owned task `d14f1a41-2b6c-461a-a484-7e3d042fbb32` completed at the boundary with one session/prompt; both temporary smoke tasks were removed afterwards and the original policy was restored.
- An isolated single-instance TUI with a local OpenAI-compatible fixture provider showed `Interactive: 2 requests waiting for off-peak` while held, zero fixture traffic until the boundary, and the first provider request at the boundary minute; the session ended with one user and one assistant message (the second request was OpenCode's own title generation).
- No peak-priced traffic was produced: all released provider calls occurred at real off-peak times, and the fixture tests contacted no provider at all.

**Operational notes from the live run:**

- In the shared live server, plugins load once per workspace, so the in-memory `interactiveWaiting` count is only visible from the plugin instance that holds the request; the live status probes may show `0` even while a request is held (the hold/release behavior itself is unaffected). The counter rendering was verified in the isolated single-instance real-TUI fixture and in the automated entrypoint tests.
- A pre-existing terminal `COMPLETED` record from the previous closeout (`da6de0b6-9475-41c4-a698-c9c241ff8585`) was removed accidentally during the first live script's task-ID extraction (the extraction picked the first UUID in the list toast). Its OpenCode session is preserved; record removal is a supported operation and deletes no session. The queue was otherwise left clean.

## v0.1.1 (historical)

`opencode-offpeak` v0.1.1 remains installable from its own tag:

```sh
opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.1
```

The release is at `https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.1.1`. Its tag points to `764d1ab4b095a17813d0f63d6fdf0d92e8a1d248` (merge of PR #6), and the attached `opencode-offpeak-0.1.1.tgz` has SHA-256 `36a3b14a1f22be656d5838b2edc2aa7d3a8d9208f457b48d9c5bb589d14a0495`. It added the tested OpenCode compatibility enforcement, the documented `Plugin.define(...)` TUI shape, `/offpeak remove`, and the real-TUI regression smoke test.

## 2026-10-12 keymap repair (root cause and fix)

**Symptom:** the live log showed `plugin operation failed ... error="Keymap.Provider is missing" ... plugin=opencode-offpeak ... role=cli` (four occurrences: 06:52:07, 06:52:32, 07:18:21, 07:18:29 on 2026-10-11).

**Root cause:** every occurrence came from one long-running TUI process (PID 2844814, run `2a76d75b`, started 2026-10-06, executable `/root/.opencode/bin/opencode (deleted)`) that was still executing OpenCode **2.0.18** host code after the in-place upgrade to 2.0.26. OpenCode releases before 2.0.26 activate TUI plugins outside the Solid keymap provider owner, so the documented `context.keymap.layer()` call in `setup` throws `Keymap.Provider is missing`; the same call succeeds on 2.0.26. The plugin integration itself was correct for the supported host: a fresh v2.0.26 TUI with the live configuration reconciled all 13 plugins with no failure and registered `/offpeak` before any code change.

**Fix:**

- `package.json` declares `engines.opencode: ">=2.0.26 <2.1.0"` (the actually tested range).
- Both entrypoints call `assertSupportedOpenCode(context.app, ...)` at startup and fail with an explicit, actionable upgrade error on unsupported or unknown hosts. The stale 2.0.18 process now logs that clear error instead of the keymap error.
- Both entrypoints use the documented `Plugin.define(...)` form; the TUI registers `/offpeak` via `context.keymap.layer(...)` exactly as documented. No `tui.json`/`cli.json` workaround exists or is needed.
- `/offpeak remove <task-id>` deletes terminal (`COMPLETED`, `FAILED`, `CANCELLED`) queue records; active tasks must be cancelled first.

**Live validation (2026-10-11 → 2026-10-12, OpenCode 2.0.26):**

- `npm run lint`, `npm run typecheck`, `npm test` (39 tests, including a real TUI smoke test), `npm pack` all pass; CI on PR #6 passed on ubuntu-latest and macos-latest.
- The repaired commit was installed, the supported service reloaded with `opencode reload`, and a fresh real TUI registered `/offpeak` with zero plugin failures.
- `/offpeak status`, `/offpeak on`, `/offpeak pricing`, `/offpeak list`, `/offpeak queue`, and `/offpeak remove` were exercised in the real TUI. One harmless DeepSeek/OpenCode Go smoke task (`8b16cb23-7985-4a1c-851e-62168973fc0e`, session `ses_ed6091018ffeGD8tk8M6DlcmK8`) ran during the verified OFF_PEAK window, persisted across `opencode reload`, and was then removed through `/offpeak remove`; only the pre-existing retained record from the previous closeout (`da6de0b6-...`) remains in the queue.
- After switching the live configuration to `#v0.1.1`, a further fresh TUI run (`cbb7ee5f`) reconciled 13 plugins with zero failures and `/offpeak status` still worked.

**Known residual state:** PID 2844814 (the pre-fix 2.0.18 TUI) still runs and now logs the explicit compatibility error each time it reconciles the plugin. Host safety rules prohibit terminating active terminal sessions, so it was not restarted. It predates the plugin and will disappear when that terminal session exits; a relaunched TUI uses 2.0.26 and loads the plugin correctly. Unreferenced `git-opencode-offpeak-*` cache directories from earlier installs were left in place; the live installation resolves the tag from `git-opencode-offpeak-8e4083270199`.

## v0.1.0 (historical)

`opencode-offpeak` v0.1.0 is the original release and remains publicly distributable through OpenCode CLI v2's supported Git plugin installation path:

```sh
opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.0
```

The release is at `https://github.com/lutzkind/opencode-offpeak/releases/tag/v0.1.0`. Its tag points to `a77808de7bbb6c91a1460fbc47942ab1d3941814`, and the attached `opencode-offpeak-0.1.0.tgz` has SHA-256 `ac3bb427385f9482a20a86e0024837bf3c3dff620eb11d4aee75d690152633d5`. The exact Git tag install loads both server and TUI entrypoints. npm publication is optional future distribution; npm authentication is not required for normal installation or use, and no user action is required.

The implementation commit at the v0.1.0 release was `2782893c2e09eff6116f77c62b6a4344f92c8224` (`fix: keep v2 entrypoints source-compatible for Git installs`). Release automation was merged to `main` by PR #2 at `89f64a47348025fd63d34fab29c682e9423b5620`; it adds the optional, dormant OIDC workflow and release instructions. A fresh `npm pack` of the package matches the attached v0.1.0 tarball byte-for-byte. No package version or GitHub release needs to change for the supported Git install path.

## 2026-10-11 closeout

- GitHub PR #2 (`ci: add OIDC npm release workflow`) merged as `89f64a47348025fd63d34fab29c682e9423b5620`.
- PR CI run `38112325926` passed on Ubuntu and macOS. Repository standard run `38112325962` passed. A post-merge standard run on `main`, `38112467515`, also passed.
- The account-wide standard reconciler PR #4 removed the repository-specific publish-workflow path filter, restoring the canonical standard workflow. It merged as `c3269c4766502b63693107667abff327842ce4b2`; PR checks `38112742384` (standard) and `38112742392` (Ubuntu/macOS application CI) passed. This did not change package contents or runtime behavior.
- The only remote branch is `main`; the merged `ci/standard-v2.5.2` branch was removed. There are no open PRs or issues.
- The existing GitHub release remains the single `v0.1.0` release. A freshly packed artifact matched its release asset byte-for-byte (SHA-256 `ac3bb427385f9482a20a86e0024837bf3c3dff620eb11d4aee75d690152633d5`).
- At the previous npm audit, the package was absent from npm and no npm identity was authenticated. This is an optional distribution-channel status, not a release blocker.
- `.github/workflows/publish.yml` uses GitHub OIDC without an npm token and now skips by default. It runs only after the repository variable `NPM_TRUSTED_PUBLISHING=enabled` is deliberately set following optional npm bootstrap and trusted-publisher configuration.
- `RELEASING.md` documents the supported Git install as complete and npm bootstrap as optional future work. No account action is needed for the current release.
- Current release artifact clean-install smoke: installed the GitHub release tarball into an empty consumer directory; both `opencode-offpeak/server` and `opencode-offpeak/tui` export plugin objects with callable `setup` functions.
- Fresh OpenCode v2.0.26 smoke after the documentation update: installed the exact `git+https://github.com/lutzkind/opencode-offpeak.git#v0.1.0` specification into an isolated config/cache. Server logs showed the tag-installed `src/server.ts` entrypoint loading; `/offpeak status`, `on`, `off`, `pricing`, `queue`, `list`, and `cancel` worked in the TUI.
- Restart smoke: after turning the plugin OFF and queueing a fixture task, a new OpenCode TUI process restored `DISABLED` and the same queued task ID. It stayed `QUEUED` while disabled and was cancelled after verification. No model request was made during these TUI controls.
- Request guard fixture: a fresh OpenCode `run` through the exact Git tag used a localhost-only provider with a policy blocking the current time. It exited with `PricingBlockedError` before transport; the fixture received zero HTTP requests. No paid provider was contacted.
- Fresh `npm ci` passed with 0 reported vulnerabilities; lint and typecheck passed; all 28 tests passed; `npm pack --dry-run` passed; both package entrypoints loaded from a clean local-tarball consumer.
- `actionlint` passed the new workflow and all workflows when configured to recognize this repository's existing custom self-hosted labels. The agent-friendliness contract passed.

## Repository and compatibility

- Canonical checkout: `/root/opencode-offpeak`
- Default branch: `main`
- Package: `opencode-offpeak@0.2.1`, MIT
- Verified CLI: OpenCode v2.0.26 (minimum), 2.0.27, 2.0.30, 2.1.3, and 2.2.6 (live host)
- Declared supported range: `>=2.0.26 <2.3.0`, enforced at startup and declared in `engines.opencode`
- GitHub install after release: `opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.2.1`
- Package exports OpenCode v2 server and TUI plugins. The TUI registers `/offpeak` and uses OpenCode plugin RPC to control the server-side queue.

## Architecture

One package uses OpenCode v2 request hooks, session APIs, plugin storage, RPC, and background server. Queue metadata is persisted in OpenCode plugin storage. The persistent toggle and policy configuration live in `$OPENCODE_CONFIG_DIR/offpeak.json`, or `$XDG_CONFIG_HOME/opencode/offpeak.json` by default. Task records keep explicit OpenCode session IDs. There is no database, second agent runtime, daemon, remote queue, or telemetry.

The request guard checks HTTP and experimental WebSocket model requests before transport. It fails closed for invalid configuration, invalid pricing data, and unknown models under a configured provider. `OFF` pauses queue automation and keeps the hard guard active; only the explicit task-scoped 15-minute `/offpeak run-now <task-id>` action can authorize peak inference for a task, and only the explicit session-scoped `/offpeak session off` can authorize verified peak inference for one interactive session.

Two built-in policies ship: `deepseek-opencode-go` (provider `opencode-go`) and `deepseek-api` (provider `deepseek`, the direct DeepSeek API), sharing one verified UTC schedule — weekdays 01:00–04:00 and 06:00–10:00 UTC are peak; weekends, the remaining hours, and Chinese statutory public holidays are off-peak — and one shared Chinese holiday calendar. Vendor-documented flat-priced models evaluate `FLAT` (never held); a model with no verified entry fails closed. OpenCode Zen (provider `opencode`) has no time-based pricing at all and therefore no policy: its requests are never delayed. Each policy carries its own source URL and `verifiedAt` date; provider terms can change, so re-verify the sources before updating a policy (see `docs/pricing-policies.md`).

## Implemented behavior

- Persistent `/offpeak on`, `/offpeak off`, `/offpeak session on`, `/offpeak session off`, `/offpeak status`, `/offpeak pricing`, `/offpeak list`, `/offpeak queue`, `/offpeak cancel`, `/offpeak retry`, `/offpeak resume`, and `/offpeak run-now` controls. Session protection is per session, defaults to ON, persists until changed, and never affects another session or a queue task.
- Sequential queue with FIFO order, task-specific model/policy/working directory, explicit session binding, cancellation, retry, and visible failure state.
- `auto`, `queue`, and `guard` modes; automatic same-session pause/resume in `auto` mode.
- Request-boundary block for peak pricing, including tasks that cross a pricing boundary. Local tools already in flight are allowed to settle.
- Restart recovery: safe waiting tasks resume in their stored session; ambiguous `RUNNING` tasks are preserved as `FAILED` and require explicit retry to avoid duplicate paid inference.
- Timezone-safe policy evaluation, weekday/weekend and overnight windows, DST handling, strict config validation, and fail-closed policy evaluation.
- MIT license, professional public README and docs, contributor/security guidance, CI, and npm package metadata.

## Verification performed

- **v0.2.1 current:** `npm run lint`, `npm run typecheck`, `npm test` — **135/135** on the live **2.2.6** host and again on the minimum **2.0.26** binary, including the packed-plugin real-TUI load and `/offpeak status` on both. Scratch typecheck against `@opencode/plugin@2.2.6` passed. A runtime probe on both hosts confirmed `context.app.version` is a string. The published tarball's `dist/compat.js` rejects 2.0.25 and 2.3.0 with the corrected message (no `opencode upgrade` advice) and accepts 2.0.26/2.2.6. A pre-titled headless fixture run with the published tarball produced **0 provider requests before the peak boundary** and exactly **1** at the boundary, same session, exit 0.
- Historical v0.1.0 verification: `npm run check` passed; all 28 tests passed, including lifecycle, OFF preservation, same-session resume, request-boundary, override, crash recovery, policy boundary, timezone/DST, and OpenCode v2 registration tests.
- GitHub Actions run `37944688036` passed on both `ubuntu-latest` and `macos-latest` for implementation commit `2782893c2e09eff6116f77c62b6a4344f92c8224`.
- GitHub Actions run `37946282697` passed on both `ubuntu-latest` and `macos-latest` for release commit `a77808de7bbb6c91a1460fbc47942ab1d3941814`.
- `npm pack --dry-run` passed. A clean consumer installed the generated tarball; Node imports confirmed both packaged server and TUI `setup` entrypoints. The artifact contained 41 files (37,375 bytes compressed; 147,140 bytes unpacked).
- A fresh OpenCode CLI v2.0.26 Git install loaded the exact implementation commit. In the TUI, `/offpeak off`, `/offpeak on`, `/offpeak status`, `/offpeak queue`, `/offpeak list`, and `/offpeak cancel` worked. `OFF` persisted across a graceful server restart; the queued task remained queued with its record preserved and was not started while disabled.
- The documented exact-tag Git install completed successfully from GitHub after the docs update. The isolated test config ended with `enabled: false`; the user's configuration was not accessed or changed.
- The local guard fixture returned `requests=0` for the blocked request; no real model key or paid provider was used.
- Lifecycle tests simulate `ON → OFF_PEAK → RUNNING → PEAK → WAITING_OFFPEAK → OFF_PEAK → same session resumed → COMPLETED`, and the OFF/ON pause-preservation sequence. The real TUI smoke covered persistence, queueing while OFF, and no automatic start while OFF; automated tests cover the full boundary/resume lifecycle.
- Current OpenCode v2 plugin API, lifecycle, CLI installation, and Go pricing sources were reviewed. The package was implemented independently; prior queue/scheduler projects are acknowledged as inspirations, with no code copied.
- npm checks at that time returned `ENEEDAUTH` / `E404`. npm publication is optional future distribution and is not required for installation or use.

## Deployment and runtime notes

There is no hosted service deployment. OpenCode owns execution. Its supported background server must be running for unattended work; it can continue after the TUI closes. After a machine restart, start the OpenCode background service or configure the host's supported service manager. This package does not install an OS daemon or scheduler.

The 2026-10-12 repair used OpenCode's supported `opencode reload` on the shared service on port 49374 rather than a process restart, because the shared service hosts active sessions and host safety rules prohibit terminating them. My isolated test service was stopped through `opencode service stop`. A `tui-package` scratch service from an earlier phase is owned by a separate active OpenCode terminal process and was left running.

## Known limitations

- OpenCode compatibility is intentionally limited to the declared v2 range until later versions are tested. Hosts before 2.0.26 and beyond the `<2.3.0` ceiling fail with the explicit compatibility error. The ceiling is maintenance data, not a guarantee for future minors: a new line is admitted only after the packed plugin loads there and the suite passes. A managed `plugin.use: deny` (OpenCode 2.2.3+) can still prevent loading independently of the version range.
- WebSocket request hooks are experimental in OpenCode v2.
- A request deferred in `auto` mode lives in the running server process; a plugin/server shutdown fails it closed instead of replaying it, and the persisted deferral delivers one same-session continuation once the allowed window arrives.
- In a shared OpenCode server, plugins load once per workspace, so the in-memory `interactiveWaiting` count is visible only from the instance that holds the request. The hold and release behavior is instance-independent and unaffected.
- A provider request already accepted before a pricing boundary cannot be recalled. A request that passes the pre-model guard just before PEAK begins is still caught by the transport guard, where a hold longer than the 5-minute provider header timeout can time out in that sub-millisecond boundary case.
- After a full server restart, a persisted deferral continues the session when the location is next active (OpenCode boots locations and plugins lazily), so the continuation can lag the boundary until then.
- Ambiguous provider outcomes after a crash are not replayed automatically; delivery is not exactly-once.
- Providers without a configured policy are `UNTRACKED`; this plugin does not guard them until a verified policy is added.
- Machine-boot startup depends on the user's OS service manager.
- npm installation and registry readback are not verified; npm is an optional future distribution channel. Its OIDC workflow remains dormant by default and does not affect GitHub-tag installation.

## User action required

None for the live host: the server-side plugin is already reloaded to v0.2.1 and both entrypoints are active. A TUI process started before the reload keeps its older TUI entrypoint until it is relaunched, so relaunch a TUI to see the v0.2.1 command surface/status. The v0.2.1 GitHub release is the complete public distribution path and installs through OpenCode's supported `opencode plugin add` Git specification. Running `/offpeak session on|off` requires a focused session; on the home screen the command refuses instead of guessing.

## Next normal maintenance

Before changing a built-in pricing schedule or model list, inspect the current OpenCode Go, OpenCode Zen, and DeepSeek API pricing pages plus the OpenCode v2 plugin documentation; update the policy definition(s) and `verifiedAt` dates in `src/policy.ts`, add provider tests, run `npm run check`, build and pack, and verify the supported CLI version range. The Chinese holiday calendar (`src/holidays.ts`) needs one data update per year after the State Council publishes the next arrangement (usually November), and the verified model lists and the Zen flat-pricing fact are re-checked at the same time. Continue distributing GitHub-tag releases through OpenCode's supported Git install path. Only use the optional npm OIDC workflow after the package and trusted-publisher relationship have been bootstrapped and the repository opt-in variable is enabled.
