// Sentry is initialized in preload.js and exposed as window.sentryAPI

function log(msg) {
  const el = document.getElementById("log");
  const line = document.createElement("div");
  line.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  el.prepend(line);
}

// --- Renderer-side actions ---

document.getElementById("btn-renderer-error").addEventListener("click", () => {
  throw new Error("Unhandled error thrown in renderer process");
});

document.getElementById("btn-renderer-capture").addEventListener("click", () => {
  window.sentryAPI.captureException("Manually captured exception in renderer");
  log("Renderer: exception captured");
});

document.getElementById("btn-renderer-message").addEventListener("click", () => {
  window.sentryAPI.captureMessage("Hello from the renderer process!", "info");
  log("Renderer: message captured");
});

document.getElementById("btn-renderer-user").addEventListener("click", () => {
  window.sentryAPI.setUser({ id: "renderer-99", email: "renderer@example.com", username: "rendereruser" });
  log("Renderer: user set");
});

document.getElementById("btn-renderer-breadcrumb").addEventListener("click", () => {
  window.sentryAPI.addBreadcrumb({ category: "ui", message: "Demo button clicked in renderer", level: "info" });
  log("Renderer: breadcrumb added");
});

document.getElementById("btn-renderer-transaction").addEventListener("click", async () => {
  await window.sentryAPI.startSpan("renderer-task", "ui.action");
  log("Renderer: transaction/span completed");
});

document.getElementById("btn-renderer-promise").addEventListener("click", () => {
  Promise.reject(new Error("Unhandled promise rejection in renderer"));
});

// --- Main-process-side actions (via IPC) ---

async function callMain(fn, label) {
  try {
    const result = await window.electronAPI[fn]();
    log(`Main: ${result ?? label}`);
  } catch (err) {
    log(`Main error caught in renderer: ${err.message}`);
  }
}

document.getElementById("btn-main-error").addEventListener("click", () =>
  callMain("throwMainError", "error thrown")
);
document.getElementById("btn-main-capture").addEventListener("click", () =>
  callMain("captureMainException", "exception captured")
);
document.getElementById("btn-main-message").addEventListener("click", () =>
  callMain("captureMainMessage", "message captured")
);
document.getElementById("btn-main-user").addEventListener("click", () =>
  callMain("setMainUser", "user set")
);
document.getElementById("btn-main-breadcrumb").addEventListener("click", () =>
  callMain("addMainBreadcrumb", "breadcrumb added")
);
document.getElementById("btn-main-transaction").addEventListener("click", () =>
  callMain("startMainTransaction", "transaction completed")
);
