# Quick Debug Reference

## 🔧 Check Server Status

```bash
npm run debug:health
```

## 🌐 Server URLs

- **Dev Server**: http://localhost:5173
- **PDF Extractor**: http://localhost:8000
- **Koboldcpp**: http://localhost:5001

## 🔍 Quick Tests

### Test PDF Extractor
```bash
curl http://localhost:8000/health
```

### Test Koboldcpp
```bash
curl http://localhost:5001/api/v1/model
```

## 📊 Browser Console Commands

### Check Settings
```javascript
// Current AI provider
localStorage.getItem('sainsburys_ai_provider')

// Hybrid mode status
localStorage.getItem('sainsburys_use_local_parsing')
```

### View Database
```javascript
// Open IndexedDB in DevTools
// Application tab > IndexedDB > SmartCartDB
```

### Clear All Data
```javascript
const { clearAllData } = await import('./services/database.ts')
await clearAllData()
location.reload()
```

## 🐛 Common Issues & Fixes

| Issue | Check | Fix |
|-------|-------|-----|
| Upload fails | Network tab (F12) | Verify servers running |
| Invalid JSON | Console errors | Check Koboldcpp temp/prompts |
| Rate limit | Console logs | Wait or use hybrid mode |
| PDF not extracted | Server logs | Restart PDF extractor |
| CORS errors | Network tab | Check server CORS config |

## 🚀 Chrome DevTools MCP

### Setup for Claude Code
```bash
claude mcp add chrome-devtools --scope user npx chrome-devtools-mcp@latest
```

Or copy `.mcp-config.json` to your MCP client config location.

### Example Debug Prompts

**Monitor network during upload**:
```
Open localhost:5173, go to Import tab
Monitor network requests while uploading receipt.pdf
Show me the request/response for PDF extractor and Koboldcpp
```

**Take screenshots**:
```
Take screenshot before upload
Upload PDF
Take screenshot after processing
Compare them
```

**Check console errors**:
```
List all console messages
Upload a receipt
Show me any errors or warnings
```

## 📝 Processing Flow

```
PDF Upload
  ↓
Base64 Encoding (Browser)
  ↓
extractTextFromPDF() → POST localhost:8000/extract
  ↓
Text Response
  ↓
Koboldcpp → POST localhost:5001/api/v1/generate
  ↓
JSON Response
  ↓
Parse & Save to IndexedDB
```

## ⚡ Quick Fixes

### Restart All Services
```bash
# Terminal 1: PDF Extractor
python pdf_server.py  # or your actual command

# Terminal 2: Koboldcpp
koboldcpp --port 5001  # or your actual command

# Terminal 3: Dev Server
npm run dev
```

### Reset Everything
```bash
# Clear browser data
# DevTools > Application > Clear storage > Clear site data

# Or in console:
localStorage.clear()
location.reload()
```

### Test Individual Components

**Test PDF → Text**:
```bash
curl -X POST http://localhost:8000/extract \
  -F "files=@path/to/receipt.pdf"
```

**Test Text → Parsed Order**:
```bash
curl -X POST http://localhost:5001/api/v1/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"Extract items from: [receipt text]", "max_length":2000}'
```

## 📞 When to Use What

| Scenario | Tool |
|----------|------|
| Network issues | Browser DevTools (F12) |
| Server errors | Server logs |
| Performance | Chrome DevTools MCP + performance trace |
| Database issues | Application tab > IndexedDB |
| Code debugging | VS Code debugger + console.log |
| LLM output issues | Check prompts in services/*.ts |

## 🔗 Related Files

- Full guide: [DEBUG.md](DEBUG.md)
- Settings: [components/Settings.tsx](components/Settings.tsx)
- PDF Extractor: [services/pdfExtractor.ts](services/pdfExtractor.ts)
- Koboldcpp: [services/koboldcpp.ts](services/koboldcpp.ts)
- Help: [components/Help.tsx](components/Help.tsx)
