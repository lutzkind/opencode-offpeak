/**
 * OpenCode host compatibility.
 *
 * The plugin is tested against the OpenCode v2 plugin API shipped with
 * OpenCode 2.0.26 through 2.7.0. Hosts before 2.0.26 activate TUI plugins
 * outside the Solid keymap provider owner, so `context.keymap.layer()` fails
 * with "Keymap.Provider is missing" even though the plugin follows the
 * documented API.
 *
 * OpenCode 2.1 changed the session/compaction payload schema
 * (`providerState` → `native`) but not the plugin hooks this plugin uses
 * (`model.request`, `http.request`, `retry`, session events, RPC). OpenCode 2.2
 * left those hooks, the RPC channel, and the TUI surfaces used here unchanged;
 * the OpenTUI 0.7/0.8 changes apply to custom renderables, which this plugin
 * does not define. OpenCode 2.3 added plugin surfaces (`session.fork`,
 * `experimental.model.resolve`, `experimental.idle`, artifacts, credentials,
 * session instructions, event type filters, and a deprecated `generate` alias)
 * while keeping every hook, RPC channel, storage call, and TUI surface this
 * plugin uses. OpenCode 2.3.1 enabled background compaction by default;
 * foreground and background summaries prepare the same `compaction` model
 * request, so the pre-model hold and transport guard cover both. OpenCode 2.3.2
 * narrowed the `experimental.generate` surface and added prompt caching, which
 * this plugin does not use. OpenCode 2.4 added background jobs, video,
 * automations, GUI icons, and composer delivery modes; 2.4.1 added plugin
 * automation hooks; 2.4.2/2.4.3 changed GUI composer presentation and build
 * dependencies; 2.4.4 added optional custom responses on `http.request`;
 * 2.4.5/2.4.6 added MCP resilience, media handling, and fixes. None of those
 * changed `model.request`, `http.request`, the experimental WebSocket hooks,
 * `retry`, session events, storage, RPC, or `context.keymap.layer()`.
 *
 * OpenCode 2.5.0 and 2.5.1 tightened `plugin.use` policy matching and added
 * additive plugin declarations (`experimental.push`, an optional `response` on
 * HTTP request events, `session.form`, and the TUI inline-math renderer) while
 * keeping the hooks and TUI surfaces this plugin uses unchanged. OpenCode 2.6.0
 * replaced the Electron Desktop with the native Rune application and changed
 * the Desktop extension format from a prebuilt Electron CommonJS bundle built
 * with `@opencode/plugin/gui` to a Psychoscript folder declared by
 * `gui/plugin.toml` plus source. The server and TUI plugin APIs this plugin uses
 * keep their 2.4/2.5 signatures; 2.6.1 through 2.6.7 add and fix Desktop and
 * server behavior without changing the `model.request`, `http.request`,
 * WebSocket, `retry`, session event, storage, RPC, or TUI keymap contracts.
 * OpenCode 2.7.0 changes only plugin host resolution and source reloading
 * (realpath/symlink handling and excluding contract 2.x native TUI manifests
 * from Desktop GUI resolution), Promise cleanup context and permission callback
 * error preservation, and its package version pins; the server, TUI, storage,
 * RPC, event, and `gui-experimental` contract 1.23 declarations are unchanged.
 * The server and TUI entrypoints therefore support the full `>=2.0.26 <2.8.0`
 * range, with 2.7.0 validated. The Desktop GUI entrypoint targets the
 * Psychoscript contract 1.22 and requires OpenCode Desktop 2.6.0 or newer.
 *
 * Unsupported hosts must fail with this explicit compatibility error instead
 * of the confusing runtime failure.
 */
export const SUPPORTED_OPENCODE_RANGE = ">=2.0.26 <2.8.0";

const VERSION_PATTERN = /^v?(\d+)\.(\d+)\.(\d+)(?:[-+][0-9A-Za-z.-]+)?$/;

/** True when the running OpenCode version is inside the tested support range. */
export function isSupportedOpenCodeVersion(version: string): boolean {
  const match = VERSION_PATTERN.exec(version.trim());
  if (!match) return false;
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  if (major !== 2) return false;
  if (minor === 0) return patch >= 26;
  return minor >= 1 && minor <= 7;
}

/**
 * Throws a clear compatibility error when the host is outside the tested
 * range or does not report a usable version. Both plugin entrypoints call
 * this before touching any host API that older releases implement
 * incorrectly.
 */
export function assertSupportedOpenCode(
  app: { readonly version?: unknown } | undefined,
  surface: string,
): void {
  const version = typeof app?.version === "string" ? app.version : undefined;
  if (version && isSupportedOpenCodeVersion(version)) return;
  throw new Error(
    `opencode-offpeak requires OpenCode ${SUPPORTED_OPENCODE_RANGE}; this ${surface} host runs ${version ?? "an unknown version"}. Use an OpenCode release inside that range, or update opencode-offpeak before using a newer host, then restart OpenCode.`,
  );
}
