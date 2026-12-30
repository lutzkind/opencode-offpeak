# Development

## Requirements

- Node.js 22 or newer for the TypeScript/build/test toolchain.
- OpenCode CLI/TUI `>=2.0.26 <2.8.0` for runtime integration (validated through 2.7.0).
- OpenCode Desktop 2.6.0+ for GUI runtime integration (Psychoscript GUI contract 1.22; validated against the 2.7.0 SDK, whose contract 1.23 declarations are unchanged from 2.6.7).
- npm for install/build/pack checks.

The build dependency is `@opencode/plugin@2.7.0`, the SDK of the newest validated host. Server and TUI entrypoints continue to load from TypeScript source in Git installs and compile to `dist/` for Node package checks. The Desktop GUI is a Psychoscript folder (`gui/plugin.toml` + `gui/init.ts`) that OpenCode Desktop 2.6 reads directly; it is not compiled or bundled by this repository.

## Commands

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm pack --dry-run
```

`npm test` compiles the server/TUI TypeScript and runs Node's built-in test runner with files serialized (`--test-concurrency=1`). `npm run typecheck` checks both the repository TS config and `gui/tsconfig.json` against `@opencode/plugin/gui-experimental/tsconfig.json`. The real fixture and TUI tests use real time and CPU; running them beside the deterministic timer tests starves the latter on a loaded host. Serial execution keeps the suite reliable without weakening any assertion. Pricing and recovery tests use deterministic timestamps, fake sessions, and local temporary storage. Boundary-wait tests additionally use a manual clock whose timers fire only when the test advances time, proving releases come from the scheduled pricing transition. They do not make provider requests or require API credentials.

`test/gui.test.mjs` transpiles the actual `gui/init.ts` source with TypeScript and runs its `plugin.defineWindow` setup against a mocked Psychoscript host. It verifies the manifest/export contract, Settings > Offpeak rendering and RPC targeting (including remembered chats after Settings clears the routed session and no-chat fallback), the `/offpeak` command RPC, and hold/resume event toasts with the Desktop `Server.RpcAsync` `{ output }` envelope and second-based toast durations. A real Desktop window is not available on this host, so Desktop end-to-end behavior is validated through the installed 2.7.0 GUI SDK declarations, the shared RPC contract, and the source-level host mock, not a live Desktop process.

The suite includes a real OpenCode v2 TUI smoke test (`test/tui-smoke.test.mjs`), a real TUI client test (`test/tui-client.test.mjs`), and a real server fixture test (`test/integration-client.test.mjs`). When the `opencode` CLI and `tmux` are on `PATH`, they pack or load the repository into an isolated OpenCode configuration, assert the plugin is active with no `Keymap.Provider is missing` failure, and drive `/offpeak status` and RPC checks. Without those prerequisites the TUI tests skip; set `OPENCODE_OFFPEAK_OPENCODE_BIN` to point at a specific OpenCode binary. The tests never contact a real provider and never touch the user's OpenCode configuration.

## Package layout

- `src/server.ts`: package root/server plugin, session hooks, and RPC handlers (`control`, `command`, `pricing`, `cancelHold`, events).
- `src/commands.ts`: the single `/offpeak` grammar and output implementation shared by the TUI and the server `command` RPC used by Desktop.
- `src/tui.ts`: `./tui` v2 slash-command entrypoint, CLI session registration, and RPC client.
- `gui/plugin.toml`, `gui/init.ts`, `gui/tsconfig.json`: `./gui-experimental` Psychoscript Desktop plugin (OpenCode Desktop 2.6+). The window half registers Settings > Offpeak, the `/offpeak` slash command, routed Desktop chat registration, and hold/resume toasts; it stays self-contained inside `gui/` and calls the server through `Server.RpcAsync`.
- `src/client.ts`: narrow mapping of OpenCode's dedicated `acp` app identity to the ACP process surface.
- `src/compat.ts`: tested OpenCode range and the startup compatibility guard.
- `src/engine.ts`: pricing guard, holds, recovery delivery, client globals (CLI/Desktop/ACP), and per-chat settings.
- `src/policy.ts`: generic pricing-policy type and the built-in schedule definitions.
- `src/config.ts`: validated persistent config.
- `src/store.ts`: versioned recovery, chat-setting, and client-default/ownership persistence plus synchronization primitives.
- `src/rpc.ts`: portable JSON-schema RPC contract shared by the server, TUI, and Desktop GUI.

The repository includes Bun-loadable TypeScript entrypoints and compiled `dist/` output for Node package checks. Git installs load server/TUI through the `bun` export condition; Desktop resolves `./gui-experimental` to `gui/plugin.toml` and reads the folder files directly.

Do not add test-only production hooks or contact a real paid model from automated tests.
