import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

const root = path.resolve(import.meta.dirname, "..");
const guiManifestPath = path.join(root, "gui", "plugin.toml");
const guiSourcePath = path.join(root, "gui", "init.ts");

const guiSource = await readFile(guiSourcePath, "utf8");
const guiJavaScript = ts.transpileModule(guiSource, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2021,
    esModuleInterop: true,
  },
}).outputText;

const fakeTask = {
  signal: new AbortController().signal,
  spawn(callback, ...args) {
    callback(...args);
    return { cancel() {} };
  },
  defer(callback, ...args) {
    queueMicrotask(() => callback(...args));
    return { cancel() {} };
  },
  delay(seconds, callback, ...args) {
    const timer = setTimeout(() => callback(...args), seconds * 1000);
    return { cancel: () => clearTimeout(timer) };
  },
  async wait(seconds = 0) {
    await new Promise((resolve) => setTimeout(resolve, seconds * 1000));
    return seconds;
  },
  cancel() {},
};

function createSignal() {
  let version = 0;
  return {
    Connect() {
      return { Connected: true, Disconnect() {} };
    },
    Once() {
      return { Connected: true, Disconnect() {} };
    },
    Wait() {
      return Promise.resolve(undefined);
    },
    Fire() {
      version += 1;
    },
    Version() {
      return version;
    },
  };
}

function createUiMock() {
  const node = (kind, props, children = [], control = undefined) => ({
    kind,
    props,
    children,
    ...(control !== undefined ? { control } : {}),
  });
  return {
    col: (props, children) => node("col", props, children ?? []),
    row: (props, children) => node("row", props, children ?? []),
    settingsList: (props, rows) => node("settingsList", props, rows ?? []),
    settingsRow: (props, control) => node("settingsRow", props, [], control),
    switch: (props) => node("switch", props),
    select: (props) => node("select", props),
    button: (props) => node("button", props),
    loader: (props) => node("loader", props),
    text: (content, props) => node("text", props, [], content),
    badge: (props) => node("badge", props),
  };
}

function loadGuiPlugin() {
  const ui = createUiMock();
  const module = { exports: {} };
  const requireMock = (id) => {
    if (id === "@opencode/plugin") {
      return { defineWindow: (setup) => ({ setup }) };
    }
    if (id === "@opencode/ui") return ui;
    throw new Error(`Unexpected GUI plugin require: ${id}`);
  };
  new Function("require", "module", "exports", "task", guiJavaScript)(
    requireMock,
    module,
    module.exports,
    fakeTask,
  );
  return module.exports.default;
}

function ok(json) {
  // Desktop's Server.RpcAsync returns the RPC HTTP response body unchanged:
  // the method output is wrapped under `output`.
  return {
    ok: true,
    status: 200,
    json: { output: json },
    text: typeof json === "string" ? json : JSON.stringify({ output: json }),
  };
}

function fail(error, status = 500) {
  return { ok: false, status, error, text: "" };
}

function session(id, serverId, directory, title) {
  return { id, serverId, directory, title };
}

