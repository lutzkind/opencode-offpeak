# Changelog

## 0.7.0 - 2026-12-30

### Changed

- **OpenCode 2.7.0 hosts are validated.** OpenCode 2.7.0 was published
  2026-12-29T08:51:22Z with Linux CLI, `SHA256SUMS`, and 12 Desktop assets; the
  official update channel and npm `@opencode/cli` latest both report 2.7.0. The
  declared range widens to `>=2.0.26 <2.8.0` (still rejecting 2.8.0) and the
  build dependency moves to `@opencode/plugin@2.7.0`.
- **No runtime or GUI code change is required.** Unpacking and diffing
  `@opencode/plugin` 2.6.7 → 2.7.0 changes only nine files: `dist/host.{js,d.ts}`
  (realpath handling and excluding contract 2.x native TUI manifests from
  Desktop GUI resolution), `dist/promise/adapter.{js,d.ts}` (unload-context
  cleanup and permission callback error preservation), `dist/source.*` (symlink
  reload fixes), and `package.json` (2.7.0 pins). `gui-experimental/` is
  byte-identical (contract 1.23 schema/declarations unchanged), and
  `model.request`, `http.request`, the experimental WebSocket hooks, `retry`,
  session events, storage, RPC, and TUI surfaces keep their 2.6.7 signatures.
  The Desktop manifest stays on contract 1.22 (`server-rpc`) and its version is
  bumped to 0.7.0.
- Runtime behavior, pricing policy, holds, recovery, storage, RPC, and the
  one-server pricing authority are identical to v0.6.0.

### Validation

- Full suite on the checksum-verified isolated OpenCode **2.7.0** CLI
  (`opencode-linux-x64.tar.gz`, SHA-256
  `da3079ad0a80fa2c4c751ac5a14e1d6f7877f2529cbc417a039fe563e7171c60`):
  **151 tests, 0 failures**, including the real fixture, packed-install, shared
  `command` RPC, and real-TUI smoke/client checks; `npm run lint`,
  `npm run typecheck` (including `gui/tsconfig.json` against the 2.7.0 GUI
  declarations), and `npm pack --dry-run` pass. Zero paid provider traffic.
- An isolated 2.7.0 server reports `features.server=true`, `features.tui=true`,
  and `features.gui=true`, resolves the package's `./gui-experimental` export to
  `gui/plugin.toml`, and serves the shared `command` RPC. A second isolated
  server started with `OPENCODE_CLIENT=acp` attributes an unregistered chat to
  `acp` and follows `/offpeak acp off`.

## 0.6.0 - 2026-12-27

### Changed

- **OpenCode 2.6.7 compatibility and the new Desktop GUI format.** OpenCode
  2.6.0 replaced the Electron Desktop with the native Rune app and replaced
  prebuilt Electron `.cjs` GUI bundles with Psychoscript plugin folders
  (`plugin.toml` plus source loaded directly by Desktop). `./gui-experimental`
  now resolves to `./gui/plugin.toml`; `gui/init.ts` implements the settings
  page, `/offpeak` composer command, routed-chat registration, and hold/resume
  toasts against contract 1.22 (`server-rpc` capability, `Server.RpcAsync`,
  `Server.OnEvent`, native `ui.*` nodes). The Vite/Solid GUI build and the
  committed `dist/gui-experimental.cjs` bundle are removed. OpenCode Desktop
  2.6.0+ is now required for the GUI; Desktop 2.6 no longer loads the legacy
  Electron bundle.
