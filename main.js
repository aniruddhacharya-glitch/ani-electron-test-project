const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const Sentry = require("@sentry/electron/main");

Sentry.init({
  dsn: "https://2523ca8b555a4bc0542cdd46c9fe2149@o88872.ingest.us.sentry.io/4511174781108224",
  debug: true,
  environment: "development",
  // Uncomment to enable session tracking
  // autoSessionTracking: true,
});

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 650,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.loadFile("index.html");
  mainWindow.webContents.openDevTools();
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// --- IPC handlers for Sentry demo actions ---

ipcMain.handle("throw-main-error", () => {
  throw new Error("Unhandled error in main process");
});

ipcMain.handle("capture-main-exception", () => {
  Sentry.captureException(new Error("Manually captured exception in main process"));
  return "Exception captured in main process";
});

ipcMain.handle("capture-main-message", () => {
  Sentry.captureMessage("Hello from the main process!", "info");
  return "Message captured in main process";
});

ipcMain.handle("set-main-user", () => {
  Sentry.setUser({ id: "main-42", email: "main@example.com", username: "mainuser" });
  return "User set in main process";
});

ipcMain.handle("add-main-breadcrumb", () => {
  Sentry.addBreadcrumb({
    category: "ui",
    message: "Button clicked in main process context",
    level: "info",
  });
  return "Breadcrumb added in main process";
});

ipcMain.handle("start-main-transaction", async () => {
  const span = Sentry.startInactiveSpan({ name: "main-process-task", op: "task" });
  await new Promise((r) => setTimeout(r, 200));
  span.end();
  return "Transaction/span completed in main process";
});
