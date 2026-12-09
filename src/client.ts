import type { OffpeakClient } from "./store.js";

/**
 * Maps the OpenCode app identity to a known process surface.
 *
 * OpenCode's `acp` command sets `OPENCODE_CLIENT=acp` before starting a
 * dedicated server for the agent connection. Every unregistered session in
 * that process therefore belongs to ACP. Other app names share one server
 * between multiple clients and must keep explicit client registration.
 *
 * The mapping is intentionally narrow: only the exact `acp` identity is
 * recognized. An unknown or missing identity returns `undefined`, which leaves
 * the engine's fail-closed `unknown` behavior unchanged.
 */
export function processClientForApp(appName: string | undefined): OffpeakClient | undefined {
  return appName === "acp" ? "acp" : undefined;
}
