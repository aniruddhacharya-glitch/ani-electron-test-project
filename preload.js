const { contextBridge, ipcRenderer } = require("electron");
const Sentry = require("@sentry/electron/renderer");

Sentry.init({
  dsn: "https://2523ca8b555a4bc0542cdd46c9fe2149@o88872.ingest.us.sentry.io/4511174781108224",
  debug: true,
  integrations: (integrations) => integrations.filter((i) => i.name !== "Dedupe"),
});

contextBridge.exposeInMainWorld("sentryAPI", {
  captureException: (msg) => Sentry.captureException(new Error(msg)),
  captureMessage: (msg, level) => Sentry.captureMessage(msg, level ?? "info"),
  setUser: (user) => Sentry.setUser(user),
  addBreadcrumb: (crumb) => Sentry.addBreadcrumb(crumb),
  startSpan: async (name, op) => {
    const span = Sentry.startInactiveSpan({ name, op });
    await new Promise((r) => setTimeout(r, 150));
    span.end();
  },
});

contextBridge.exposeInMainWorld("electronAPI", {
  throwMainError: () => ipcRenderer.invoke("throw-main-error"),
  captureMainException: () => ipcRenderer.invoke("capture-main-exception"),
  captureMainMessage: () => ipcRenderer.invoke("capture-main-message"),
  setMainUser: () => ipcRenderer.invoke("set-main-user"),
  addMainBreadcrumb: () => ipcRenderer.invoke("add-main-breadcrumb"),
  startMainTransaction: () => ipcRenderer.invoke("start-main-transaction"),
});