function createHost(options = {}) {
  const {
    routed = null,
    open = [],
    tabs = [],
    servers = [{ key: "local", name: "Local", isLocal: true, current: true, state: "ready" }],
    currentServer = "local",
    route = { kind: "home" },
    model = null,
    rpc = async () => ok({}),
  } = options;

  const state = {
    routed,
    open: [...open],
    tabs: [...tabs],
    currentServer,
    route,
    model,
    servers,
  };
  const sessionsByKey = new Map();
  const addSession = (item) => {
    if (item) sessionsByKey.set(`${item.serverId}\n${item.id}`, item);
  };
  if (routed) addSession(routed);
  for (const item of open) addSession(item);

  const calls = [];
  const commands = [];
  const settingsPages = [];
  const toasts = [];
  const openedSettings = [];
  const eventSubscriptions = [];
  const eventCallbacks = [];
  const signalCallbacks = {
    routed: [],
    changed: [],
    route: [],
    servers: [],
    serverConnected: [],
    disposing: [],
  };

  const Sessions = {
    Routed: () => state.routed,
    Get: (sessionId, serverId) =>
      sessionsByKey.get(`${serverId}\n${sessionId}`) ??
      state.open.find((item) => item.id === sessionId && item.serverId === serverId) ??
      null,
    Open: () => state.open,
    RoutedChanged: {
      Connect(callback) {
        signalCallbacks.routed.push(callback);
        return { Connected: true, Disconnect() {} };
      },
    },
    Changed: {
      Connect(callback) {
        signalCallbacks.changed.push(callback);
        return { Connected: true, Disconnect() {} };
      },
    },
  };
  const Tabs = { List: () => state.tabs };
  const Server = {
    async RpcAsync(rpcId, method, input, requestOptions = {}) {
      calls.push({ rpcId, method, input, options: requestOptions });
      return rpc(rpcId, method, input, requestOptions);
    },
    OnEvent(prefix, requestOptions) {
      eventSubscriptions.push({ prefix, options: requestOptions });
      return {
        Connect(callback) {
          eventCallbacks.push({ prefix, options: requestOptions, callback });
          return { Connected: true, Disconnect() {} };
        },
        Once() {
          return { Connected: true, Disconnect() {} };
        },
        Wait() {
          return Promise.resolve([undefined]);
        },
      };
    },
    Connected: {
      Connect(callback) {
        signalCallbacks.serverConnected.push(callback);
        return { Connected: true, Disconnect() {} };
      },
    },
  };
  const Servers = {
    Current: () => state.currentServer,
    List: () => state.servers,
    Changed: {
      Connect(callback) {
        signalCallbacks.servers.push(callback);
        return { Connected: true, Disconnect() {} };
      },
    },
  };
  const Composer = { Model: () => state.model };
  const Layout = {
    OpenSettings: (pageId) => {
      openedSettings.push(pageId);
    },
  };
  const Toast = {
    Show: (spec) => {
      toasts.push(spec);
      return { Dismiss() {}, Update() {} };
    },
    Info: (title, description) => {
      toasts.push({ title, description, variant: "default" });
      return { Dismiss() {}, Update() {} };
    },
    Success: (title, description) => {
      toasts.push({ title, description, variant: "success" });
      return { Dismiss() {}, Update() {} };
    },
    Error: (title, description) => {
      toasts.push({ title, description, variant: "error" });
      return { Dismiss() {}, Update() {} };
    },
  };
  const App = {
    Route: () => state.route,
    RouteChanged: {
      Connect(callback) {
        signalCallbacks.route.push(callback);
        return { Connected: true, Disconnect() {} };
      },
    },
  };
  const services = {
    Sessions,
    Tabs,
    Server,
    Servers,
    Composer,
    Layout,
    Toast,
    App,
  };
  const ctx = {
    id: "opencode-offpeak",
    GetService: (name) => {
      if (!(name in services)) throw new Error(`Unexpected service ${name}`);
      return services[name];
    },
    CreateSignal: () => createSignal(),
    AddCommand: (spec) => {
      commands.push(spec);
      return { Withdraw() {}, Refresh() {} };
    },
    AddSettingsPage: (spec) => {
      settingsPages.push(spec);
      return { Withdraw() {}, Refresh() {} };
    },
    Disposing: {
      Connect(callback) {
        signalCallbacks.disposing.push(callback);
        return { Connected: true, Disconnect() {} };
      },
    },
  };

  const plugin = loadGuiPlugin();
  plugin.setup(ctx);

  return {
    ctx,
    state,
    calls,
    commands,
    settingsPages,
    toasts,
    openedSettings,
    eventSubscriptions,
    addSession,
    emitRouted(next) {
      state.routed = next;
      if (next) {
        addSession(next);
        if (!state.open.some((item) => item.id === next.id && item.serverId === next.serverId)) {
          state.open.push(next);
        }
      }
      for (const callback of signalCallbacks.routed) callback(next ?? undefined);
    },
    emitSessionChanged(next) {
      if (next) addSession(next);
      for (const callback of signalCallbacks.changed) callback(next);
    },
    emitRoute(next) {
      state.route = next;
      for (const callback of signalCallbacks.route) callback(next);
    },
    emitServersChanged() {
      for (const callback of signalCallbacks.servers) callback();
    },
    emitServerConnected(connected = true) {
      for (const callback of signalCallbacks.serverConnected) callback(connected);
    },
    emitEvent(event) {
      for (const subscription of eventCallbacks) {
        if (event.type.startsWith(subscription.prefix)) {
          subscription.callback(event);
        }
      }
    },
    dispose() {
      for (const callback of signalCallbacks.disposing) callback();
    },
  };
}