- **OpenCode 2.5.x and 2.6.x are admitted.** The declared range is now
  `>=2.0.26 <2.7.0` (validated through 2.6.7), fixing the `<2.5.0` refusal that
  blocked OpenCode 2.5.0/2.5.1 hosts (issue #33). The build dependency moves to
  `@opencode/plugin@2.6.7`.
- **Shared Desktop command RPC.** A `command` RPC method runs the existing
  `src/commands.ts` parser/formatter on the server and returns `{ text }`, so
  the Desktop slash command and TUI share one command implementation. Desktop
  calls it through `Server.RpcAsync` using the session's own server and
  directory.

### Added

- **ACP Protection.** OpenCode's `acp` command sets `OPENCODE_CLIENT=acp` and
  starts a dedicated server for the agent connection. The plugin maps that
  identity to a third client surface, so unregistered ACP sessions (Qt Creator,
  and other ACP clients) follow `defaults.acp` instead of remaining `UNKNOWN`.
  The default is ON, preserving the existing fail-closed behavior;
  `/offpeak acp off` allows verified peak pricing in ACP chats. A `clients-v1`
  document written before this change migrates its missing `acp` field to ON.
- `/offpeak acp on|off`, an `ACP protection` line in `/offpeak status`, and ACP
  labels in the Desktop status helpers.
- `client-set` now accepts all three client names (`cli`, `desktop`, `acp`);
  the merged ACP change had missed the server validation branch.

### Validation

- Full suite on OpenCode **2.6.7**: **151 tests, 0 failures**, including the
  real fixture, packed-install, shared command RPC, and real-TUI checks;
  `npm run lint`, `npm run typecheck` (including `gui/tsconfig.json`), and
  `npm pack --dry-run` pass.
- A live isolated OpenCode 2.6.7 server reported `features.server=true`,
  `features.tui=true`, `features.gui=true` and served the `command` RPC
  through the real `{ input }` / `{ output }` envelope.
- OpenCode **2.5.1** passed the packed real-TUI smoke test, served the
  `command` RPC, and loaded the plugin with `features.server=true` and
  `features.tui=true` (issue #33).
- A live OpenCode **2.6.7** server with `OPENCODE_CLIENT=acp` reported an
  unregistered chat as `ownership: "acp"`, following `defaults.acp`; after
  `/offpeak acp off` the same chat switched to `protection: "OFF"`.

## 0.5.2 - 2026-12-02

### Changed

- **OpenCode 2.4.3 hosts are validated.** OpenCode 2.4.2 and 2.4.3 both landed
  inside the declared `>=2.0.26 <2.5.0` range. The published
  `@opencode/plugin` 2.4.1 → 2.4.3 declarations add only a composer-quote
  wording change, a `submit` button variant, the experimental
  `experimental.space.*` event filter, and newer theme/OpenTUI build
  dependencies. No hook, RPC channel, storage call, or TUI surface this plugin
  uses changed, so the verified range is unchanged and the build dependency
  moves to `@opencode/plugin@2.4.3`.
- Runtime behavior is identical to v0.5.1.

### Validation

- Full suite on OpenCode **2.4.3**: **149 tests, 0 failures**, including
  the real fixture and packed real-TUI checks; lint, typecheck, `npm pack
  --dry-run`, and the committed GUI bundle are unchanged by the SDK bump.
- The real-TUI smoke test loads the installed 2.4.3 CLI, waits for the plugin
  setup log line, and verifies `/offpeak status`.

## 0.5.1 - 2026-11-26

### Fixed

- **Turning protection off now releases a held request even when another
  OpenCode location handled the command.** OpenCode loads one plugin setup per
  project directory, while the typed RPC has no location selector, so
  `/offpeak off`, `/offpeak desktop off`, or `/offpeak chat off` could be
  handled by a different engine than the one holding the request. That engine
  updated storage but could not wake the holder, and the request waited until
  the next off-peak boundary. Every engine now subscribes to a process-wide
  settings-change signal and re-reads both shared documents after a wake, so
  the hold releases immediately.
- **Per-chat overrides are read-merge-written under a process-wide lock.**
  Two locations changing different chats can no longer drop each other's
  override, and `clientStatus`/`status` re-read the override document so a
  command handled elsewhere is visible immediately.
- Recovery delivery also re-reads both documents, so a persisted continuation
  is admitted when protection is switched off through another location.
- An unreadable per-chat override document now forces protection `ON` instead
  of following a possibly-`OFF` global (fail-closed).

## 0.5.0 - 2026-11-25

### Changed

- **The product is now two global switches and one per-chat choice.** CLI
  Protection and Desktop Protection are independent persistent defaults, and
  **This chat** can *follow the global*, *always protect*, or *allow peak*.
  The explicit chat setting wins over either global in both directions, so a
  chat can be protected while its client global is off, or allowed at peak
  while the global is on.
- **`/offpeak on|off` now means "protect this client", not "pause automation".**
  The v0.4.x global `enabled` flag and the `auto`/`queue`/`guard` modes are
  removed from the configuration and the request path. `offpeak.json` is now
  pricing policy only; legacy `enabled`/`mode` fields are accepted and ignored.
- **The queue feature is removed.** `/offpeak queue`, `list`, `cancel`,
  `remove`, `retry`, `resume`, and `run-now` no longer exist. Existing
  `opencode-offpeak/queue-v1` storage is left untouched but is not read,
  executed, or deleted. Interactive holds, same-session recovery, compaction,
  title handling, and the transport guard are unchanged.
- **A chat follows the client that most recently opened it.** The old
  first-client-wins / `ambiguous` fail-closed ownership is replaced by a
  last-opener `owner`; an explicit per-chat setting always wins. Existing
  documents migrate their `ambiguous` entries to the last registrant.
- **The Desktop page is reduced to CLI Protection, Desktop Protection, and
  Off-peak protection for this chat.** Both globals are writable from the page;
  the chat selector, ownership rows, session ID, and command reference were
  removed. The page retries a startup RPC for a few seconds instead of showing
  a permanent error while the server plugin registers.
- The TUI and GUI share the same canonical command grammar:
  `/offpeak status|on|off|chat on|off|auto|cli on|off|desktop on|off`.
  The v0.4.x `protection`, `client`, and `session` forms remain hidden aliases.

### Fixed

- **Desktop settings now visibly affect Desktop chats.** The last-opened
  client owns the default, and the per-chat selector can force either state, so
  a Desktop chat no longer stays protected merely because it was once seen by
  the CLI (or vice versa).
- A chat explicitly set to **Always protect** survives its client global being
  switched off, and **Allow peak** survives the global being switched on.
- `offpeak.json` no longer rejects an existing file that still contains
  `enabled` or `mode`.

### Compatibility

OpenCode CLI `>=2.0.26 <2.5.0`; Desktop GUI 2.3.0+. Validated through OpenCode
2.4.1. The full suite is green after the simplification.

## 0.4.4 - 2026-11-23

### Fixed

- **OpenCode 2.4.1 validation.** The newest 2.4 patch was published during
  the 2.4.0 compatibility pass. The verified range `>=2.0.26 <2.5.0` already
  admitted it; this release records the actual validation and builds against
  the installed `@opencode/plugin@2.4.1` SDK.
- The 2.4.1 SDK diff is additive only: `experimental.automation.create/list/delete`
  and the OpenTUI peer floor returning to 0.8.0. `model.request`,
  `http.request`, the WebSocket hooks, `retry`, session events, storage, RPC,
  and the TUI/GUI surfaces used here are unchanged.
- Full suite on OpenCode **2.4.1**: **176 tests, 0 failures**, including the
  real fixture and packed real-TUI checks; 2.4.0 and 2.3.2 remain covered.

## 0.4.3 - 2026-11-23

### Fixed

- **OpenCode 2.4.0 hosts load the plugin again.** OpenCode 2.4.0 was released
  on 2026-11-23 and the `>=2.0.26 <2.4.0` guard rejected it at startup, so the
  Desktop 2.4.0 server unloaded `opencode-offpeak` entirely. The verified range
  is now `>=2.0.26 <2.5.0`, validated against the real **2.4.0** CLI/TUI and
  the installed `@opencode/plugin@2.4.0` SDK.
- The 2.4.0 SDK keeps `model.request`, `http.request`, the experimental
  WebSocket hooks, `retry`, session events, storage, RPC, and
  `context.keymap.layer()` unchanged. Its additions are background jobs
  (`job.list`), video generation, automations, opt-in GUI icon declarations,
  and composer delivery modes; the plugin uses none of the changed renderer
  surfaces, so no runtime code change was required.
- The build dependency is raised to `@opencode/plugin@2.4.0`; the package
  builds, typechecks, and passes the full suite against that SDK.
- OpenCode 2.4 restores asynchronous plugin loading, so the TUI can paint
  before its TUI plugin registers. The real-TUI smoke test now waits for the
  actual `stage=setup` completion for `opencode-offpeak`; the runtime behavior
  is unchanged, and an early `/offpeak` typed before registration simply needs
  to be entered again. Troubleshooting documents this window.
- **A cancelled hold can no longer be revived by a concurrent protection-off
  wake-up.** The hold loop re-checks its refused state after awaiting config,
  before any commit path. A cancellation that lands during that read now arms
  exactly one transport refusal instead of committing the request. A
  deterministic regression test holds the in-loop read open while the cancel
  and the protection-off wake-up interleave; it fails on the old loop.

Full suite: **176 tests, 0 failures**, plus the real 2.4.0 fixture and TUI
checks. Desktop 2.3.0+ remains the GUI requirement.

## 0.4.2 - 2026-11-23

### Fixed

- **The Desktop GUI bundle is present in a git-tag install.** The documented
  `opencode plugin add git+...#vX.Y.Z` path installed the package without
  `dist/` because that directory was gitignored, so Desktop's
  `exports["./gui-experimental"]` resolved to a missing file. The built
  `dist/gui-experimental.cjs` is now committed (and remains the only committed
  build artifact); server/TUI continue to use the `bun` source condition. CI
  rebuilds the bundle and fails if the committed file differs, preventing drift.
- The release tarball still contains the same bundle; its SHA-256 matches the
  committed file. Full suite: **175 tests, 0 failures**.

## 0.4.1 - 2026-11-23

### Fixed

- **Global defaults stay authoritative across OpenCode locations.** OpenCode
  can load the server plugin once per project/location in the same process.
  Each location had its own engine with an in-memory snapshot of the shared
  `opencode-offpeak/clients-v1` document, so a stale location could persist its
  old defaults during session registration and revert a setting changed in
  another location (observed live: Desktop Protection reverted to OFF after a
  CLI session loaded in a different directory).
- Client-default and ownership writes now read the latest stored document under
  a process-wide lock and apply only the changed field/session; they never write
  a whole stale snapshot. Every protection decision, status read, and client
  status read refreshes the document first. An unreadable document still fails
  closed: both defaults become ON, ownership is cleared, and writes are refused.
- Added a deterministic two-engine test that starts a second location before the
  first changes a default, proves the change is visible to the second engine's
  very next guard, and proves a later stale registration does not overwrite the
  newer value. Full suite: **175 tests, 0 failures**.

## 0.4.0 - 2026-11-23

### Independent protection controls

- **Canonical two-level commands.** `/offpeak protection global on|off`
  changes only the global default of the interface that runs it
  (`client: "cli"` in the TUI, `client: "desktop"` in Desktop).
  `/offpeak protection chat on|off` changes only the current OpenCode session's
  explicit override; `on` restores the session to following that interface's
  global default. `/offpeak status` reports both global defaults, the current
  chat's source, the effective protection, and queue state. The existing
  `/offpeak session` and `/offpeak client` forms remain supported aliases over
  the same persisted state.
- **Desktop slash commands.** The Desktop GUI entrypoint now registers
  `/offpeak` as a native composer slash command through the installed
  `@opencode/plugin/gui` `Command.slash` API. It calls the same shared command
  implementation as the TUI with the Desktop surface and the routed chat's
  session identity; there is no duplicate handler or second protection engine.
- **Two-level Desktop UI.** **Settings > Offpeak** now exposes exactly
  **Desktop Protection** and **Protection for this chat**. The chat switch is
  checked when protection is effective and shows whether the chat follows the
  relevant global default or has an explicit bypass. The CLI default is
  read-only on this page and a Desktop action never writes it.
- **Real Desktop session names.** The chat selector and current-chat rows use
  the canonical OpenCode session title, then the project/repository name, then
  a shortened session ID. The full ID remains visible for troubleshooting.
  Titles follow OpenCode rename events; sessions that were not in the synced
  store are loaded once through the supported session API. Untitled sessions
  show a fallback, never an invented title.
- **Bypass feedback in Desktop.** The GUI subscribes to the existing
  `rpc.opencode-offpeak.hold` and `rpc.opencode-offpeak.resume` events and shows
  the same non-chat toasts as the TUI.

### Queue and safety invariants

- Changing either global default or a chat override wakes existing holds
  through the existing signal and releases a still-waiting verified-peak
  request in place. It never re-sends a request, never duplicates execution,
  never drops or reorders a queue record, and never adopts a queue-owned
  session. Queue tasks keep their task-scoped `/offpeak run-now` authorization.
- Invalid or unreadable client settings still fail closed and refuse writes;
  no bypass is inferred from a storage or API error.

### Compatibility and tests

- Validated against OpenCode **2.3.2** and `@opencode/plugin@2.3.2`; the tested
  CLI range remains `>=2.0.26 <2.4.0` and the Desktop GUI requires 2.3.0+.
- Added deterministic coverage for the shared command grammar, interface-scoped
  global writes, per-chat overrides, status/feedback text, Desktop slash
  commands, hold/resume toasts, real/untitled/renamed session labels, metadata
  loading, and queue changes with waiting work. Full suite: **174 tests, 0
  failures**.

## 0.3.3 - 2026-11-21

### Fixed

- **The Offpeak settings page keeps the current session.** OpenCode clears
  `Sessions.current()` when the route leaves the mounted session screen, which
  is exactly what opening Settings does, so the page rendered "No session
  focused" and the v0.3.2 per-session switch never appeared. The page now
  resolves the session in precedence order: the explicit pick, the mounted
  session, the active tab (`ctx.tabs.list()`), the last routed session, then a
  single open session.
- **A Session selector appears when the choice is ambiguous.** Open sessions on
  the selected server are listed; picking one follows the server that owns it.
  "No session open" is shown only when no shell tab owns a session, and "No
  session open on this server" when sessions exist only on another server.
- **The server default is no longer an arbitrary remote.** The page uses the
  server that owns the resolved session, then the Desktop's own local server,
  then a single-server session set. This removes the intermittent
  "The Offpeak server could not be reached" state caused by selecting an
  unrelated remote first.

Client defaults, the per-session override semantics, and the server-side
storage format are unchanged.

## 0.3.2 - 2026-11-19

### Added

- **Per-session switch in the Desktop settings page.**
  **Settings > Offpeak > Allow peak pricing in this session** writes the same
  explicit override as `/offpeak session off`, through the server that owns the
  routed session. Turning it on permits verified peak-priced requests in that
  session and immediately releases one already held for off-peak; turning it off
  returns the session to its client default. The switch reflects the explicit
  override only, so a Desktop or CLI default that already permits peak pricing
  is never mistaken for a session grant. Neither client default is written.
- `setSessionProtection()` in the GUI connection helper writes
  `session-on`/`session-off` and re-reads the authoritative client status. The
  server's session action returns a message and state only, so the page renders
  the effective protection instead of guessing it.
- `sessionOverrideActive()` distinguishes an explicit override from a client
  default that happens to be OFF.

## 0.3.1 - 2026-11-18

### Compatibility

- **Validated on OpenCode 2.3.2.** The live host moved to 2.3.2 (2.3.1
  and 2.3.2 shipped on 2026-11-18) inside the declared range
  `>=2.0.26 <2.4.0`. The published `@opencode/plugin` declarations differ
  from 2.3.0 only in `experimental.generate` (no `video`) and a
  `codemode` variant of `SessionIdleBackground`; this package uses neither.
  Every hook, RPC channel, storage call, and TUI surface used here keeps its
  2.3.0 signature.
- **Background compaction is covered.** OpenCode 2.3.1 enables
  `compaction.background` by default. A background summary prepares the same
  `compaction` model request as a foreground compaction, so the pre-model hold
  and the outbound transport guard apply unchanged. A new real-server test
  proves a compact request at peak sends zero provider requests and exactly
  one at the boundary.
- `@opencode/plugin` is now `2.3.2` for the build and declarations. No runtime
  behavior changed.

### Tests

- The real-server integration tests now report the actual host version in
  their names instead of a hardcoded `2.3.0`, and the fixture provider returns
  a template-shaped summary for compaction prompts so a compaction settles in
  one request.

## 0.3.0 - 2026-11-17

### Independent CLI and Desktop protection

- **Two persistent client defaults.** `/offpeak client` shows `cli` and
  `desktop` defaults; `/offpeak client cli on|off` and
  `/offpeak client desktop on|off` change one field each. Both initialize to ON
  for existing installations, and changing one never writes the other.
- **Native Desktop GUI.** `./gui-experimental` is built with the official
  `@opencode/plugin/gui/vite` preset from `src/gui.tsx` into one prebuilt
  `dist/gui-experimental.cjs`. It adds a Settings page with the Desktop switch,
  the read-only CLI default, the current session's ownership and effective
  protection, and explicit remote-server errors. It never updates the CLI
  setting.
- **Supported client identification.** The server request hooks have no client
  identity. The TUI registers routed sessions as `cli` through its connected
  server's typed RPC; the GUI registers routed sessions as `desktop` through
  `SessionRef.server.client` (never an assumed local sidecar). Registration is
  additive and idempotent. A session observed by both clients is `ambiguous`
  and stays protected; an unregistered session is `UNKNOWN` and stays
  protected. No IP/User-Agent/environment guess, heartbeat, lease, polling
  loop, second server, database, queue, or scheduler is added.
- **Fail-closed first-request behavior.** A brand-new Desktop draft has no
  supported pre-submit hook, so its first peak request may race registration;
  the server holds that unknown request and never sends it unprotected. It is
  released when Desktop ownership arrives and the Desktop default is OFF.
  Headless `opencode run` remains unknown and protected.
- **State and migration.** A minimal `opencode-offpeak/clients-v1` document
  stores both defaults and per-session ownership. It survives plugin reloads
  and server restarts; `session.deleted` and bounded lazy cleanup remove
  ownership. `/offpeak session on|off` and `/offpeak on|off` keep their existing
  meanings and precedence.

### Packaging and compatibility

- `@opencode/plugin` is now `2.3.0` so the GUI SDK and Vite preset are
  available. The declared runtime range remains `>=2.0.26 <2.4.0`; the
  server/TUI surfaces used are unchanged.
- Added `vite`, `vite-plugin-solid`, and the `solid-js` peer dependency; the
  GUI bundle keeps `effect`, `@opencode/plugin/gui`, `solid-js`, and other app
  modules external as required by the Desktop host.
- New deterministic tests cover independent settings, cross-effect isolation,
  session overrides, migration, reload/restart persistence, deletion cleanup,
  shared/unknown fail-closed behavior, GUI RPC targeting, packaged-GUI loading,
  and the global/queue invariants. A real OpenCode 2.3.0 fixture proves 0
  provider requests for a protected client until the boundary and exactly 1
  for an unprotected client; a real TUI test proves CLI registration and the
  independent Desktop switch.

## 0.2.2 - 2026-11-16

### Compatibility

- **OpenCode `>=2.0.26 <2.4.0`.** The live host runs **2.3.0**, which the
  previous `<2.3.0` guard rejected before any hook or command was registered, so
  peak-price blocking was completely absent on that host. The range is widened
  only after the packed plugin loads and runs `/offpeak status` in the real
  2.3.0 TUI, the full deterministic suite passes, and the same packed suite
  still loads on a real **2.0.26** binary. The minimum stays at 2.0.26.
- **Why 2.3 is safe for this plugin.** `context.app.version` is still a string.
  The `@opencode/plugin@2.3.0` declarations keep every surface this package
  uses (`model.request`, `http.request`, the experimental WebSocket hooks,
  `retry`, session events, storage, RPC, and the TUI keymap/toast/data/
  router/tabs/client APIs) and only add new ones (`session.fork`,
  `experimental.model.resolve`, `experimental.idle`, artifacts, credentials,
  session instructions, event type filters). `dist/tui` is byte-identical to
  2.0.26. The plugin defines no custom renderables, so the OpenTUI 0.7/0.8
  changes do not apply.
- **2.3 stops `rpc.call` from waiting for plugin load.** A command issued in the
  first moments of startup can precede server-side registration. The command is
  provided by the TUI entrypoint and normal interactive use happens after
  reconciliation, so no retry loop was added; this is recorded as a residual
  risk in `DECISIONS.md`.

### Changed

- The source typechecks against both the pinned `@opencode/plugin@2.0.26` and a
  scratch `@opencode/plugin@2.3.0` install. The runtime dependency stays at the
  minimum supported host.

### Evidence

- 135 deterministic tests, `npm run lint`, `npm run typecheck`, and a
  reproducible `npm pack`.
- Packed-plugin real-TUI load and `/offpeak status` on OpenCode **2.3.0** and on
  the minimum **2.0.26**.
- Live behavioural proof on 2.3.0 with a local fixture provider (zero paid
  traffic): a simulated PEAK window held the request with zero provider
  requests, then released it once at the boundary in the same session.
- Live install pinned to `v0.2.2`; `/api/plugin` reports both server and TUI
  entrypoints active.

## 0.2.1 - 2026-11-09

### Compatibility

- **OpenCode `>=2.0.26 <2.3.0`.** The live host runs **2.2.6**, which the
  previous `<2.2.0` guard rejected before any hook or command was registered;
  peak-price blocking was therefore completely absent on that host. The range
  is widened only after the packed plugin loads and runs `/offpeak status` in
  the real 2.2.6 TUI, the full deterministic suite passes, and the same packed
  suite still loads on a real **2.0.26** binary. The minimum stays at 2.0.26.
- **Why 2.2 is safe for this plugin.** `context.app.version` remains a string,
  and the plugin uses only unchanged surfaces (`model.request`, HTTP and
  experimental WebSocket hooks, `retry`, session events, storage, RPC, and the
  TUI keymap/toast/data/router/tabs/client APIs). It defines no custom
  renderables, so the OpenTUI 0.7/0.8 changes do not apply. OpenCode 2.2.3's
  `integration.use` → `plugin.use` managed-policy split was checked separately;
  it is an operator policy surface, not a plugin API break.

### Fixed

- The compatibility error no longer tells the operator to run
  `opencode upgrade`. That advice was wrong for a too-new host: upgrading is
  what triggered the load failure. The message now points at a release inside
  the supported range or a matching `opencode-offpeak` update.
- The hard-coded compatibility assertions now accept `2.2.0` through `2.2.6`
  and reject the new `2.3.0` ceiling boundary, instead of asserting that
  `2.2.0` is unsupported.

### Evidence

- 135 deterministic tests (134 prior + the explicit no-upgrade-advice guard),
  `npm run lint`, `npm run typecheck`, and a reproducible `npm pack`.
- Packed-plugin real-TUI load and `/offpeak status` on OpenCode **2.2.6**;
  packed-plugin real-TUI load and `/offpeak status` on the minimum **2.0.26**.
- Live behavioural proof with a local fixture provider (zero paid traffic): a
  simulated PEAK window held the request with zero provider requests, then
  released it once at the boundary in the same session.
- Live install pinned to `v0.2.1`; `/api/plugin` reports both server and TUI
  entrypoints active.
- Thanks to @jasontally for PR #17, which proposed the same widening direction
  and independently reported the 2.2.5 problem. Its CI never executed, it
  predated 2.2.6, and it left hard-coded assertions and release metadata
  incomplete, so this release reproduces the validation independently rather
  than merging that branch.

## 0.2.0 - 2026-10-23

### Added

- **Read-only `pricing` RPC.** `{ providerID, modelID }` returns
  `{ state, allowed, policyID?, nextTransition?, reason? }` from the same
  `evaluatePricing` used by the guards, with no queue, hold, timer, provider
  request, or persisted-state side effect. It is the canonical PEAK/OFF_PEAK
  source for `opencode-free-first` `freeUsageMode: "peak-only"`, which needs no
  copy of the weekly windows or Chinese holiday calendar.

### Compatibility

- **OpenCode `>=2.0.26 <2.2.0`**, validated against the current production
  **2.1.3** binary. Root cause of the live load failure was the package's
  deliberately narrow `<2.1.0` version guard, not a removed hook: OpenCode 2.1's
  breaking session-schema change (`providerState` → `native`) is not used by
  this plugin, and `model.request`, the HTTP/WebSocket guards, `retry`, session
  events, RPC, and both entrypoints behave as before. The real TUI smoke test now
  loads the packed plugin and runs `/offpeak status` on 2.1.3; the full
  deterministic suite passes.

### Tests

- 134 deterministic tests, including a real OpenCode 2.1.3 TUI load and
  `/offpeak status`, the packed-install manifest contract, and the new pricing
  RPC (canonical PEAK answer, policy id, next transition, input validation).

## 0.1.10 - 2026-10-16

- **Session-scoped off-peak protection (`/offpeak session on|off`).** One interactive session can now deliberately run through a peak window while every other session stays protected. `/offpeak session off` disables off-peak protection for the current session only: its verified peak-priced requests (primary, compaction, title, and generate alike) run immediately, and a request it already has waiting for off-peak is released on the spot through the existing engine signal — no `continue` prompt, no re-sent message, no duplicate provider call, no polling loop. `/offpeak session on` restores normal waiting. The default is ON for every session, and only explicit overrides are stored.
- **Session identification uses OpenCode's supported TUI command context**, never a typed-in session ID and never a private UI internal: the focused route first, then the active session tab. On the home screen (no focused session) the command refuses with a clear message.
- **Persistent until changed; no timer.** The override lives in OpenCode plugin storage (`opencode-offpeak/session-overrides-v1`) and survives TUI restarts, plugin reloads, and full server restarts. OpenCode's supported `session.deleted` event reaps it, and old entries for sessions that no longer exist are removed by bounded lazy cleanup on start-up, session commands, and status reads — never by a periodic loop, and never for a session that still exists.
- **Verified PEAK only.** The override authorizes exactly the requests that evaluate `PEAK` under a verified policy; `UNKNOWN` models and invalid configuration still fail closed, and `OFF_PEAK`, `FLAT`, and `UNTRACKED` behavior is unchanged. It never applies to queue-owned sessions: background tasks keep their own semantics, and `/offpeak run-now <task-id>` remains the task-scoped authorization.
- **Waiting work and pending recovery proceed immediately where semantically safe.** A held primary/compaction/title/generate request of the overridden session is committed by re-reading the override in the hold loop; a lost hold's persisted recovery (deferred primary, retry-failure, pending title, pending compaction) is delivered on the spot, preserving the v0.1.9 order (compaction → primary → title) and at-most-once delivery. Other sessions' recovery entries are never touched.
- **Settled work is never recalled or resurrected.** A committed dispatch and a cancelled/refused hold (`cancelHold`) are unaffected by protection changes; switching protection back on never interrupts an in-flight provider request and the next peak request waits normally again.
- **Precedence is explicit.** `/offpeak session off` is an explicit, session-scoped authorization for verified peak inference, newer and more specific than the global automation state: it applies in `auto`, `queue`, and `guard` modes and while the plugin is globally OFF, for that one session only. `/offpeak off` itself is unchanged and remains passive: it pauses all automation, starts nothing, releases nothing, blocks every session that was not explicitly switched off, and blocks every task.
- **Status.** `/offpeak status` shows `Session protection: ON|OFF` for the current session, and while peak is active with protection off it renders `Pricing: PEAK` / `Requests: ALLOWED (session override)` instead of pretending pricing is off-peak.
- Evidence: 134/134 tests (`npm run lint`, `npm run typecheck`, `npm test`) — all 115 prior tests unchanged, plus 19 new deterministic cases covering default-on, the switch itself, current-session identity, persistence across reload/restart, held-request wake with exactly one provider call, multi-session isolation, queue-task separation, queue/guard mode behavior, global-OFF precedence, recovery classes and ordering, cancelHold/refusal interaction, committed-race behavior, compaction regression, and stale-state cleanup. Real OpenCode 2.0.30 TUI + local fixture runs (zero paid traffic) prove: hold → `/offpeak session off` → immediate release in the same session with exactly one provider request before the boundary; a second session remaining held while the first was overridden; `/offpeak session on` → the next request waits again; the override surviving `opencode reload` and a full server restart; and compaction running immediately under the override with no pending-compaction marker while compact-first behavior is unchanged with protection on.

## 0.1.9 - 2026-10-16

- **A compaction held for peak pricing is no longer lost when its hold dies.** Manual compact-first is a normal workflow: compact the session, then send the next prompt. During PEAK that compaction waits at the pre-model hook like any other request — but its hold was memory-only, so a plugin reload, a server restart, or the inactivity sweep ended it with a terminal failed compaction and, worse, left the prompt queued behind it stranded: nothing resumed at off-peak and the compaction never ran. A held compaction now persists a semantic `pending-compaction` recovery entry (with `origin: "pending-compaction"`; the raw provider request is never replayed). As soon as the recovered session is settled and idle, the plugin admits OpenCode's own compaction again; the runner keeps a pending compaction ahead of queued prompts so compact-first order survives, and the re-triggered request holds at the pre-model guard through the peak window exactly like the original. A user cancel clears the marker; inactivity and supersede keep it.
- **Recovery classes are independently owned.** A session can carry a primary `deferred`, a `pending-title` and a `pending-compaction` entry at the same time. Each `model.request` hold supersedes only its own class, and each transport-guard class (`title`, `compaction`, `primary`) removes only its own entry — a compact request can no longer clear a primary deferral or a pending title, and a `generate` request clears nothing. At the allowed window the pending compaction is admitted first, then primary continuations, then title markers, so the native compact-first order is preserved. `/offpeak status` reports `compactionRecoveryWaiting`.
- **Recovery cannot race a live execution into a duplicate.** `session.outcome` only updates at settlement, so a still-running turn reports its previous outcome; the engine now tracks live holds and the execution state from OpenCode's own `session.execution.*` events, and recovery delivery waits while either owns the session. A boundary release and a recovery admission can no longer both fire for one request (previously reachable with a stale failed outcome), and every delivery is still at-most-once.
- Evidence: 115/115 tests (99 existing + 7 cancellation tests from v0.1.7/0.1.8 + new deterministic pending-compaction coverage: the exact compact-first-then-prompt workflow, reload and restart recovery, interrupt semantics, coexistence of all three recovery classes, no class clobbering, at-most-once delivery, ordering, and the live-hold/no-duplicate guard). Real OpenCode 2.0.30 runs with a local fixture provider: compact-first through a peak window completes exactly once with the prompt behind it and zero peak-priced traffic; the same workflow with a full server restart recovers the compaction, runs it before the prompt, and completes with clean recovery state (the same harness against v0.1.8 loses the compaction and duplicates the queued prompt's continuation).

## 0.1.8 - 2026-10-16

- **A session can hold several requests at once, and cancelling cancels all of them.** OpenCode prepares auxiliary requests (the automatic title, generate, compaction) concurrently with the agent loop, so one session can have more than one request parked. The held-request bookkeeping is now per request rather than per session: `cancelHold` cancels every request of that session that is still waiting, each gets its own one-shot refusal at the transport boundary, and none can be left behind to dispatch at the next allowed window. A refusal is matched by provider, model, and request kind, and only a fresh request *of the same kind* supersedes an un-consumed refusal.
- Evidence: 107 tests pass, including a new case with a held primary request and a held title request cancelled together, each refusal consumed independently.
- Found while verifying the consuming plugin end to end: the title request and the prompt were both parked, only the newest hold was cancellable, and the title's hold could still have dispatched paid work at the window.

## 0.1.7 - 2026-10-16

- **Generic hold cancellation (`cancelHold`).** A held request can now be cancelled by whoever owns the routing decision that made it obsolete, through one new RPC method on the existing `opencode-offpeak` channel: input `{ sessionID, reason? }`, output `{ cancelled, state, model? }`. It is generic infrastructure — the plugin learns nothing about the caller — and it removes the need for a session interruption: no `session.interrupt`, no synthetic continuation prompt, no lost turn. `cancelled: true` means the hold lost the race and the request will be refused; `state: "committed"` means the dispatch decision had already been taken and the caller must wait for the next safe boundary; `state: "none"` means nothing was parked.
- **A cancelled request is refused, never sent.** OpenCode's plugin API has no typed failure channel for model requests (a hook that throws fails the whole execution), so the only supported way to hand the decision back to OpenCode is a transport failure. The hold loop therefore returns, and a one-shot refusal at `http.request` / `experimental.ws.handshake` replaces the outgoing request with a minimal placeholder aimed at a closed loopback endpoint (`127.0.0.1:1`, marker header `x-opencode-offpeak-refused`): no credentials, no provider headers, no user data, no body, and no reachable service. OpenCode classifies a retryable transport failure, and its own retry policy decides what happens next — so the same execution can continue on another route with no interruption. A refused placeholder is never re-evaluated by the pricing guard, so it cannot be held again.
- **One authoritative race outcome.** The hold state is a single synchronous transition: a hold in `holding` may be cancelled, a hold that has committed the allowed decision reports `committed` and is never cancelled. Both cannot happen, and no timing assumption is involved.
- **A refused attempt is not a provider failure.** The retry recovery added in v0.1.3 stays out of the way for a refusal this plugin itself produced: it does not register a recovery continuation for it, so the caller's resumed work cannot be duplicated.
- `/offpeak status` reports `interactiveHolds`, `armedRefusals`, `cancelledHolds`, and `refusedRequests`; a refused hold emits the ordinary `resume` event so the UI stops showing it as waiting.
- Evidence: 106 tests pass (`npm run lint`, `npm run typecheck`, `npm test`), including cancellation of a parked request (refusal armed, consumed exactly once, never dispatched), refusals that never leak onto another request, refusal expiry and supersession by a fresh hold, the committed-race result, queue-owned holds staying untouched, and the retry-recovery suppression. The consuming plugin verifies the same flow end to end against the real CLI, including a headless run that stays attached and prints the resumed result.

## 0.1.6 - 2026-10-15

- **Direct DeepSeek API support.** OpenCode exposes the direct DeepSeek API as provider `deepseek` with models `deepseek-flash` and `deepseek-v4-pro` (verified against the live 2.0.27 registry). A second built-in policy, `deepseek-api`, covers exactly those two model IDs plus the legacy aliases the provider's pricing page still accepts and bills at the Flash price (`deepseek-v4-flash`, `deepseek-v4-flash-vision-exp`). It uses the same verified weekly windows (01:00–04:00 and 06:00–10:00 UTC, Monday–Friday), the same shared Chinese public-holiday calendar data, and the same schedule evaluator as the Go policy. There is deliberately **no `deepseek-*` wildcard**: a future model that is not in the verified list stays `UNKNOWN` and fails closed with an actionable message ("not in the verified off-peak pricing policy for this release — update opencode-offpeak or add a verified custom policy").
- **Newly shipped built-in policies reach existing installs.** When a stored `offpeak.json` contains only unmodified copies of the shipped built-in policies (the state a first `/offpeak on|off` persists), missing built-in policies are appended at read time, so an existing installation gains the direct-DeepSeek policy without editing the file. As soon as anything is customized, the stored set is authoritative and nothing is added.
- **OpenCode Zen is documented, not simulated.** Zen (provider `opencode`) publishes one all-hours price per model with no peak/off-peak tiers, so the plugin deliberately installs no policy for it: requests are never delayed or blocked, and a new Zen model can never be blocked because a DeepSeek policy exists elsewhere. `pricingState` now reports flat-priced models as a distinct `FLAT` state (never waits, no transition), and the status output adds a verified provider note for Zen ("no policy needed: …"). The Zen fact (source and verification date) is recorded in `src/policy.ts` and documented in the README support matrix.
- **Immediate, non-chat feedback while a primary request is held.** When an interactive primary request enters a PEAK hold, the server emits one `rpc.opencode-offpeak.hold` event with the next allowed transition, formatted in the configured display time zone ("Peak pricing active — request held until 08:00 Asia/Bangkok. It will resume automatically in this session."). On release, or when a persisted recovery continues the session, one `rpc.opencode-offpeak.resume` event follows ("Off-peak pricing started…"). Notifications are rendered by the TUI entrypoint as toasts via OpenCode's own event stream — never as chat or model context, never in headless output. Auxiliary title/compaction/generate holds are silent, queue-owned sessions keep their existing queue/status semantics, a user cancel produces no release notification, and a hold announces only from the instance that created it, so a reload or restart cannot produce duplicates.
- **`/offpeak status` vocabulary.** The status output distinguishes `PEAK` (blocked/waiting), `OFF_PEAK` (allowed now), `FLAT` (flat all-hours price; never waits, no transition), `UNTRACKED` (no policy, explained for verified flat providers) and `UNKNOWN` (no verified policy for this model; blocked).
- Tests: 99 pass (`npm run lint`, `npm run typecheck`, `npm test`), including new provider coverage (direct DeepSeek windows, weekends and holidays, legacy aliases, unknown models failing closed, provider isolation), Zen pass-through for current and hypothetical new models, the `FLAT` state, hold/resume notification semantics (exactly one per hold, silence for auxiliary kinds, no notification after cancel, continuation notifications, no duplicates across reloads, queue-owned silence), read-time adoption of newly shipped built-in policies, and the compact display-zone formatter. Real OpenCode 2.0.27 validation with a local fixture provider covers the Go TUI toast lifecycle and status output, the direct DeepSeek hold/release with exact SSE notification counts, Zen never waiting, title generation, and reload/restart without duplicate notifications.

## 0.1.5 - 2026-10-15

- Automatic chat titles work again. OpenCode prepares automatic naming as a separate `title` model request that uses the provider's *small* model — for `opencode-go` that is `gpt-6-luna` — while the built-in policy only listed the DeepSeek models, so every title request was an `UNKNOWN` configured-provider model and failed closed at all hours. Titles stopped being generated when the plugin was installed, independent of peak pricing. The policy schema now supports `flatModels`: explicit, vendor-documented patterns for models with a single all-hours price (the Go pricing table lists peak/off-peak tiers only for the DeepSeek models). Flat models are `OFF_PEAK` at every hour, are never held or blocked, and cannot create peak-priced traffic; `models` takes precedence if a pattern matches both, and any unmatched model still fails closed. The built-in `deepseek-opencode-go` policy declares the provider's documented flat models, and an unmodified stored copy of the built-in policy adopts that list at read time.
- A held `title` request now persists a semantic `pending-title` recovery instead of being lost with the in-memory hold. A session can hold a primary continuation and a pending-title marker at the same time (v0.1.4 kept only one recovery entry per session, so a held title could shadow a primary deferral). At the allowed window the marker is delivered as a check, never a replay: a session that already has a title — generated by OpenCode or renamed by the user — clears the marker without any request, and a session that still needs one is left to OpenCode's own generation, which every interruption path (inactivity, supersede, shutdown, reload) re-triggers through the same input promotion that continues the session. `/offpeak status` reports pending markers as `titleRecoveryWaiting`.
- Recovery never mutates a session's title. OpenCode 2.0.27 exposes no plugin-facing regeneration call, and the plugin host's `session.update({ title: "" })` is not the HTTP API's regeneration — it renames the session to an empty title. The pending-title delivery therefore sends nothing of its own; a manual rename or a title generated by another process is never overwritten, and a title is never generated twice.
- The transport guard now receives the request kind and removes only the recovery class that belongs to the request that is actually crossing: a released `title` request clears a pending title, a released primary request clears a primary continuation, and neither can clear the other.
- Added deterministic regression coverage for flat-model pricing (allowed at every hour including peak windows, DeepSeek windows unchanged, overlap precedence, ambiguous and invalid lists failing closed), the pending-title marker (persistence across reload, manual-rename and already-titled safety, exact creation-time fallback still meaning untitled, child and unknown sessions, user cancel versus inactivity, at-most-once semantics across multiple reloads, coexistence with a primary deferral), and read-time adoption of the flat model list by an unmodified stored policy.

## 0.1.4 - 2026-10-14

- Peak waiting moved before the provider attempt. A normal interactive request (and a queue-owned auto task) that reaches peak pricing is now deferred at OpenCode v2's `model.request` hook, which runs while the request is being prepared and before the provider attempt (and its response-header timeout) exists.
- This removes the `Timed out waiting for response headers` failure for requests submitted during peak: no provider attempt is open for hours, no retry is required as the waiting mechanism, and the same session continues the same turn at the next off-peak transition with no synthetic continuation prompt.
- The HTTP/WebSocket transport guard remains the final hard barrier: no provider request can cross a blocked pricing window, and `queue`/`guard`/OFF behavior is unchanged (handled exactly as before by the transport guard).
- Requests that start during off-peak and cross into peak keep the v0.1.3 retry-veto recovery (retryable failure during peak → persisted same-session continuation at the boundary).
- A held primary interactive request persists a deferral while it waits and removes it on normal release, so a plugin reload or server restart during peak still delivers exactly one same-session continuation once the allowed window arrives.
- New safety net: OpenCode's `session.execution.interrupted` events are handled with origin-aware semantics. An `inactivity` interrupt of a deferred session keeps the deferral and continues the same session at the next allowed window; a `user` interrupt clears a deferral and aborts the hold; `superseded`/`shutdown` abort the hold and let the session's own recovery own the outcome.
- The built-in `deepseek-opencode-go` policy now treats Chinese statutory public holidays as full-day OFF_PEAK. The policy model supports explicit full-day OFF_PEAK exception calendars (year, dates, source URL, verification date, description), evaluated on the calendar's own time zone and overriding every weekday peak window. The 2026 China calendar from the State Council notice ships in `src/holidays.ts`; weekend make-up workdays stay OFF_PEAK; years without a calendar keep the deterministic weekly schedule; `nextTransition` skips holiday peak windows.
- Added deterministic regression coverage for the pre-model deferral (release at the scheduled boundary, zero provider traffic), passivity outside `auto`/ON/peak, untracked/unknown handling, the queue-owned deferral, deferral persistence across reload, user/inactivity/shutdown interrupts, and the full 2026 holiday calendar (periods, make-up workdays, adjacent days, `nextTransition`, calendar time zone, unknown years, validation).

## 0.1.3 - 2026-10-13

- Retryable provider/network failures that happen after peak pricing begins no longer lose the work. The plugin registers OpenCode v2's supported `retry` hook and vetoes retries while pricing is blocked (`decision = { retry: false }`), so no retry attempt reaches the provider during peak.
- A queue-owned `auto` task that fails retryably during peak moves to `WAITING_OFFPEAK` (not `FAILED`), keeps its session ID, and continues the same session at the next off-peak transition with the safe continuation prompt.
- A normal interactive session that fails retryably during peak is recorded with minimal recovery metadata in OpenCode plugin storage and continues the same session the same way. `/offpeak status` reports it as `Recovery: N session(s) waiting for off-peak`.
- Non-retryable failures still end as `FAILED`/error; retryable failures while pricing is allowed keep OpenCode's normal retry behavior; OFF, `queue`, and `guard` modes are unchanged. The continuation never replays the failed provider request, never creates a new session, and never duplicates the user prompt.
- Added deterministic regression coverage for the retry veto, the task transition to `WAITING_OFFPEAK`, the interactive recovery and its single delivery, location-scoped persistence across restart, supersede-on-new-request, non-retryable failures, OFF/queue/guard passivity, UNTRACKED/UNKNOWN pass-through, and the override case.

## 0.1.2 - 2026-10-12

- Normal interactive OpenCode requests now wait at the pricing boundary in `auto` mode instead of being discarded. The same request and session proceed automatically at the policy's next off-peak transition, with no second message, no duplicate prompt, no new session, and zero provider traffic while pricing is blocked.
- The interactive hold uses the existing shared signal and one boundary timer (`nextTransition`); it adds no daemon, scheduler, database, or polling loop, and fails closed if the plugin shuts down while a request is waiting.
- `/offpeak status` reports held interactive requests (`Interactive: N request(s) waiting for off-peak`).
- `queue`/`guard` modes still block interactive peak requests immediately, and OFF stays passive: it never releases a held request and remains no price override.
- Added deterministic manual-clock regression tests for the interactive hold, boundary release, single release, same-session preservation, OFF passivity, fail-closed shutdown, UNKNOWN/UNTRACKED handling, and unchanged queue-owned auto resume.

## 0.1.1 - 2026-10-11

- Both entrypoints now declare and enforce the tested OpenCode support range `>=2.0.26 <2.1.0` through `engines.opencode` plus a startup compatibility check. Unsupported hosts fail with an actionable version error instead of the confusing `Keymap.Provider is missing` runtime failure.
- The TUI entrypoint uses the documented `Plugin.define(...)` form and registers `/offpeak` through `context.keymap.layer(...)` on the supported host API.
- Added `/offpeak remove <task-id>` for deleting terminal (`COMPLETED`, `FAILED`, `CANCELLED`) tasks from the queue; active tasks must be cancelled first.
- Added regression coverage for the manifest compatibility declaration, TUI export resolution, entrypoint shape, server/TUI separation, clean packed-install loading, compatibility enforcement, and a real OpenCode v2 TUI smoke test that exercises `/offpeak status`.

## 0.1.0 - 2026-10-09

- Initial OpenCode CLI v2 server and TUI plugin package.
- Persistent task queue, ON/OFF control, DeepSeek/OpenCode Go pricing guard, automatic same-session pause/resume, and task-scoped 15-minute override.
- Fail-closed recovery for ambiguous `RUNNING` tasks after a server restart.
