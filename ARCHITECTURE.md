# Architecture

`opencode-offpeak` is one npm package with three OpenCode v2 entrypoints:

- `./server` owns pricing evaluation, request holds, recovery, client globals,
  per-chat settings, and OpenCode plugin-storage state. It is the single
  authority for every pricing decision.
- `./tui` registers `/offpeak`, registers the routed CLI chat's origin through
  typed RPC, and renders hold/resume toasts.
- `./gui-experimental` resolves to the Desktop Psychoscript folder
  (`gui/plugin.toml` + `gui/init.ts`, contract 1.22, `server-rpc` capability).
  OpenCode Desktop 2.6 loads that folder directly; there is no prebuilt
  Electron CommonJS bundle. The window half contributes the native settings
  page, the same `/offpeak` grammar as a composer slash command, a
  session-registration observer, and hold/resume toasts. It calls
  `Server.RpcAsync` on the selected chat's server and never initializes the
  server engine. Only files inside `gui/` are read by Desktop, so the folder is
  self-contained.

There is no installation-wide enable switch, no execution mode, no background
task queue, no daemon, database, scheduler, or provider proxy. OpenCode owns
sessions, model/provider selection, permissions, tools, transcript, and project
context.

## User model

Three persistent client globals and one per-chat setting:

| State | Effect |
|---|---|
| CLI global `ON` | CLI chats wait for off-peak unless a chat overrides |
| Desktop global `ON` | Desktop chats wait for off-peak unless a chat overrides |
| ACP global `ON` | ACP chats wait for off-peak unless a chat overrides |
| Chat `follow global` | follows the client that most recently opened the chat |
| Chat `always protect` | waits at peak even when its client global is `OFF` |
| Chat `allow peak` | runs at verified peak prices even when its global is `ON` |

Defaults are `ON` for all three clients and `follow global` for every chat. A
chat with neither a client registration nor a known process surface stays
protected (fail-closed). Invalid configuration and `UNKNOWN` pricing always
fail closed, including for an `allow peak` chat.

## Client identification

The server's request hooks expose the session ID but no client identity, so
each client extension observes the chat through its supported lifecycle API and
registers that observation with the server that owns the chat:

- TUI: `context.client.rpc(...)` registers the routed/active session as `cli`.
- GUI: `Sessions.Routed()` and `Sessions.RoutedChanged` observe the routed
  Desktop chat; the window half calls `Server.RpcAsync` with explicit
  `{ server, directory }` options so the registration reaches the session's own
  server, remote included. It remembers the last routed chat while Settings is
  open, using `Sessions.Get`, `Sessions.Open`, and active tab metadata to target
  the same server from the settings page.
- ACP: OpenCode's `acp` command sets `OPENCODE_CLIENT=acp` and starts a
  dedicated server for the agent connection. The plugin reads that identity as
  `context.app.name === "acp"` and uses it as the process surface for every
  unregistered session in that server. There is no ACP client extension to
  register a chat.

Registration is idempotent and additive. The most recent client becomes the
chat's `owner`; opening an existing chat in another client updates the owner,
so the switch in the client the user is actually using takes effect. An
explicit per-chat setting is unaffected by ownership, and an explicit client
registration wins over the ACP process surface. A headless `opencode run` has no
known process surface and remains `UNKNOWN`.

## Request path

The server registers `model.request`, `http.request`,
`experimental.ws.handshake`, `experimental.ws.send`, and `retry`.

1. `model.request` runs while OpenCode prepares every model request (primary,
   compaction, title, generate), before any provider attempt exists.
2. The plugin evaluates the configured pricing policy with its stored clock and
   timezone.
3. `UNTRACKED` providers pass. `UNKNOWN` models throw a fail-closed
   `PricingBlockedError`. `OFF_PEAK` and `FLAT` pass. `PEAK` passes only when the
   chat's effective protection is `OFF`.
4. Otherwise the request is held. No provider traffic is sent. A primary request
   emits one hold notification; auxiliary title/compaction/generate holds are
   silent.
5. The hold re-evaluates on the shared signal, on the policy's next transition,
   and when any global or chat setting changes. If protection becomes `OFF` or
   pricing becomes allowed, the same request continues in the same session.
6. The transport hooks remain the final hard barrier immediately before an HTTP
   request or WebSocket frame. They re-check the same decision and fail closed.

A primary pre-model hold persists a `deferred` recovery marker. If the plugin
reloads or the server restarts, the marker is delivered as one same-session
continuation at the allowed window. A lost compaction hold persists a
`pending-compaction` marker and re-admits OpenCode's own compaction; a lost title
hold persists a `pending-title` marker and only verifies the title, never
overwrites it. A user cancel clears pending work; an inactivity or shutdown
interrupt keeps it.

A retryable provider/network failure that crosses into peak is vetoed
(`decision.retry = false`) and recorded as a `retry-failure` recovery instead of
retrying into the provider. Non-retryable failures keep OpenCode's normal
outcome. A chat with effective protection `OFF` keeps OpenCode's normal retry
behavior.

## Held-request cancellation and RPC

`cancelHold { sessionID }` lets a caller that owns a routing decision cancel a
parked request without interrupting the session. The hold settles once:
`committed` (dispatch won), `refused` (cancellation won), or `none`. A refused
request is replaced at the transport boundary with a credential-free placeholder
aimed at a closed loopback endpoint carrying only the marker header
`x-opencode-offpeak-refused`; OpenCode sees a retryable transport failure and its
own retry policy decides what happens next. The refusal is not treated as a
provider failure, so the plugin does not register its own continuation for it.

