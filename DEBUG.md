# Debugging Guide - SmartCart Builder

This guide explains how to debug PDF parsing and receipt processing using Chrome DevTools MCP.

## Prerequisites

1. **Chrome DevTools MCP installed** (done via `npm install -D chrome-devtools-mcp`)
2. **Local servers running**:
   - PDF Extractor: `http://localhost:8000`
   - Koboldcpp: `http://localhost:5001`
3. **Development server**: Your React app running (typically `npm run dev`)

## What Chrome DevTools MCP Can Help Debug

### 1. **PDF Extraction Issues**
- Network requests to `localhost:8000/extract`
- Response payloads from PDF extractor
- Error messages from the extraction server

### 2. **Koboldcpp Processing**
- Requests to `localhost:5001/api/v1/generate`
- Token usage and response times
- LLM output quality

### 3. **Browser-Side Issues**
- Console errors during file upload
- FormData construction for PDF uploads
- Base64 encoding/decoding issues
- React component rendering errors

## Common Debugging Scenarios

### Scenario 1: PDF Upload Fails

**Problem**: PDF files uploaded but nothing happens

**Debug steps**:
1. Open browser console (F12)
2. Check Network tab for failed requests
3. Look for errors in Console tab
4. Check if PDF extractor is running: `curl http://localhost:8000/health`

**Expected flow**:
```
User uploads PDF
  → Browser converts to base64
  → Sends to extractTextFromPDF()
  → POST to localhost:8000/extract (multipart/form-data)
  → Receives extracted text
  → Sends text to Koboldcpp
  → Receives parsed order JSON
```

### Scenario 2: Koboldcpp Returns Invalid JSON

**Problem**: LLM response is not valid JSON

**Debug steps**:
1. Check browser console for JSON parsing errors
2. Inspect the raw response from Koboldcpp
3. Verify prompt formatting in `services/koboldcpp.ts`

**Common issues**:
- LLM adds markdown code blocks (````json ... ````)
- LLM adds explanatory text before/after JSON
- Temperature too high causing creative but invalid output

### Scenario 3: Rate Limiting with Claude

**Problem**: Only some receipts are processed

**Debug steps**:
1. Check console logs for "Rate limit: waiting Xms" messages
2. Verify BATCH_SIZE in App.tsx is set to 1
3. Check Claude API rate limit settings

**Expected behavior**:
- Processing 18 files takes ~4.5 minutes (15s between each)
- Console shows progress: "Processing file X of Y..."

### Scenario 4: Hybrid Mode Not Working

**Problem**: Local processing not being used despite being enabled

**Debug steps**:
1. Check localStorage: `localStorage.getItem('sainsburys_use_local_parsing')`
2. Verify servers are running:
   ```bash
   curl http://localhost:8000/health
   curl http://localhost:5001/api/v1/generate -X POST -H "Content-Type: application/json" -d '{"prompt":"test"}'
   ```
3. Check network tab for requests to correct endpoints

## Using Chrome DevTools MCP

### Setup

If using Claude Code or similar MCP client, add this to your MCP config:

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "chrome-devtools-mcp@latest"]
    }
  }
}
```

### Example Prompts for Debugging

**Check network requests**:
```
Open http://localhost:5173 (or your dev server)
Navigate to the Import tab
Monitor network requests while I upload a PDF
```

**Take screenshots during processing**:
```
Take a screenshot when the upload starts
Take another screenshot when processing completes
```

**Analyze performance**:
```
Record a performance trace while uploading 3 PDF receipts
Show me where the bottlenecks are
```

**Check console errors**:
```
Monitor console messages
Upload a problematic PDF
Show me any errors or warnings
```

## Manual Debugging (Without MCP)

### Browser DevTools (F12)

1. **Network Tab**:
   - Filter by `localhost:8000` to see PDF extractor calls
   - Filter by `localhost:5001` to see Koboldcpp calls
   - Check request/response payloads

2. **Console Tab**:
   - Look for red errors
   - Check for warnings about CORS, fetch errors, etc.
   - Log statements from your code

3. **Application Tab**:
   - IndexedDB → SmartCartDB → Check stored orders
   - Local Storage → Check settings (AI provider, hybrid mode)

### Server Logs

**PDF Extractor logs**:
```bash
# Check if server is running
curl http://localhost:8000/health

# Test extraction manually
curl -X POST http://localhost:8000/extract -F "files=@path/to/receipt.pdf"
```

**Koboldcpp logs**:
- Check the terminal where Koboldcpp is running
- Look for request/response logs

## Common Fixes

### Fix 1: PDF Extractor Connection Refused
```bash
# Restart the PDF extractor server on port 8000
# Make sure it's not running on a different port
```

### Fix 2: CORS Issues
If you see CORS errors, the servers might need CORS headers. Check:
- PDF Extractor: Should allow requests from your dev server origin
- Koboldcpp: Usually doesn't have CORS issues on localhost

### Fix 3: Invalid JSON from Koboldcpp
Edit `services/koboldcpp.ts` and adjust:
- Temperature (lower = more consistent)
- Stop sequences (to prevent extra text)
- JSON extraction regex

### Fix 4: File Upload Fails
Check `services/pdfExtractor.ts`:
- Ensure FormData is constructed correctly
- Verify Content-Type is not being set (browser handles it)
- Check base64 to Blob conversion

## Useful Browser Console Commands

```javascript
// Check current settings
localStorage.getItem('sainsburys_ai_provider')
localStorage.getItem('sainsburys_use_local_parsing')

// Clear database
const { clearAllData } = await import('./services/database.ts')
await clearAllData()
location.reload()

// Test PDF extractor
const response = await fetch('http://localhost:8000/health')
console.log(await response.json())

// Check IndexedDB
const request = indexedDB.open('SmartCartDB')
request.onsuccess = () => {
  const db = request.result
  console.log('Database version:', db.version)
  console.log('Object stores:', Array.from(db.objectStoreNames))
}
```

## Getting Help

If you're stuck:
1. Check the browser console (F12) for errors
2. Check server logs (PDF extractor, Koboldcpp)
3. Verify all services are running on correct ports
4. Test each service individually with curl
5. Check this debugging guide for common scenarios

## Performance Optimization

### Reduce API Costs
- Use hybrid mode (local PDF extraction + local LLM)
- Process receipts in batches during off-peak hours

### Speed Up Processing
- Use Gemini instead of Claude (no rate limits)
- Process smaller batches
- Use SSD for temp files (PDF extraction)

### Improve Accuracy
- Use Claude for critical parsing (better accuracy)
- Fine-tune Koboldcpp prompts for your receipt format
- Add receipt-specific keywords to prompts
