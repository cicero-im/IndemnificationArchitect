# Indemnification Architect

A parametric legal drafting and analysis tool that transforms indemnification clauses into an interactive, visual, and educational experience.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-14+-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-blue)

![Main Interface](docs/screenshots/screenshot-main.png)

## What is This?

**Indemnification Architect** helps you:

1. **Draft indemnification clauses** by adjusting visual sliders that represent every component of a clause (obligation type, triggers, scope, caps, etc.). Each position generates production-quality legal text.

2. **Analyze existing clauses** by pasting text and having AI map it to slider positions, instantly visualizing the risk balance.

The tool surfaces risk alerts when your selected positions create problematic combinations — like uncapped indemnification with broad triggers that could bypass liability caps.

## Features

- **22 Adjustable Components**: Obligation type, triggers, scope, caps, notice, defense control, IP coverage, and more
- **Real-time Clause Generation**: Watch the legal text update as you adjust sliders
- **Risk Signal Alerts**: Visual warnings when combinations create escape hatches or gaps
- **Multi-Provider AI Support**: Works with Anthropic Claude, OpenAI GPT, Google Gemini, Groq, OpenRouter, or local Ollama
- **Secure API Key Storage**: Browser-encrypted key storage option (no server transmission)
- **Dark-Themed UI**: Professional legal drafting interface

### Component Sliders

Adjust each component along a spectrum from "Favors Party A" to "Favors Party B":

![Component Sliders](docs/screenshots/screenshot-sliders.png)

### Risk Signal Detection

The tool alerts you when slider combinations create problematic escape hatches or gaps:

![Risk Signals](docs/screenshots/screenshot-risk-signals.png)

## Quick Start

### Prerequisites