`pricing { providerID, modelID }` is the read-only canonical classification for
other plugins (for example `opencode-free-first` `peak-only`). It has no queue,
hold, timer, or persistence side effect.

`command { input, surface, sessionID?, providerID?, modelID? }` runs the same
`/offpeak` parser and formatter as the TUI on the server and returns
`{ text }`. The Desktop GUI calls this method so the command grammar and
protection policy exist in one place. `control` exposes the client/chat actions,
and hold/resume notifications are published as `rpc.opencode-offpeak.hold` and
`rpc.opencode-offpeak.resume` events on OpenCode's event stream. The TUI and
Desktop post them as non-chat toasts; they never enter the session, the model
context, or headless output.

## State and persistence

- `offpeak.json` — pricing policy only: `schemaVersion`, `displayTimeZone`, and
  optional `policies`. `enabled` and `mode` from v0.4.x are accepted and ignored.
- `opencode-offpeak/clients-v1` — `defaults {cli, desktop, acp}` and per-chat
  `{clients, owner, updatedAt}`. A document written before the ACP surface
  migrates its missing `acp` field to `on`.
- `opencode-offpeak/session-overrides-v1` — explicit per-chat `on`/`off` only.
  Absence means follow-global.
- `opencode-offpeak/recovery-v1` — same-session recovery markers, scoped by
  plugin location.
- `opencode-offpeak/queue-v1` — legacy v0.4.x queue records. Not read, executed,
  or deleted by v0.5.0.

All documents are versioned JSON in OpenCode plugin storage. Client and chat
writes read the latest document under a process-wide lock and apply only their
own delta, so a stale OpenCode location cannot revert another location's newer
setting. A settings change also wakes every engine in the process; each hold
re-reads both documents before re-evaluating, so a switch to `OFF` releases a
request even when another location handled the command. Reads happen before
every protection decision; a read failure falls back to all three globals `ON`,
unknown ownership, no chat override, and refused writes (fail-closed).

`session.deleted` removes a chat's ownership and override. Bounded lazy cleanup
on start-up and explicit chat commands reaps only sessions that a supported
`session.get` reports as confidently missing; a transient error keeps state.

## Compatibility

`package.json` declares `engines.opencode >=2.0.26 <2.8.0` and builds against
`@opencode/plugin@2.7.0`. The server and TUI entrypoints check
`context.app.version` at setup and refuse an unsupported host with an explicit
error. The range has been validated at 2.0.26, 2.0.27, 2.0.30, 2.1.3, 2.2.6,
2.3.0, 2.3.2, 2.4.0, 2.4.1, 2.4.2, 2.4.3, 2.5.1 (live TUI/RPC), 2.6.7 (live
suite, server RPC, ACP identity, and GUI manifest resolution), and 2.7.0 (live
suite, server RPC, ACP identity, GUI manifest resolution, and shared command
RPC).

OpenCode 2.4.4 added optional custom model responses on `http.request`;
2.4.5/2.4.6 added MCP resilience, media handling, and fixes; 2.5.0/2.5.1
tightened `plugin.use` matching and added additive plugin declarations
(`experimental.push`, an optional `response` on HTTP request events,
`session.form`, and the TUI inline-math renderer). None of those changed
`model.request`, `http.request`, the experimental WebSocket hooks, `retry`,
session events, storage, RPC, or `context.keymap.layer()`.

OpenCode 2.6.0 replaced the Electron Desktop with the native Rune application
and changed the Desktop extension format from a prebuilt Electron CommonJS
bundle built with `@opencode/plugin/gui` to a Psychoscript folder declared by
`gui/plugin.toml`. OpenCode 2.6 no longer loads legacy `.cjs` bundles, so the
GUI entrypoint is now a self-contained folder targeting Psychoscript contract
1.22 (`server-rpc` capability, `plugin.defineWindow`, `ui.*` nodes,
`Server.RpcAsync`, `Server.OnEvent`, and the `Sessions`/`Layout` host services).
It requires OpenCode Desktop 2.6.0+ and is validated against the 2.7.0 GUI SDK
(contract 1.23 declarations, byte-identical to 2.6.7, with `./gui-experimental`
resolving to the contract 1.22 manifest). Server and TUI surfaces keep their
earlier signatures; 2.6.1 through 2.6.7 add and fix Desktop and server behavior
without changing them.

OpenCode 2.7.0 changes only plugin host resolution/source reloading (realpath
and symlink handling plus excluding contract 2.x native TUI manifests from
Desktop GUI resolution), Promise adapter cleanup context and permission callback
error preservation, and 2.7.0 dependency pins. The upstream release also adds
Code Mode `fetch`/`opencode_api` permissions, removes the standalone `webfetch`
tool, synchronizes subagents/background jobs, and fixes Desktop tables and ACP
session handling; none of those touch this plugin's hooks, storage, RPC, or
Psychoscript GUI contract. No runtime or GUI code change was needed for 2.7.0.

## Testing contract

Tests use fixtures and a deterministic mock provider; they never incur provider
charges or provoke a real free-tier limit. The suite covers policy evaluation,
client globals (CLI, Desktop, ACP), last-opener ownership, per-chat overrides in
both directions, holds and releases, retry recovery, compaction/title recovery,
cancellation, persistence, the packaged Psychoscript GUI manifest/source
behavior, the shared command RPC, and a packed real-TUI fixture run.
