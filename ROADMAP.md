# Roadmap

## Current: 0.7.x

- OpenCode CLI v2.0.26 API adapter; compatibility extended through 2.7.0 (`>=2.0.26 <2.8.0`), including background compaction and OpenCode 2.5.x/2.6.x/2.7.x.
- Three independent persistent client globals: CLI Protection, Desktop Protection, and ACP Protection (dedicated `opencode acp` process identity).
- One per-chat setting: follow the client global, always protect, or allow peak. The most recently opened client owns the chat default; an explicit registration wins over the ACP process surface.
- Native Desktop settings page as a Psychoscript GUI plugin (`./gui-experimental` → `gui/plugin.toml`, `gui/init.ts`, contract 1.22) with the CLI and Desktop global switches and the per-chat selector.
- Canonical commands shared by CLI and Desktop through the server's `command` RPC: `/offpeak status`, `/offpeak on|off`, `/offpeak chat on|off|auto`, `/offpeak cli on|off`, `/offpeak desktop on|off`, `/offpeak acp on|off`.
- DeepSeek via OpenCode Go and direct DeepSeek API policies.
- Request-boundary model, HTTP, and experimental WebSocket guard; same-session automatic hold and recovery.
- Fail-closed validation for unknown pricing and invalid configuration.

## Possible later work

- Add provider policies after verifying their published pricing and schedule.
- Expand the supported OpenCode v2 range after compatibility testing against each release.
- Replace the Desktop draft first-request hold with a supported pre-submit registration hook if a future GUI/TUI SDK exposes one.
- Add an explicit ownership-reset control only if a supported lifecycle event can prove a client has closed a session; a lease or heartbeat is out of scope.

No roadmap item is part of the current release unless it is listed above as current.