function allNodes(node, output = []) {
  if (!node) return output;
  output.push(node);
  for (const child of node.children ?? []) allNodes(child, output);
  if (node.control) allNodes(node.control, output);
  return output;
}

function findRow(tree, id) {
  return allNodes(tree).find((node) => node.kind === "settingsRow" && node.props.id === id);
}

function findControl(row, kind) {
  assert.ok(row, `missing row ${row?.props?.id}`);
  return row.control?.kind === kind
    ? row.control
    : allNodes(row.control).find((node) => node.kind === kind);
}

function viewMock() {
  return {
    Memo: (_key, _version, build) => build(),
    Handler: (callback) => callback,
  };
}

async function waitFor(check, message = "condition was not met", timeoutMs = 1000) {
  const end = Date.now() + timeoutMs;
  let last;
  while (Date.now() < end) {
    try {
      last = check();
      if (last) return last;
    } catch (error) {
      last = error;
    }
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.fail(`${message} (last: ${last})`);
}

const remoteSession = session("ses_remote", "remote", "/work/app", "Fix login");
const statusOutput = (overrides = {}) => ({
  client: {
    defaults: { cli: "ON", desktop: "OFF", acp: "ON" },
    session: {
      sessionID: "ses_remote",
      ownership: "desktop",
      protection: "OFF",
      source: "client-default",
    },
    ...overrides,
  },
});

test("the Psychoscript GUI manifest is self-contained and targets the OpenCode 2.6+ contract", async () => {
  const manifest = await readFile(guiManifestPath, "utf8");
  assert.match(manifest, /^id = "opencode-offpeak"$/m);
  assert.match(manifest, /^contract = "1\.22"$/m);
  assert.match(manifest, /^entry = "init\.ts"$/m);
  assert.match(manifest, /^capabilities = \["server-rpc"\]$/m);
  assert.doesNotMatch(guiSource, /OffpeakEngine|\/server\.js|engine\.js|store\.js/);
  assert.doesNotMatch(guiSource, /from "solid-js|from "@opencode\/plugin\/gui"/);
  const requires = [...guiJavaScript.matchAll(/require\("([^"]+)"\)/g)].map((match) => match[1]);
  assert.deepEqual([...new Set(requires)].sort(), ["@opencode/plugin", "@opencode/ui"]);
});

test("the Desktop plugin registers its settings page, commands, routed chat and event stream", async () => {
  const host = createHost({
    routed: remoteSession,
    open: [remoteSession],
    servers: [
      { key: "local", name: "Local", isLocal: true, current: false, state: "ready" },
      { key: "remote", name: "Remote", isLocal: false, current: true, state: "ready" },
    ],
    currentServer: "remote",
    rpc: async (_rpcId, method, input) => {
      if (method === "control" && input.action === "client-register") {
        return ok(statusOutput());
      }
      return ok({});
    },
  });

  await waitFor(
    () => host.calls.some((call) => call.input?.action === "client-register"),
    "the routed session was not registered",
  );

  assert.deepEqual(
    host.calls.find((call) => call.input?.action === "client-register"),
    {
      rpcId: "opencode-offpeak",
      method: "control",
      input: { action: "client-register", client: "desktop", sessionID: "ses_remote" },
      options: { server: "remote", directory: "/work/app" },
    },
  );

  const settingsCommand = host.commands.find((command) => command.id === "settings");
  assert.ok(settingsCommand);
  settingsCommand.run();
  assert.deepEqual(host.openedSettings, ["opencode-offpeak"]);

  const slashCommand = host.commands.find((command) => command.slash?.name === "offpeak");
  assert.ok(slashCommand);
  assert.equal(slashCommand.slash.arguments, true);
  assert.equal(slashCommand.section, "session");

  assert.equal(host.settingsPages.length, 1);
  const page = host.settingsPages[0];
  assert.equal(page.id, "opencode-offpeak");
  assert.equal(page.icon, "server");
  assert.equal(page.title, "Offpeak");
  assert.match(page.description, /Two global switches/);
  assert.deepEqual(
    page.entries.map((entry) => entry.id),
    ["cli-protection", "desktop-protection", "chat-protection", "effective"],
  );
  assert.equal(typeof page.render, "function");
  assert.deepEqual(host.eventSubscriptions, [
    { prefix: "rpc.opencode-offpeak.", options: { allServers: true } },
  ]);
  host.dispose();
});

test("the settings page reads and writes the routed chat's own server after Settings clears the routed session", async () => {
  let desktop = "OFF";
  let sessionProtection = "OFF";
  let sessionOverride;
  let failActions = false;
  const host = createHost({
    routed: remoteSession,
    open: [remoteSession],
    servers: [
      { key: "local", name: "Local", isLocal: true, current: false, state: "ready" },
      { key: "remote", name: "Remote", isLocal: false, current: true, state: "ready" },
    ],
    currentServer: "local",
    route: { kind: "settings", settingsPage: "opencode-offpeak" },
    rpc: async (_rpcId, method, input) => {
      if (failActions) return fail("remote offline");
      if (method !== "control") return ok({});
      if (input.action === "client-register") return ok(statusOutput());
      if (input.action === "client") return ok(statusOutput());
      if (input.action === "client-set") {
        if (input.client === "desktop") desktop = input.protection === "off" ? "OFF" : "ON";
        return ok({
          client: {
            defaults: { cli: "ON", desktop, acp: "ON" },
            session: {
              sessionID: "ses_remote",
              ownership: "desktop",
              protection: sessionProtection,
              source: "client-default",
            },
          },
        });
      }
      if (input.action === "session-set") {
        sessionProtection = input.protection === "off" ? "OFF" : "ON";
        sessionOverride = input.protection === "auto" ? undefined : input.protection;
        return ok({
          client: {
            defaults: { cli: "ON", desktop, acp: "ON" },
            session: {
              sessionID: "ses_remote",
              ownership: "desktop",
              protection: sessionProtection,
              source: sessionOverride ? "session-override" : "client-default",
              ...(sessionOverride ? { override: sessionOverride } : {}),
            },
          },
        });
      }
      return ok({});
    },
  });
  // The initial route opens Settings directly; Routed() is null there, but the
  // remembered chat still selects its owning remote server.
  host.state.routed = null;
  host.emitRoute({ kind: "settings", settingsPage: "opencode-offpeak" });

  await waitFor(
    () => host.calls.some((call) => call.method === "control" && call.input?.action === "client"),
    "the settings page did not read client status",
  );
  const readCall = host.calls.find((call) => call.input?.action === "client");
  assert.deepEqual(readCall, {
    rpcId: "opencode-offpeak",
    method: "control",
    input: { action: "client", sessionID: "ses_remote" },
    options: { server: "remote", directory: "/work/app" },
  });

  const page = host.settingsPages[0];
  await waitFor(() => {
    const candidate = page.render(viewMock(), {});
    const row = findRow(candidate, "desktop-protection");
    return row && findControl(row, "switch").props.disabled === false ? candidate : undefined;
  }, "the settings page did not finish loading status");
  let tree = page.render(viewMock(), {});
  let cliRow = findRow(tree, "cli-protection");
  let desktopRow = findRow(tree, "desktop-protection");
  let chatRow = findRow(tree, "chat-protection");
  const effectiveRow = findRow(tree, "effective");
  assert.ok(cliRow);
  assert.equal(findControl(cliRow, "switch").props.checked, true);
  assert.equal(findControl(desktopRow, "switch").props.checked, false);
  assert.equal(findControl(chatRow, "select").props.value, "auto");
  assert.match(
    findControl(chatRow, "select").props.options[0].label,
    /Follow Desktop global \(OFF\)/,
  );
  assert.match(effectiveRow.props.description, /may run immediately/);

  // Turning Desktop protection ON writes only the desktop field and returns
  // the session's effective status.
  findControl(desktopRow, "switch").props.onChange({ checked: true });
  await waitFor(() => host.calls.some((call) => call.input?.action === "client-set"));
  const desktopSet = host.calls.find((call) => call.input?.action === "client-set");
  assert.deepEqual(desktopSet.input, {
    action: "client-set",
    client: "desktop",
    protection: "on",
    sessionID: "ses_remote",
  });
  assert.equal(desktopSet.options.server, "remote");
  tree = await waitFor(() => {
    const candidate = page.render(viewMock(), {});
    const row = findRow(candidate, "desktop-protection");
    const noticeRow = findRow(candidate, "offpeak-notice");
    return row &&
      findControl(row, "switch").props.checked === true &&
      noticeRow?.props.description.includes("Desktop protection is now ON")
      ? candidate
      : undefined;
  }, "the Desktop switch did not update the page");
  desktopRow = findRow(tree, "desktop-protection");
  assert.equal(findControl(desktopRow, "switch").props.checked, true);
  assert.match(findRow(tree, "offpeak-notice").props.description, /Desktop protection is now ON/);
  assert.match(
    findRow(tree, "offpeak-notice").props.description,
    /CLI protection is ON and was not changed/,
  );

  // Per-chat Always protect targets the same remote server and updates the selector.
  chatRow = findRow(tree, "chat-protection");
  findControl(chatRow, "select").props.onChange({ value: "on" });
  await waitFor(() => host.calls.some((call) => call.input?.action === "session-set"));
  const sessionSet = host.calls.find((call) => call.input?.action === "session-set");
  assert.deepEqual(sessionSet.input, {
    action: "session-set",
    sessionID: "ses_remote",
    protection: "on",
  });
  assert.equal(sessionSet.options.server, "remote");
  tree = await waitFor(() => {
    const candidate = page.render(viewMock(), {});
    const row = findRow(candidate, "chat-protection");
    const noticeRow = findRow(candidate, "offpeak-notice");
    return row &&
      findControl(row, "select").props.value === "on" &&
      noticeRow?.props.description.includes("This chat always waits")
      ? candidate
      : undefined;
  }, "the chat override did not update the page");
  chatRow = findRow(tree, "chat-protection");
  assert.equal(findControl(chatRow, "select").props.value, "on");
  assert.match(findRow(tree, "offpeak-notice").props.description, /This chat always waits/);
  assert.equal(findRow(tree, "effective").props.description.includes("wait for off-peak"), true);

  // CLI protection writes only CLI and never changes Desktop.
  cliRow = findRow(tree, "cli-protection");
  findControl(cliRow, "switch").props.onChange({ checked: false });
  await waitFor(
    () => host.calls.filter((call) => call.input?.action === "client-set").length === 2,
  );
  assert.deepEqual(host.calls.at(-1).input, {
    action: "client-set",
    client: "cli",
    protection: "off",
    sessionID: "ses_remote",
  });

  // A failed RPC renders an actionable error and Retry re-reads status.
  failActions = true;
  tree = page.render(viewMock(), {});
  findControl(findRow(tree, "cli-protection"), "switch").props.onChange({ checked: true });
  await waitFor(() => host.calls.at(-1).input?.action === "client-set" && host.calls.length > 4);
  await new Promise((resolve) => setTimeout(resolve, 0));
  tree = page.render(viewMock(), {});
  const errorRow = findRow(tree, "offpeak-error");
  assert.ok(errorRow);
  assert.equal(errorRow.props.description, "remote offline");
  const retry = findControl(errorRow, "button");
  assert.ok(retry);
  failActions = false;
  const beforeReads = host.calls.filter((call) => call.input?.action === "client").length;
  retry.props.onPress();
  await waitFor(
    () => host.calls.filter((call) => call.input?.action === "client").length > beforeReads,
    "Retry did not re-read status",
  );
  host.dispose();
});

test("the settings page shows a no-chat fallback and uses the local server when no chat is open", async () => {
  const host = createHost({
    routed: null,
    open: [],
    tabs: [],
    servers: [{ key: "local", name: "Local", isLocal: true, current: true, state: "ready" }],
    currentServer: "local",
    route: { kind: "settings", settingsPage: "opencode-offpeak" },
    rpc: async (_rpcId, method, input) => {
      if (method === "control" && input.action === "client") {
        return ok({ client: { defaults: { cli: "ON", desktop: "ON", acp: "ON" } } });
      }
      return ok({});
    },
  });

  await waitFor(
    () => host.calls.some((call) => call.input?.action === "client"),
    "the no-chat settings page did not load status",
  );
  const page = host.settingsPages[0];
  await waitFor(() => {
    const candidate = page.render(viewMock(), {});
    const row = findRow(candidate, "cli-protection");
    return row && findControl(row, "switch").props.disabled === false ? candidate : undefined;
  }, "the no-chat settings page did not finish loading status");
  const tree = page.render(viewMock(), {});
  assert.ok(findRow(tree, "no-session"));
  assert.equal(findRow(tree, "chat-protection"), undefined);
  const cliRow = findRow(tree, "cli-protection");
  assert.equal(findControl(cliRow, "switch").props.disabled, false);
  assert.equal(
    host.calls.find((call) => call.input?.action === "client").input.sessionID,
    undefined,
  );
  assert.equal(host.calls.find((call) => call.input?.action === "client").options.server, "local");
  host.dispose();
});

test("Desktop slash commands call the server's shared command RPC and report toasts", async () => {
  let commandResponse = ok({
    text: "Desktop protection: OFF\nCLI protection: ON (not modified)\nACP protection: ON (not modified)",
  });
  const host = createHost({
    routed: session("ses_remote", "remote", "/work/app", "Fix login"),
    open: [session("ses_remote", "remote", "/work/app", "Fix login")],
    servers: [
      { key: "local", name: "Local", isLocal: true, current: false, state: "ready" },
      { key: "remote", name: "Remote", isLocal: false, current: true, state: "ready" },
    ],
    currentServer: "remote",
    model: { providerId: "opencode-go", modelId: "deepseek-v4.1-flash", name: "DeepSeek" },
    rpc: async (_rpcId, method, input) => {
      if (method === "command") return commandResponse;
      if (method === "control" && input.action === "client-register") return ok(statusOutput());
      return ok({});
    },
  });

  const command = host.commands.find((candidate) => candidate.slash?.name === "offpeak");
  assert.ok(command);
  await command.run("desktop off");

  const commandCall = host.calls.find((call) => call.method === "command");
  assert.deepEqual(commandCall, {
    rpcId: "opencode-offpeak",
    method: "command",
    input: {
      input: "desktop off",
      surface: "desktop",
      sessionID: "ses_remote",
      providerID: "opencode-go",
      modelID: "deepseek-v4.1-flash",
    },
    options: { server: "remote", directory: "/work/app" },
  });
  assert.equal(host.toasts.at(-1).variant, "success");
  assert.match(host.toasts.at(-1).description, /^Desktop protection: OFF$/m);
  assert.match(host.toasts.at(-1).description, /ACP protection: ON \(not modified\)/);
  assert.equal(host.toasts.at(-1).duration, 12);

  // No input defaults to status.
  await command.run();
  assert.equal(host.calls.filter((call) => call.method === "command").at(-1).input.input, "status");

  commandResponse = fail("remote offline");
  await command.run("status");
  assert.equal(host.toasts.at(-1).variant, "error");
  assert.equal(host.toasts.at(-1).description, "remote offline");
  host.dispose();
});

test("Desktop reports no-server command failures as error toasts", async () => {
  const host = createHost({
    routed: null,
    open: [],
    tabs: [],
    servers: [],
    currentServer: null,
    rpc: async () => ok({}),
  });
  const command = host.commands.find((candidate) => candidate.slash?.name === "offpeak");
  assert.ok(command);
  await command.run("status");
  assert.equal(host.toasts.at(-1).variant, "error");
  assert.match(host.toasts.at(-1).description, /No OpenCode server is available/);
  host.dispose();
});

test("Desktop shows server hold and resume events as non-chat toasts with second-based durations", () => {
  const host = createHost({
    routed: remoteSession,
    open: [remoteSession],
    rpc: async (_rpcId, method, input) => {
      if (method === "control" && input.action === "client-register") return ok(statusOutput());
      return ok({});
    },
  });
  host.emitEvent({
    type: "rpc.opencode-offpeak.hold",
    data: { sessionID: "ses_remote", display: "04:00 UTC" },
  });
  assert.equal(host.toasts.length, 1);
  assert.equal(host.toasts[0].title, "OpenCode Offpeak");
  assert.match(host.toasts[0].description, /request held until 04:00 UTC/);
  assert.equal(host.toasts[0].variant, "default");
  assert.equal(host.toasts[0].duration, 15);

  host.emitEvent({ type: "rpc.opencode-offpeak.hold", data: {} });
  assert.equal(host.toasts.length, 1);

  host.emitEvent({
    type: "rpc.opencode-offpeak.resume",
    data: { sessionID: "ses_remote", kind: "override" },
  });
  assert.equal(host.toasts.at(-1).variant, "success");
  assert.match(host.toasts.at(-1).description, /Protection is OFF for this chat/);
  assert.equal(host.toasts.at(-1).duration, 8);

  host.emitEvent({
    type: "rpc.opencode-offpeak.resume",
    data: { sessionID: "ses_remote", kind: "continuation" },
  });
  assert.match(host.toasts.at(-1).description, /Continuing this chat from where it stopped/);
  host.dispose();
});
