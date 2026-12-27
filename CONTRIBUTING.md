# Contributing

Contributions are welcome. Keep the implementation focused on one OpenCode v2 plugin and preserve these invariants:

- Protected peak requests fail closed unless a client global or explicit per-chat setting allows peak pricing; `UNKNOWN` models and invalid configuration always fail closed.
- Protection is three client globals (CLI, Desktop, ACP) plus one per-chat setting; an explicit chat setting wins over any global, and ACP is identified only from OpenCode's dedicated `acp` server identity.
- Server and TUI entrypoints share one command grammar and the server remains the only pricing authority; the Desktop Psychoscript folder (`gui/`) is self-contained and calls server RPC.
- Holds resume the same session automatically at the allowed window; ambiguous provider outcomes after a crash are not replayed automatically.
- Pricing windows have one canonical policy definition and use its IANA timezone.
- No prompt, code, session content, or usage telemetry is added.

Before opening a pull request:

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm pack --dry-run
```

Include tests for state transitions, guard behavior, or policy changes. If changing a built-in policy, cite the authoritative current provider page, record the verification date, and update the policy tests and changelog.

Keep OpenCode compatibility narrow and evidence-based. The current supported range is documented in `README.md`; update it only after typechecking against the target API and verifying the package through OpenCode's plugin loader (including the Psychoscript GUI contract for Desktop changes).
