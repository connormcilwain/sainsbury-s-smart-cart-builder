# Sainsbury's Smart Cart Builder

An AI-powered receipt parser and smart shopping basket builder for Sainsbury's. Upload your receipts, track spending, and generate personalised shopping lists using Gemini, Claude, or a local LLM.

## Features

- **Receipt Import** — Upload PDF receipts or paste raw text; AI extracts items, prices, and dates automatically
- **Batch Upload** — Process multiple receipts at once with duplicate detection
- **Spending Insights** — Dashboard with charts showing spend over time and category breakdowns
- **Smart Basket** — Generate a new shopping list based on your history, a prompt, and a budget
- **Favourites & Meals** — Save favourite items and meal templates; add ingredients directly to your basket
- **Multiple AI Backends** — Switch between Gemini, Claude, and local Koboldcpp (LLaMA-based models)
- **Hybrid Mode** — Use a local model for PDF parsing to reduce API costs while keeping cloud AI for smart generation
- **Persistent Storage** — All data stored locally in IndexedDB (no server required)

## Prerequisites

- Node.js 18+
- An API key for at least one cloud provider (Gemini or Claude), **or** a locally running Koboldcpp instance

## Quick Start

```bash
npm install
```

Copy `.env.local` and set your API key:

```env
GEMINI_API_KEY=your_key_here
# or
ANTHROPIC_API_KEY=your_key_here
```

```bash
npm run dev
```

The app runs at `http://localhost:3000`.

## AI Provider Setup

The provider can be changed at any time in the app's **Settings** tab.

### Gemini (default)
Set `GEMINI_API_KEY` in `.env.local`. No rate limits on free tier for basic usage.

### Claude
Set `ANTHROPIC_API_KEY` in `.env.local`. Note: batch uploads are rate-limited to one file every 15 seconds (~4.5 min for 18 receipts).

### Koboldcpp (local, free)
Run a Koboldcpp server on port `5001` with an instruct-tuned model:

```bash
koboldcpp --port 5001 --model your-model.gguf
```

Then select **Koboldcpp** in Settings.

## Optional: Local PDF Extraction

By default, PDFs are decoded in the browser. For better extraction accuracy on complex receipts, you can run a local PDF extractor server on port `8000` and enable **Hybrid Mode** in Settings. This sends PDFs to `localhost:8000/extract` before passing text to the AI.

Check whether both optional servers are reachable:

```bash
npm run debug:health
```

## Project Structure

```
├── App.tsx                  # Root component and state management
├── components/
│   ├── Header.tsx           # Tab navigation
│   ├── InputSection.tsx     # Receipt upload / text input
│   ├── ShoppingList.tsx     # Parsed or generated item list
│   ├── Dashboard.tsx        # Spending insights and charts
│   ├── SmartShop.tsx        # AI basket generation UI
│   ├── Favorites.tsx        # Saved items and meal templates
│   ├── Settings.tsx         # Provider selection and options
│   └── Help.tsx             # In-app help
├── services/
│   ├── aiProvider.ts        # Provider router (Gemini / Claude / Koboldcpp)
│   ├── gemini.ts            # Gemini implementation
│   ├── claude.ts            # Claude implementation
│   ├── koboldcpp.ts         # Koboldcpp (local LLM) implementation
│   ├── pdfExtractor.ts      # PDF → text via local server
│   ├── database.ts          # IndexedDB via Dexie
│   └── testData.ts          # Sample orders for development
└── types.ts                 # Shared TypeScript interfaces
```

## Debugging

See [DEBUG.md](DEBUG.md) for a full debugging guide and [DEBUG_QUICK_REFERENCE.md](DEBUG_QUICK_REFERENCE.md) for a quick-reference card covering common issues, browser console commands, and service health checks.

Key browser console commands:

```javascript
// Check active provider and hybrid mode
localStorage.getItem('sainsburys_ai_provider')
localStorage.getItem('sainsburys_use_local_parsing')

// Clear all stored data
const { clearAllData } = await import('./services/database.ts')
await clearAllData(); location.reload()
```
