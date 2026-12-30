# opencode-offpeak

Hold peak-priced OpenCode model requests until off-peak pricing starts, then
continue the **same request in the same chat** automatically. Nothing is sent
to the provider while a request waits.

The product surface is deliberately small:

- **CLI Protection** — one persistent global switch for CLI chats.
- **Desktop Protection** — one independent persistent global switch for Desktop chats.
- **ACP Protection** — one independent persistent global switch for the
  headless Agent Client Protocol server that IDEs such as Qt Creator start.
- **This chat** — an optional override: *follow the global*, *always protect*, or *allow peak*.
  An explicit chat setting wins over any global, in both directions.

```text
CLI ON   · Desktop ON   · ACP ON   · chat follows global   → peak requests wait
CLI OFF  · Desktop OFF  · ACP OFF  · chat “Allow peak”     → that chat runs at peak
CLI OFF  · Desktop OFF  · ACP ON                           → ACP chats still wait
```

ACP is identified from OpenCode's dedicated ACP server process, not guessed
from traffic. A headless ACP client has no TUI toast, so with ACP Protection ON
a peak request looks like a quiet wait until off-peak. Set `/offpeak acp off`
to let ACP chats use verified peak pricing.

There is no installation-wide enable switch, no `queue`/`guard` mode, and no
background task queue. A chat that is waiting continues when off-peak starts;
that is the only automation.

## Install

```sh
opencode plugin add git+https://github.com/lutzkind/opencode-offpeak.git#v0.7.0
```

Restart OpenCode after installation. The plugin is enabled with all client
switches ON and the built-in DeepSeek/OpenCode Go policy.

### Desktop GUI

OpenCode Desktop 2.6.0 or newer loads the GUI directly from the package's
Psychoscript folder (`gui/plugin.toml` + `gui/init.ts`); no separate build or
Electron bundle is used. Keep the server package installed where the sessions
run, and list the same tag in **Desktop's own** `opencode.json(c)`:

```jsonc
{
  "plugins": ["git+https://github.com/lutzkind/opencode-offpeak.git#v0.7.0"]
}
```

Then fully restart OpenCode Desktop. The first run asks you to enable the
plugin and approve its `server-rpc` capability; **Settings > Extensions >
Plugins** lists it with a **Reload** button if needed.

Open **Settings > Offpeak**. The page has the CLI and Desktop global switches
and one per-chat choice; it follows the chat you were viewing before Settings
opened. ACP is headless and is controlled with `/offpeak acp on|off` from the
TUI or Desktop composer. The same `/offpeak` slash command is available in the
Desktop composer.

Updating from an older release: OpenCode Desktop 2.6 no longer loads the legacy
Electron `.cjs` bundle shipped through v0.5.2, so install `#v0.7.0` on Desktop
as well as on the server. Desktop 2.5.x used the retired Electron plugin format;
use Desktop 2.6.0 or newer for the GUI.

## Use it

```text
/offpeak                    status
/offpeak on                 CLI protection ON
/offpeak off                CLI protection OFF
/offpeak chat on            this chat: always protect
/offpeak chat off           this chat: allow verified peak pricing
/offpeak chat auto          this chat: follow its client global
/offpeak cli on|off         CLI global explicitly
/offpeak desktop on|off     Desktop global explicitly
/offpeak acp on|off         ACP global explicitly
```

Changes apply immediately. Turning a global or a chat off releases a request
that is already waiting, and turning it back on protects the next request.
`/offpeak chat off` never changes a global, and a client command never changes
another client.

The v0.4.x `protection …`, `client …`, and `session …` forms remain hidden
aliases over the same state; they are not advertised.

## What happens at peak

A supported request that reaches verified peak pricing waits at OpenCode's
pre-model lifecycle hook, before any provider attempt exists. Nothing is sent.
At the next off-peak boundary the same session continues the same turn, with
no second prompt and no replayed tool call. The transport guard remains the
final hard barrier immediately before an HTTP request or WebSocket frame.

A retryable provider/network failure that crosses into peak is also held
instead of retried into the provider. Compaction and automatic-title requests
are covered; a lost compaction or title hold is recovered semantically (the
plugin asks OpenCode to compact again, or lets OpenCode name the session on
the resumed input) rather than replaying a request.

`UNKNOWN` prices (a model with no matching verified policy) and invalid
configuration always fail closed, even for a chat set to **Allow peak**.
Providers documented as flat-priced are allowed at all hours.

## ACP clients

OpenCode's `acp` command sets `OPENCODE_CLIENT=acp` and starts a dedicated
server for the agent connection. The plugin sees that identity as
`context.app.name === "acp"` and attributes every unregistered session in that
process to ACP. This is a process identity, not a traffic heuristic: TUI and
Desktop share a server and keep their explicit per-chat registration.

ACP Protection defaults ON, so the existing fail-closed behavior is unchanged.
Because ACP has no TUI toast, a held peak request has no visible waiting state;
set `/offpeak acp off` to allow verified peak pricing for ACP chats. The
setting is global and persists in `opencode-offpeak/clients-v1`.

A headless `opencode run` is not the ACP server and remains `UNKNOWN` and
protected.

## Configuration

`$OPENCODE_CONFIG_DIR/offpeak.json` (or `~/.config/opencode/offpeak.json`,
overridable with `OPENCODE_OFFPEAK_CONFIG`) holds **pricing policy only**:

```json
{
  "schemaVersion": 1,
  "displayTimeZone": "Asia/Bangkok"
}
```

If `policies` is omitted, the built-in DeepSeek/OpenCode Go and DeepSeek API
policies are used. The policy timezone is authoritative; `displayTimeZone`
only affects status output.

Client switches (`cli`, `desktop`, `acp`) live in OpenCode plugin storage
(`opencode-offpeak/clients-v1`) and per-chat settings in
`opencode-offpeak/session-overrides-v1`. They survive reloads and restarts, and
per-chat settings are removed when the chat is deleted. A document written
before the ACP switch existed migrates its missing `acp` field to ON.

Legacy `enabled` and `mode` fields in `offpeak.json` are accepted and ignored
during migration so an existing file keeps working without an edit.

## Precedence

1. Invalid configuration and `UNKNOWN` pricing fail closed.
2. An explicit **This chat** setting wins over any client global.
3. Otherwise the chat follows the client that most recently opened it.
4. Otherwise a dedicated process surface (ACP) supplies its global.
5. A chat with neither a registration nor a known process surface is protected.

## Compatibility

OpenCode CLI/TUI `>=2.0.26 <2.8.0`; validated through **2.7.0** (including
2.5.x, 2.6.x, and 2.7.x). The Desktop GUI entrypoint uses the OpenCode 2.6+
Psychoscript API (contract 1.22, `server-rpc` capability), requires **OpenCode
Desktop 2.6.0+**, and is validated against the 2.7.0 GUI SDK (whose contract
1.23 declarations are unchanged from 2.6.7). The CLI/TUI server entrypoint
refuses to initialize on an unsupported host with a clear error instead of
failing later; Desktop loads the GUI folder only after the user approves its
declared capability.

ACP detection uses the `acp` app identity that OpenCode exposes in its
dedicated ACP server. On a host that does not expose it, ACP sessions remain
`UNKNOWN` and protected; the plugin never guesses a client from traffic.

## Development

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm pack --dry-run
```

Tests use fixtures and a deterministic mock provider; they never incur
provider charges or provoke a real free-tier limit. See
[docs/development.md](docs/development.md) and [RELEASING.md](RELEASING.md).

## License

MIT
