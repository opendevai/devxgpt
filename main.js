const { app, BrowserWindow, Menu } = require("electron");
const path = require("node:path");
const { spawn } = require("child_process");
const os = require("os");
const fs = require("fs");

let ollamaProcess = null;
let mainWindow = null;

// Set app user model ID for Windows taskbar integration
if (process.platform === "win32") {
  app.setAppUserModelId("devxgpt.app");
}

// Start Ollama service
function startOllama() {
  if (ollamaProcess) return;

  try {
    const platform = os.platform();
    let ollamaCommand;

    // Detect OS and run appropriate Ollama command
    if (platform === "win32") {
      // Windows
      ollamaCommand = "ollama";
    } else if (platform === "darwin") {
      // macOS
      ollamaCommand = "/usr/local/bin/ollama";
    } else {
      // Linux
      ollamaCommand = "ollama";
    }

    // Spawn Ollama process
    ollamaProcess = spawn(ollamaCommand, ["serve"], {
      detached: true,
      stdio: "ignore",
    });

    console.log("Ollama service started");
  } catch (error) {
    console.log("Could not start Ollama automatically. Please start it manually.");
  }
}

function createWindow() {
  // Try to load icon, fallback gracefully if not found
  let iconPath = null;
  const possibleIconPaths = [
    path.join(__dirname, "assets", "icon.png"),
    path.join(__dirname, "assets", "icon.svg"),
  ];

  for (const iconFile of possibleIconPaths) {
    if (fs.existsSync(iconFile)) {
      iconPath = iconFile;
      break;
    }
  }
  
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: "#ffffff",
    ...(iconPath && { icon: iconPath }),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    },
  });

  // Create application menu
  createApplicationMenu();

  const devServerUrl = process.env.DEVXGPT_DEV_SERVER_URL;

  if (devServerUrl) {
    mainWindow.loadURL(devServerUrl);
    return;
  }

  mainWindow.loadFile(path.join(__dirname, "dist", "renderer", "index.html"));

  return mainWindow;
}

function createApplicationMenu() {
  const template = [
    {
      label: "File",
      submenu: [
        {
          label: "Exit",
          accelerator: "CmdOrCtrl+Q",
          click: () => {
            app.quit();
          },
        },
      ],
    },
    {
      label: "Edit",
      submenu: [
        { role: "undo" },
        { role: "redo" },
        { type: "separator" },
        { role: "cut" },
        { role: "copy" },
        { role: "paste" },
      ],
    },
    {
      label: "View",
      submenu: [
        { role: "reload" },
        { role: "forceReload" },
        { role: "toggleDevTools" },
      ],
    },
    {
      label: "Help",
      submenu: [
        {
          label: "About DEVxGPT",
          click: () => {
            // Could open an about window here
            console.log("DEVxGPT - Local AI Chat with Code Generation v1.0.0");
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.whenReady().then(() => {
  startOllama();
  createWindow();
});

app.on("window-all-closed", () => {
  mainWindow = null;
  
  // Clean up Ollama process on quit
  if (ollamaProcess) {
    try {
      ollamaProcess.kill();
    } catch (error) {
      console.log("Could not kill Ollama process");
    }
  }

  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (mainWindow === null) {
    createWindow();
  } else {
    mainWindow.show();
    mainWindow.focus();
  }
});
