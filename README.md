# DEVxGPT - Local AI Chat with Code Generation

A beautiful, minimal desktop application for local AI-powered code generation and chat using Ollama models. Built with Electron, React, and TypeScript.

## ✨ Features

- **💻 Local AI Processing** - Run AI models locally without internet using Ollama
- **🎯 Multiple Model Support** - Auto-detect and switch between installed Ollama models
- **📝 Syntax-Highlighted Code** - Beautiful code display with full syntax highlighting (Red, Green, Blue, Yellow, White colors)
- **📋 One-Click Copy** - Copy code blocks with a single click
- **💬 Chat History** - Save and access previous conversations in the sidebar
- **⏹️ Interrupt Generation** - Stop AI generation mid-process with the Stop button
- **🎨 Clean White UI** - Minimal, professional interface with perfect readability
- **⚡ Auto-Start Ollama** - Ollama runs automatically when the app launches
- **🖥️ Desktop Integration** - Taskbar icon, application menu, and start menu shortcuts

## 📋 Requirements

### System Requirements
- **OS**: Linux, macOS, or Windows
- **RAM**: 8GB minimum (16GB recommended for large models)
- **Storage**: 10GB+ for Ollama and AI models

### Software Requirements
- **Ollama** - Download from [ollama.ai](https://ollama.ai)
  - Install and run `ollama pull <model_name>` to download models
  - Supported models: phi, codellama:7b, qwen2.5-coder:3b, and more

### Recommended Models
```bash
ollama pull qwen2.5-coder:3b   # 3B parameters - Fast and accurate
ollama pull phi                  # 2.7B parameters - Very fast
ollama pull codellama:7b         # 7B parameters - Better quality
```

## 🚀 Installation

### Linux (Fedora, Ubuntu, Debian)

#### Option 1: Pre-built AppImage (Recommended)

1. **Download** the AppImage from the releases page
2. **Make it executable:**
   ```bash
   chmod +x DEVxGPT-1.0.0.AppImage
   ```
3. **Move to applications:**
   ```bash
   sudo mkdir -p /opt/DEVxGPT
   sudo mv DEVxGPT-1.0.0.AppImage /opt/DEVxGPT/
   ```
4. **Create command-line launcher:**
   ```bash
   sudo tee /usr/local/bin/devxgpt > /dev/null << 'EOF'
   #!/bin/bash
   export APPIMAGE_EXTRACT_AND_RUN=1
   if [ -z "$DISPLAY" ]; then
       export DISPLAY=:0
   fi
   nohup /opt/DEVxGPT/DEVxGPT-1.0.0.AppImage "$@" > /tmp/devxgpt.log 2>&1 &
   echo "DEVxGPT starting... (click the window in your taskbar)"
   EOF
   sudo chmod +x /usr/local/bin/devxgpt
   ```

#### Option 2: Build from Source

```bash
# Clone the repository
git clone https://github.com/yourusername/devxgpt.git
cd devxgpt

# Install dependencies
npm install

# Build the application
npm run build

# Package as AppImage
npm run package

# Run in development mode
npm run dev

# Start with Electron
npm start
```

### macOS

```bash
# Install via Homebrew (if available)
brew install devxgpt

# Or build from source
npm install
npm run build
npm run package
```

### Windows

1. Download the NSIS installer from releases
2. Run `DEVxGPT-Setup-1.0.0.exe`
3. Follow the installation wizard
4. The app will appear in Start Menu and create a Desktop shortcut

## 📖 Usage

### Launch the Application

**Method 1: Application Menu**
- Press Super key (Windows key)
- Type "devxgpt"
- Click the DEVxGPT icon

**Method 2: Command Line**
```bash
devxgpt
```

**Method 3: File Manager**
- Navigate to `/opt/DEVxGPT/` (or wherever installed)
- Double-click `DEVxGPT-1.0.0.AppImage`

### Using the App

1. **Wait for startup** - Ollama starts automatically (5-10 seconds)
2. **Check status** - Green indicator shows "X models" when ready
3. **Select model** - Choose from dropdown in the input bar
4. **Ask a question** - Type your query in the input field
5. **Press Ctrl+Enter** or click send button to submit
6. **Get response** - AI generates text and code
7. **Copy code** - Click the "Copy" button on any code block
8. **Stop generation** - Click the red "Stop" button if needed
9. **View history** - Previous chats appear in the left sidebar

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl+Enter` | Send message |
| `Ctrl+Q` | Exit application |
| `Ctrl+R` | Reload application |
| `Ctrl+Shift+I` | Open Developer Tools |

## 🔧 Configuration

### Ollama Setup

**Check installed models:**
```bash
ollama list
```

**Download a model:**
```bash
ollama pull qwen2.5-coder:3b
```

**Run model directly (for testing):**
```bash
ollama run qwen2.5-coder:3b "Hello, tell me about yourself"
```

### Default Ollama Settings
- **Address**: http://localhost:11434
- **Auto-start**: Enabled (enabled by desktop app)

## 🛠️ Development

### Project Structure

```
devxgpt/
├── components/          # React components
│   └── ui/             # Reusable UI components
├── renderer/           # Electron renderer process
│   ├── src/
│   │   ├── App.tsx     # Main app component
│   │   ├── index.tsx   # React entry point
│   │   └── vite-env.d.ts
│   └── index.html
├── lib/                # Utility functions
│   └── utils.ts
├── assets/             # App icons and images
├── main.js             # Electron main process
├── package.json        # Project metadata and dependencies
├── tsconfig.json       # TypeScript configuration
├── tailwind.config.ts  # Tailwind CSS configuration
└── vite.config.ts      # Vite bundler configuration
```

### Install Dependencies

```bash
npm install
```

### Development Environment

Start development server:
```bash
npm run dev
```

In a new terminal, start Electron with dev server:
```bash
npm run electron:dev
```

### Build Commands

```bash
# Type check and build
npm run build

# Create installable packages
npm run package

# Run production app
npm start
```

## 🐛 Troubleshooting

### App Won't Open

**Problem**: Click the app but nothing happens

**Solution 1**: Check if Ollama is running
```bash
curl http://localhost:11434/api/tags
```

**Solution 2**: Check app logs
```bash
tail -f /tmp/devxgpt.log
```

**Solution 3**: Run with debug info
```bash
DISPLAY=:0 /opt/DEVxGPT/DEVxGPT-1.0.0.AppImage
```

### No Models Detected

**Problem**: Status shows "Ollama not running"

**Solution**: Start Ollama manually
```bash
ollama serve
```

Or reinstall the app to ensure auto-start scripts are set up correctly.

### Generation Too Slow

**Problem**: AI responses are very slow

**Causes & Solutions**:
1. **Model too large**: Use smaller models (phi, qwen2.5-coder:3b)
2. **Other processes running**: Close unnecessary applications
3. **CPU throttling**: Check system performance settings
4. **RAM limited**: Increase available RAM

### Memory Issues

**Problem**: App crashes or system slows down

**Solutions**:
1. Use smaller models (3B-7B parameters)
2. Reduce simultaneously open applications
3. Check system memory: `free -h`

### AppImage Won't Run

**Problem**: "FUSE error" or permission denied

**Solution**:
```bash
# Make executable
chmod +x /opt/DEVxGPT/DEVxGPT-1.0.0.AppImage

# Set environment variable for extract-and-run mode
export APPIMAGE_EXTRACT_AND_RUN=1
/opt/DEVxGPT/DEVxGPT-1.0.0.AppImage
```

### Can't Copy Code

**Problem**: Copy button doesn't work

**Solution**: Check browser developer tools for errors
```bash
npm run dev  # Start dev mode to see console logs
```

## 📝 Features Explained

### Model Auto-Detection
The app polls Ollama every 5 seconds to detect:
- Installed models
- Available models
- Connection status

### Code Syntax Highlighting
Automatically detects code language and applies syntax highlighting:
- **Red** - Keywords, operators
- **Green** - Strings
- **Blue** - Variables, functions
- **Yellow** - Numbers, booleans
- **White** - Text, comments

### Interrupt Button
Click the red "Stop" button to:
- Cancel current AI generation
- Free up system resources
- Mark response as "[Generation interrupted]"

### Chat History
Access previous conversations:
- Left sidebar shows all chat history
- Click any history item to load
- Delete with trash icon on hover
- Auto-saves all conversations

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- **Ollama** - For local LLM support
- **Electron** - For desktop application framework
- **React** - For UI framework
- **Tailwind CSS** - For styling
- **Lucide React** - For beautiful icons

## 📞 Support

For issues, questions, or suggestions:

1. Check the [Troubleshooting](#-troubleshooting) section
2. Review existing issues on GitHub
3. Create a new issue with detailed information
4. Include logs from `/tmp/devxgpt.log`

## 🚀 Roadmap

Future features planned:
- [ ] Model parameter customization
- [ ] Export conversations to markdown/PDF
- [ ] Code execution in sandbox
- [ ] Multiple workspace support
- [ ] Custom model training
- [ ] Web UI version
- [ ] Mobile app companion

## 📊 Performance Tips

1. **Use SSD** - Faster model loading
2. **16GB+ RAM** - For larger models
3. **Fast CPU** - Enables faster generation
4. **Close other apps** - Frees up resources
5. **Use smaller models first** - Then upgrade as needed

## 🎯 Quick Tips

- Press **Ctrl+Enter** to send messages faster
- **Interrupt** long-running generations with the Stop button
- Use **chat history** to build on previous conversations
- **Copy code** with one click and paste directly
- **Switch models** mid-conversation for different responses

---

**Made with ❤️ for developers**

Version 1.0.0 • Last Updated: April 2026