- **Node.js 18+** — [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **An LLM provider** — Choose one:
  - [Anthropic API key](https://console.anthropic.com/)
  - [OpenAI API key](https://platform.openai.com/)
  - [Google AI API key](https://aistudio.google.com/)
  - [Groq API key](https://console.groq.com/)
  - [OpenRouter API key](https://openrouter.ai/)
  - [Ollama](https://ollama.com/) (free, runs locally)

### Step-by-Step Setup

#### 1. Clone or Download the Project

```bash
# If you have git installed:
git clone <repository-url>
cd indemnification-architect

# Or download and extract the ZIP, then open the folder in your terminal
```

#### 2. Install Dependencies

```bash
npm install
```

This will download all required packages. It may take a minute or two.

#### 3. Configure Your LLM Provider

You have two options:

**Option A: Environment Variables (Recommended for Development)**

Create a file named `.env` in the project root:

```bash
# Copy the example file
cp .env.example .env

# Then edit .env with your API key
```

Add your API key to the `.env` file:

```env
# For Anthropic (Claude)
ANTHROPIC_API_KEY=sk-ant-your-key-here

# For OpenAI (GPT)
OPENAI_API_KEY=sk-your-key-here

# For Google (Gemini)
GOOGLE_API_KEY=your-key-here

# For Groq
GROQ_API_KEY=gsk_your-key-here

# For OpenRouter
OPENROUTER_API_KEY=sk-or-your-key-here

# For Ollama (local) - no API key needed, just the URL
OLLAMA_BASE_URL=http://localhost:11434
```

**Option B: Browser Storage (Configure in the App)**

You can also enter API keys directly in the Settings dialog after starting the app. These are encrypted and stored in your browser.

#### 4. Start the Application

```bash
npm run dev
```

You should see output like:
```
▲ Next.js 14.x.x
- Local:        http://localhost:3000
```

#### 5. Open in Your Browser

Navigate to [http://localhost:3000](http://localhost:3000)

## Using the Application

### Drafting Mode

1. **Adjust Sliders**: Each slider represents a component of the indemnification clause. Positions range from "Favors Party A" (left) to "Favors Party B" (right).

2. **Enable/Disable Components**: Use the checkbox next to each component to include or exclude it from the clause.

3. **Watch the Clause Update**: The right panel shows the generated clause text in real-time.

4. **Check Risk Signals**: The Risk Signal Panel shows warnings when your positions create problematic combinations.

5. **Export**: Use the export controls to copy the clause to your clipboard.

![Generated Clause Output](docs/screenshots/screenshot-clause-output.png)

### Analysis Mode

1. **Paste a Clause**: Click the "Paste or Upload Clause" section and paste your existing indemnification clause text.

2. **Click Analyze**: The AI will parse the clause and map it to slider positions.

3. **Review the Mapping**: Sliders will be set to match your clause. Components not found will be disabled.

4. **Modify as Needed**: Adjust sliders to change positions or enable/disable components to add/remove provisions.

![Analysis Mode](docs/screenshots/screenshot-analysis.png)

### Configuring LLM Providers

1. Click the **Settings** button in the header.

2. **Select a Provider**: Choose from Anthropic, OpenAI, Google, Groq, OpenRouter, or Ollama.

3. **Select a Model**: Choose the specific model to use.

4. **Enter API Key** (for cloud providers): Enter your API key and click Save.

5. **Test Connection**: Click "Test Connection" to verify it works.

![Settings Dialog](docs/screenshots/screenshot-settings.png)

## Using Ollama (Free, Local AI)

Ollama lets you run AI models on your own computer — no API key or internet required.

### Installing Ollama

1. **Download Ollama** from [ollama.com](https://ollama.com/)

2. **Install and run Ollama**

3. **Download a model** (in your terminal):
   ```bash
   # Good general-purpose model (~4GB)
   ollama pull llama3.2

   # Smaller, faster model (~2GB)
   ollama pull phi3

   # Larger, more capable model (~8GB)
   ollama pull llama3.3
   ```

4. **Start Ollama** (it should auto-start, but if not):
   ```bash
   ollama serve
   ```

5. **Configure in the app**:
   - Open Settings
   - Select "Ollama" as the provider
   - Select your installed model
   - The base URL defaults to `http://localhost:11434`
   - Click Test Connection

**Note**: Local models may be slower than cloud APIs for complex clause analysis. Consider using a cloud provider for faster results.

## Project Structure

```
indemnification-architect/
├── src/
│   ├── app/           # Next.js pages and API routes
│   ├── components/    # React components
│   ├── data/          # Component and interaction definitions
│   ├── engine/        # Computation logic
│   ├── store/         # State management
│   ├── lib/           # Utilities and LLM clients
│   └── types/         # TypeScript types
├── docs/              # Additional documentation
├── tests/             # Test files
├── .env.example       # Example environment variables
├── package.json       # Dependencies
└── README.md          # This file
```

## Troubleshooting

### "Failed to connect to [provider]"

- **Check your API key**: Make sure it's entered correctly (no extra spaces)
- **Check your internet connection**: Cloud providers require internet access
- **For Ollama**: Make sure Ollama is running (`ollama serve`)

### "Analysis is taking too long"

- Local models (Ollama) can be slow on complex clauses
- Try a smaller/faster model
- Use the Cancel button and try a cloud provider
- Simplify the clause text

### "ANTHROPIC_API_KEY environment variable is not set"

- Make sure your `.env` file exists in the project root
- Make sure the key is correctly formatted
- Restart the dev server after changing `.env`
- Or enter the key in the Settings dialog instead

### "Module not found" or other npm errors

```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Port 3000 is already in use

```bash
# Use a different port
npm run dev -- -p 3001
```

## Legal Disclaimer

**This tool generates draft language for informational and educational purposes. Output should be reviewed by qualified legal counsel.**

This tool does not provide legal advice and does not create an attorney-client relationship. All generated clauses are drafts that should be reviewed and modified by a licensed attorney before use in any legal document.

## Technical Details

### Built With

- [Next.js 14](https://nextjs.org/) — React framework
- [TypeScript](https://www.typescriptlang.org/) — Type safety
- [Tailwind CSS](https://tailwindcss.com/) — Styling
- [Zustand](https://zustand-demo.pmnd.rs/) — State management
- [Framer Motion](https://www.framer.com/motion/) — Animations
- [Radix UI](https://www.radix-ui.com/) — Accessible components

### LLM Providers

| Provider | Best For | Speed |
|----------|----------|-------|
| Anthropic (Claude) | High-quality analysis | Fast |
| OpenAI (GPT-4o) | General purpose | Fast |
| Google (Gemini) | Fast responses | Very Fast |
| Groq | Speed with open models | Very Fast |
| OpenRouter | Provider flexibility | Varies |
| Ollama | Privacy, offline use | Slower |

### Security

- API keys can be stored encrypted in the browser using Web Crypto API
- Browser-stored keys never leave your device in plaintext
- Server-side .env keys are never exposed to the client
- No user data is stored on any server

## Contributing

Contributions are welcome! Please read the `CLAUDE.md` file for development context and the `docs/HANDOFF.md` for implementation details.

## License

MIT License — See LICENSE file for details.

---

© 2026 Tucuxi, Inc.
