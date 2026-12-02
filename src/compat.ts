/**
 * OpenCode host compatibility.
 *
 * The plugin is tested against the OpenCode v2 plugin API shipped with
 * OpenCode 2.0.26 through 2.4.0. Hosts before 2.0.26 activate TUI plugins
 * outside the Solid keymap provider owner, so `context.keymap.layer()` fails
 * with "Keymap.Provider is missing" even though the plugin follows the
 * documented API. OpenCode 2.1 changes the session/compaction payload schema
 * (`providerState` → `native`) but not the plugin hooks this plugin uses
 * (`model.request`, `http.request`, `retry`, session events, RPC). OpenCode
 * 2.2 leaves those hooks, the RPC channel, and the TUI surfaces used here
 * unchanged; the OpenTUI 0.7/0.8 changes apply to custom renderables, which
 * this plugin does not define. OpenCode 2.3 only adds plugin surfaces
 * (`session.fork`, `experimental.model.resolve`, `experimental.idle`,
 * artifacts, credentials, session instructions, event type filters, and a
 * deprecated `generate` alias); every hook, RPC channel, storage call, and
 * TUI surface this plugin uses keeps its 2.2 signature. OpenCode 2.3.1
 * enables background compaction by default; foreground and background
 * summaries prepare the same `compaction` model request, so the pre-model
 * hold and transport guard cover both. OpenCode 2.3.2 only narrows the
 * plugin `experimental.generate` surface, which this plugin does not use.
 * OpenCode 2.4 adds background-job and video surfaces, automations, GUI icon
 * declarations, and composer delivery modes; the only TUI context addition
 * is `job.list`, the model and transport request hooks are unchanged, and
 * this plugin registers no renderer affected by the OpenTUI 0.9.4 change.
 * OpenCode 2.4.1 adds plugin automation create/list/delete hooks and lowers
 * the OpenTUI peer floor again; neither is used here, and every surface this
 * plugin calls keeps its 2.4.0 signature. OpenCode 2.4.2 and 2.4.3 are patch
 * releases: the published plugin declarations add only a composer quote
 * wording change, a `submit` button variant, an `experimental.space.*` event
 * exclusion, and newer theme/OpenTUI build dependencies, so every hook, RPC
 * channel, storage call, and TUI surface this plugin uses keeps its 2.4.0
 * signature. All four lines are covered by the compatibility, packed-install,
 * and real-TUI suites, with 2.4.2 and 2.4.3 live-validated.
 * Unsupported hosts must fail with this explicit compatibility error instead
 * of the confusing runtime failure.
 */
export const SUPPORTED_OPENCODE_RANGE = ">=2.0.26 <2.5.0";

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
  return minor === 1 || minor === 2 || minor === 3 || minor === 4;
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
