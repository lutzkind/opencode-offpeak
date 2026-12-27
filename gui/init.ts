import plugin from "@opencode/plugin";
import ui from "@opencode/ui";

/**
 * OpenCode Desktop GUI entrypoint (`./gui-experimental` -> `./gui/plugin.toml`).
 *
 * The Desktop app loads this Psychoscript folder directly. It contributes the
 * native settings page, the `/offpeak` composer command, Desktop chat
 * registration and hold/resume toasts. It never creates an engine: the server
 * entrypoint remains the single pricing and persistence authority, and every
 * call here goes through its typed RPC.
 */

const RPC_ID = "opencode-offpeak";
const PAGE_ID = "opencode-offpeak";
const SETTINGS_COMMAND_ID = "settings";
const OFFPEAK_COMMAND_ID = "offpeak";

type ClientName = "cli" | "desktop" | "acp";
type Protection = "ON" | "OFF";
type ChatSetting = "auto" | "on" | "off";

interface ClientSessionStatus {
  sessionID: string;
  ownership: ClientName | "unknown";
  protection: Protection;
  source: "session-override" | "client-default" | "unknown";
  override?: "on" | "off";
}

interface ClientStatus {
  defaults: Record<ClientName, Protection>;
  session?: ClientSessionStatus;
  error?: string;
}

interface RpcOutput {
  client?: ClientStatus;
}

interface CommandOutput {
  text?: string;
}

interface ServerResult<T> {
  ok: boolean;
  status: number;
  json?: T;
  text?: string;
  error?: string;
}

interface RpcEnvelope<T> {
  output?: T;
}

interface SessionSnapshot {
  id: string;
  serverId: string;
  directory?: string;
  title?: string;
}

function errorMessage(error: unknown): string {
  return error instanceof Error && error.message
    ? error.message
    : typeof error === "string" && error
      ? error
      : "The Offpeak server could not be reached.";
}

function shortSessionID(sessionID: string): string {
  const id = sessionID.trim();
  if (id.length <= 16) return id;
  return `${id.slice(0, 12)}…${id.slice(-4)}`;
}

function basename(directory: string | undefined): string | undefined {
  const trimmed = directory?.trim().replace(/[\\/]+$/, "");
  if (!trimmed) return undefined;
  const parts = trimmed.split(/[\\/]/);
  return parts[parts.length - 1] || undefined;
}

function sessionLabel(session: SessionSnapshot): string {
  const title = session.title?.trim() || "Untitled session";
  const project = basename(session.directory);
  const detail = project ? `${title} — ${project}` : title;
  return `${detail} (${shortSessionID(session.id)})`;
}

function surfaceName(surface: string | undefined): string {
  if (surface === "cli") return "CLI";
  if (surface === "desktop") return "Desktop";
  if (surface === "acp") return "ACP";
  return "Unknown";
}

function globalDescription(client: "cli" | "desktop", value: Protection): string {
  const label = client === "cli" ? "CLI" : "Desktop";
  return value === "ON"
    ? `On: ${label} chats wait for off-peak and continue automatically.`
    : `Off: ${label} chats run at verified peak prices unless a chat is set to Always protect.`;
}

function chatDescription(session: ClientSessionStatus | undefined): string {
  if (!session) return "Open a chat to give it its own setting.";
  if (session.override === "on") {
    return "Explicitly protected. This survives the client global being switched off.";
  }
  if (session.override === "off") {
    return "Explicitly allowed at peak. Verified peak-priced requests run immediately in this chat only.";
  }
  if (session.source === "client-default") {
    return `Following the ${surfaceName(session.ownership)} global (${session.protection}).`;
  }
  return "No client has registered this chat yet, so it stays protected. Pick a setting to make it explicit.";
}

export default plugin.defineWindow((ctx) => {
  const Sessions = ctx.GetService("Sessions");
  const Tabs = ctx.GetService("Tabs");
  const Server = ctx.GetService("Server");
  const Servers = ctx.GetService("Servers");
  const Composer = ctx.GetService("Composer");
  const Layout = ctx.GetService("Layout");
  const Toast = ctx.GetService("Toast");
  const App = ctx.GetService("App");

  const changed = ctx.CreateSignal();
  const registered = new Set<string>();
  let lastRouted: SessionSnapshot | undefined;
  let settingsOpen = false;
  let status: ClientStatus | undefined;
  let statusKey = "";
  let errorText: string | undefined;
  let notice: string | undefined;
  let busy = false;
  let requestSequence = 0;
  let disposed = false;

  ctx.Disposing.Connect(() => {
    disposed = true;
  });

  function rememberRouted(session: Session | null | undefined): void {
    if (!session || typeof session.id !== "string" || !session.id) return;
    lastRouted = {
      id: session.id,
      serverId: session.serverId,
      ...(session.directory ? { directory: session.directory } : {}),
      ...(session.title ? { title: session.title } : {}),
    };
  }

  function sessionKey(session: { id: string; serverId: string }): string {
    return `${session.serverId}\n${session.id}`;
  }

  function openSessions(): Session[] {
    const open = Sessions.Open();
    return Array.isArray(open) ? open : [];
  }

  function resolveSession(): Session | undefined {
    const routed = Sessions.Routed();
    if (routed && typeof routed.id === "string" && routed.id) return routed;
    if (lastRouted) {
      const remembered = Sessions.Get(lastRouted.id, lastRouted.serverId);
      if (remembered) return remembered;
      const match = openSessions().find(
        (session) => session.id === lastRouted?.id && session.serverId === lastRouted?.serverId,
      );
      if (match) return match;
    }
    const tabs = Tabs.List();
    const activeTab = Array.isArray(tabs)
      ? tabs.find((tab) => tab.active && typeof tab.sessionId === "string" && tab.sessionId)
      : undefined;
    if (activeTab?.sessionId) {
      const fromTab = Sessions.Get(activeTab.sessionId, activeTab.server);
      if (fromTab) return fromTab;
    }
    const open = openSessions();
    return open.length === 1 ? open[0] : undefined;
  }

  function defaultServerKey(): string | undefined {
    const current = Servers.Current();
    if (current) return current;
    const listed = Servers.List();
    const infos = Array.isArray(listed) ? listed : [];
    const preferred =
      infos.find((info) => info.current) ??
      infos.find((info) => info.isLocal || info.key === "local") ??
      infos[0];
    return preferred?.key;
  }

  function resolveTarget(): { server?: string; session?: Session; directory?: string } {
    const session = resolveSession();
    if (session) {
      const server = session.serverId || defaultServerKey();
      return {
        ...(server ? { server } : {}),
        session,
        ...(session.directory ? { directory: session.directory } : {}),
      };
    }
    const server = defaultServerKey();
    return server ? { server } : {};
  }

  function targetKey(target = resolveTarget()): string {
    return `${target.server ?? ""}\n${target.session?.id ?? ""}`;
  }

  async function callRpc<T>(
    method: string,
    input: unknown,
    options: { server?: string; directory?: string } = {},
  ): Promise<T> {
    const response = (await Server.RpcAsync(RPC_ID, method, input, options)) as ServerResult<
      RpcEnvelope<T>
    >;
    if (!response?.ok) {
      const detail = response?.error?.trim() || response?.text?.trim();
      throw new Error(detail || `Offpeak server request failed (HTTP ${response?.status ?? 0}).`);
    }
    // The HTTP RPC endpoint wraps a method's return value under `output`
    // (`Rpc.Output`), and Desktop's Server.RpcAsync exposes that JSON body
    // unchanged.
    const envelope = response.json;
    if (!envelope || typeof envelope !== "object" || !("output" in envelope)) {
      throw new Error("The Offpeak server returned an empty response.");
    }
    return envelope.output as T;
  }

  function registerDesktop(session: Session): Promise<void> {
    const key = sessionKey(session);
    if (registered.has(key)) return Promise.resolve();
    registered.add(key);
    return callRpc<RpcOutput>(
      "control",
      { action: "client-register", client: "desktop", sessionID: session.id },
      {
        server: session.serverId,
        ...(session.directory ? { directory: session.directory } : {}),
      },
    )
      .then(() => {
        if (settingsOpen && !disposed) void refreshStatus();
      })
      .catch((error) => {
        registered.delete(key);
        console.error("[opencode-offpeak] Desktop session registration failed", error);
      });
  }

  async function refreshStatus(): Promise<void> {
    if (disposed) return;
    const sequence = ++requestSequence;
    const target = resolveTarget();
    const key = targetKey(target);
    if (!target.server) {
      status = undefined;
      statusKey = "";
      busy = false;
      errorText = "No OpenCode server is available. Open a session, then retry.";
      changed.Fire();
      return;
    }
    busy = true;
    errorText = undefined;
    if (statusKey && statusKey !== key) {
      status = undefined;
      statusKey = "";
    }
    changed.Fire();
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        const output = await callRpc<RpcOutput>(
          "control",
          {
            action: "client",
            ...(target.session ? { sessionID: target.session.id } : {}),
          },
          {
            server: target.server,
            ...(target.directory ? { directory: target.directory } : {}),
          },
        );
        if (disposed || sequence !== requestSequence) return;
        if (!output?.client) throw new Error("The Offpeak server returned no client status.");
        status = output.client;
        statusKey = key;
        busy = false;
        errorText = undefined;
        changed.Fire();
        return;
      } catch (failure) {
        if (disposed || sequence !== requestSequence) return;
        if (attempt === 4) {
          status = undefined;
          statusKey = "";
          busy = false;
          errorText = errorMessage(failure);
          changed.Fire();
          return;
        }
        await task.wait(0.6);
        if (disposed || sequence !== requestSequence) return;
      }
    }
  }

  async function updateClient(client: "cli" | "desktop", enabled: boolean): Promise<void> {
    if (disposed) return;
    const sequence = ++requestSequence;
    const target = resolveTarget();
    if (!target.server) {
      errorText = "No OpenCode server is available for Offpeak settings.";
      changed.Fire();
      return;
    }
    busy = true;
    errorText = undefined;
    notice = undefined;
    changed.Fire();
    try {
      const output = await callRpc<RpcOutput>(
        "control",
        {
          action: "client-set",
          client,
          protection: enabled ? "on" : "off",
          ...(target.session ? { sessionID: target.session.id } : {}),
        },
        {
          server: target.server,
          ...(target.directory ? { directory: target.directory } : {}),
        },
      );
      if (disposed || sequence !== requestSequence) return;
      if (!output?.client) throw new Error("The Offpeak server returned no client status.");
      status = output.client;
      statusKey = targetKey(target);
      const other = client === "cli" ? "desktop" : "cli";
      notice = `${surfaceName(client)} protection is now ${output.client.defaults[client]}. ${surfaceName(other)} protection is ${output.client.defaults[other]} and was not changed.`;
      busy = false;
      changed.Fire();
    } catch (failure) {
      if (disposed || sequence !== requestSequence) return;
      busy = false;
      errorText = errorMessage(failure);
      changed.Fire();
    }
  }

  async function updateSession(setting: ChatSetting): Promise<void> {
    if (disposed) return;
    const sequence = ++requestSequence;
    const target = resolveTarget();
    if (!target.server) {
      errorText = "No OpenCode server is available for Offpeak settings.";
      changed.Fire();
      return;
    }
    const sessionID = target.session?.id;
    if (!sessionID) {
      errorText = "Open a chat to change its off-peak protection.";
      changed.Fire();
      return;
    }
    busy = true;
    errorText = undefined;
    notice = undefined;
    changed.Fire();
    try {
      const output = await callRpc<RpcOutput>(
        "control",
        { action: "session-set", sessionID, protection: setting },
        {
          server: target.server,
          ...(target.directory ? { directory: target.directory } : {}),
        },
      );
      if (disposed || sequence !== requestSequence) return;
      if (!output?.client) throw new Error("The Offpeak server returned no client status.");
      status = output.client;
      statusKey = targetKey(target);
      notice =
        setting === "on"
          ? "This chat always waits for off-peak, even while its client global is off."
          : setting === "off"
            ? "This chat may use verified peak pricing. Other chats are unchanged."
            : "This chat follows its client global again.";
      busy = false;
      changed.Fire();
    } catch (failure) {
      if (disposed || sequence !== requestSequence) return;
      busy = false;
      errorText = errorMessage(failure);
      changed.Fire();
    }
  }

  async function runDesktopCommand(rawInput: string | undefined): Promise<string> {
    const target = resolveTarget();
    if (!target.server) {
      throw new Error("No OpenCode server is available for Offpeak commands.");
    }
    if (target.session) await registerDesktop(target.session);
    const model = Composer.Model();
    const output = await callRpc<CommandOutput>(
      "command",
      {
        input: rawInput ?? "status",
        surface: "desktop",
        ...(target.session ? { sessionID: target.session.id } : {}),
        ...(model ? { providerID: model.providerId, modelID: model.modelId } : {}),
      },
      {
        server: target.server,
        ...(target.directory ? { directory: target.directory } : {}),
      },
    );
    if (typeof output?.text !== "string") {
      throw new Error("The Offpeak server returned no command output.");
    }
    return output.text;
  }

  function onOffpeakPage(route: { kind?: string; settingsPage?: string } | undefined): boolean {
    return route?.kind === "settings" && route?.settingsPage === PAGE_ID;
  }

  function handleRoute(route: { kind?: string; settingsPage?: string } | undefined): void {
    settingsOpen = onOffpeakPage(route);
    if (settingsOpen) {
      rememberRouted(Sessions.Routed());
      void refreshStatus();
    }
  }

  function renderSettings(view: View): UiNode | null {
    return view.Memo("offpeak-settings-page", changed.Version(), () => {
      const target = resolveTarget();
      const key = targetKey(target);
      const visibleStatus = statusKey === key ? status : undefined;
      const current = visibleStatus?.session;
      const loading = visibleStatus === undefined && errorText === undefined;
      const disabled = busy || visibleStatus === undefined;
      const globalDefault = (client: "cli" | "desktop"): Protection =>
        visibleStatus?.defaults[client] ?? "ON";
      const session = resolveSession();

      const cliRow = ui.settingsRow(
        {
          id: "cli-protection",
          title: "CLI Protection",
          description: globalDescription("cli", globalDefault("cli")),
        },
        ui.switch({
          key: "cli-protection-switch",
          label: "CLI Protection",
          checked: globalDefault("cli") === "ON",
          disabled,
          onChange: (event) => {
            void updateClient("cli", event?.checked === true);
          },
        }),
      );
      const desktopRow = ui.settingsRow(
        {
          id: "desktop-protection",
          title: "Desktop Protection",
          description: globalDescription("desktop", globalDefault("desktop")),
        },
        ui.switch({
          key: "desktop-protection-switch",
          label: "Desktop Protection",
          checked: globalDefault("desktop") === "ON",
          disabled,
          onChange: (event) => {
            void updateClient("desktop", event?.checked === true);
          },
        }),
      );

      let chatRows: UiNode[];
      if (session) {
        const chatSetting: ChatSetting =
          current?.override === "on" || current?.override === "off" ? current.override : "auto";
        const owner: ClientName =
          current?.ownership === "desktop" || current?.ownership === "acp"
            ? current.ownership
            : "cli";
        chatRows = [
          ui.settingsRow(
            { id: "session-title", title: "Chat", description: sessionLabel(session) },
            ui.text(current?.protection ?? "…", {
              size: 13,
              weight: "medium",
              color: "text-base",
            }),
          ),
          ui.settingsRow(
            {
              id: "chat-protection",
              title: "Off-peak protection",
              description: chatDescription(current),
            },
            ui.select({
              key: "chat-protection-select",
              label: "Off-peak protection for this chat",
              options: [
                {
                  value: "auto",
                  label: `Follow ${surfaceName(owner)} global (${visibleStatus?.defaults[owner] ?? "ON"})`,
                },
                { value: "on", label: "Always protect" },
                { value: "off", label: "Allow peak" },
              ],
              value: chatSetting,
              disabled,
              onChange: (event) => {
                const value = event?.value;
                if (value === "auto" || value === "on" || value === "off") {
                  void updateSession(value);
                }
              },
            }),
          ),
          ...(current
            ? [
                ui.settingsRow(
                  {
                    id: "effective",
                    title: "Effective now",
                    description:
                      current.protection === "OFF"
                        ? "Verified peak-priced requests may run immediately."
                        : "Verified peak-priced requests wait for off-peak and continue automatically.",
                  },
                  ui.text(current.protection, {
                    size: 13,
                    weight: "medium",
                    color: current.protection === "OFF" ? "status-warning" : "status-success",
                  }),
                ),
              ]
            : []),
        ];
      } else {
        chatRows = [
          ui.settingsRow({
            id: "no-session",
            title: "No chat open",
            description:
              "Open a chat, then return here to give it its own setting. The globals above still apply.",
          }),
        ];
      }

      const statusRows: UiNode[] = [];
      if (loading) {
        statusRows.push(
          ui.settingsRow(
            {
              id: "offpeak-loading",
              title: "Loading",
              description: "Reading protection settings from the OpenCode server.",
            },
            ui.loader({ key: "offpeak-loader", size: 16 }),
          ),
        );
      }
      if (errorText) {
        statusRows.push(
          ui.settingsRow(
            {
              id: "offpeak-error",
              title: "Offpeak server error",
              description: errorText,
            },
            ui.button({
              key: "offpeak-retry",
              text: "Retry",
              size: "small",
              variant: "neutral",
              disabled: busy,
              onPress: () => {
                void refreshStatus();
              },
            }),
          ),
        );
      }
      if (notice) {
        statusRows.push(
          ui.settingsRow({
            id: "offpeak-notice",
            title: "Last change",
            description: notice,
          }),
        );
      }

      return ui.col({ key: "offpeak-settings-page", w: "full", gap: 24 }, [
        ui.settingsList({ key: "offpeak-global", title: "Global protection" }, [
          cliRow,
          desktopRow,
        ]),
        ui.settingsList({ key: "offpeak-chat", title: "This chat" }, chatRows),
        ...(statusRows.length
          ? [ui.settingsList({ key: "offpeak-status", title: "Status" }, statusRows)]
          : []),
      ]);
    });
  }

  const initialRouted = Sessions.Routed();
  if (initialRouted) {
    rememberRouted(initialRouted);
    void registerDesktop(initialRouted);
  }
  handleRoute(App.Route());

  Sessions.RoutedChanged.Connect((session: Session | undefined) => {
    if (session) {
      rememberRouted(session);
      void registerDesktop(session);
    }
    if (settingsOpen) void refreshStatus();
  });
  Sessions.Changed.Connect((session: Session) => {
    if (!session || !lastRouted) return;
    if (session.id === lastRouted.id && session.serverId === lastRouted.serverId) {
      rememberRouted(session);
      if (settingsOpen) changed.Fire();
    }
  });
  App.RouteChanged.Connect((route: { kind?: string; settingsPage?: string }) => {
    handleRoute(route);
  });
  Servers.Changed.Connect(() => {
    if (settingsOpen) void refreshStatus();
  });
  Server.Connected.Connect((connected: boolean) => {
    if (connected && settingsOpen) void refreshStatus();
  });

  Server.OnEvent("rpc.opencode-offpeak.", { allServers: true }).Connect((event) => {
    const payload = event?.data as
      | { sessionID?: unknown; display?: unknown; kind?: unknown }
      | undefined;
    if (!payload || typeof payload.sessionID !== "string") return;
    if (event.type === "rpc.opencode-offpeak.hold") {
      Toast.Show({
        title: "OpenCode Offpeak",
        description:
          typeof payload.display === "string"
            ? `Peak pricing active — request held until ${payload.display}. It will resume automatically in this chat.`
            : "Peak pricing active — the request is held until off-peak returns. It will resume automatically in this chat.",
        variant: "default",
        duration: 15,
      });
      return;
    }
    if (event.type === "rpc.opencode-offpeak.resume") {
      Toast.Show({
        title: "OpenCode Offpeak",
        description:
          payload.kind === "continuation"
            ? "Off-peak pricing started. Continuing this chat from where it stopped."
            : payload.kind === "override"
              ? "Protection is OFF for this chat. Releasing the held request now."
              : "Off-peak pricing started. Resuming the held request in this chat.",
        variant: "success",
        duration: 8,
      });
    }
  });

  ctx.AddCommand({
    id: SETTINGS_COMMAND_ID,
    title: "OpenCode Offpeak settings",
    description: "Independent CLI and Desktop peak-price protection",
    run: () => {
      Layout.OpenSettings(PAGE_ID);
    },
  });

  ctx.AddCommand({
    id: OFFPEAK_COMMAND_ID,
    title: "OpenCode Offpeak",
    description: "Status and independent CLI, Desktop, and ACP peak-price protection",
    keywords: "offpeak peak pricing protection desktop acp",
    section: "session",
    slash: { name: "offpeak", arguments: true },
    run: async (input) => {
      try {
        const text = await runDesktopCommand(input ?? "status");
        Toast.Show({
          title: "OpenCode Offpeak",
          description: text,
          variant: "success",
          duration: 12,
        });
      } catch (error) {
        Toast.Show({
          title: "OpenCode Offpeak",
          description: errorMessage(error),
          variant: "error",
          duration: 12,
        });
      }
    },
  });

  ctx.AddSettingsPage({
    id: PAGE_ID,
    icon: "server",
    title: "Offpeak",
    description:
      "Two global switches and one optional per-chat override. Peak requests wait in place and continue when off-peak starts.",
    entries: [
      {
        id: "cli-protection",
        title: "CLI Protection",
        description: "Protect CLI chats by default; each chat can override it.",
        keywords: "offpeak peak pricing cli protection",
      },
      {
        id: "desktop-protection",
        title: "Desktop Protection",
        description: "Protect Desktop chats by default; each chat can override it.",
        keywords: "offpeak peak pricing desktop protection",
      },
      {
        id: "chat-protection",
        title: "Off-peak protection for this chat",
        description:
          "Follow the client global, always protect, or allow peak pricing for this chat.",
        keywords: "offpeak chat session override protect peak",
      },
      {
        id: "effective",
        title: "Effective now",
        description: "Whether this chat's verified peak-priced requests run or wait.",
        keywords: "offpeak session effective protection",
      },
    ],
    render: (view) => renderSettings(view),
  });
});
