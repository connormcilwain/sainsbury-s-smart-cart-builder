
// Local PDF text extraction service
// API Spec: http://localhost:8000/openapi.json

const PDF_EXTRACTOR_URL = "http://localhost:8000/extract";
const HEALTH_CHECK_URL = "http://localhost:8000/health";

/**
 * Extracts text from a PDF using the local extraction server
 * @param base64Data - Base64 encoded PDF data
 * @returns Extracted text from the PDF
 */
export const extractTextFromPDF = async (base64Data: string): Promise<string> => {
  try {
    // Convert base64 to Blob
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'application/pdf' });

    // Create FormData with file
    const formData = new FormData();
    formData.append('files', blob, 'receipt.pdf');

    // Send request
    const response = await fetch(PDF_EXTRACTOR_URL, {
      method: 'POST',
      body: formData,
      // Note: Don't set Content-Type header - browser sets it automatically with boundary
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`PDF extraction server error: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();

    // The API returns { results: [{ filename, page_count, pages: [{ page_number, text, tables }] }] }
    // Extract just the page text, concatenated in order
    let extractedText: string;
    if (typeof result === 'string') {
      extractedText = result;
    } else if (result.results?.[0]?.pages) {
      extractedText = result.results[0].pages
        .map((p: { text: string }) => p.text)
        .join('\n');
    } else if (result.text) {
      extractedText = result.text;
    } else if (result[0]?.text) {
      extractedText = result[0].text;
    } else {
      extractedText = JSON.stringify(result);
    }

    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error("No text extracted from PDF");
    }

    // Trim boilerplate text that wastes tokens for local LLM processing
    const boilerplateCutoffs = [
      'Thanks for shopping with us',
      'Right to return goods',
      'The total cost shown includes',
      'Food Information',
      'Need any help?',
    ];
    let trimmedText = extractedText;
    for (const cutoff of boilerplateCutoffs) {
      const idx = trimmedText.indexOf(cutoff);
      if (idx > 0) {
        trimmedText = trimmedText.substring(0, idx).trim();
        break;
      }
    }

    console.log(`Extracted text from PDF (${trimmedText.length} characters, trimmed from ${extractedText.length})`);
    return trimmedText;

  } catch (error) {
    console.error("Error extracting text from PDF:", error);
    throw new Error(`Failed to extract PDF text: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
};

/**
 * Check if the PDF extraction server is available
 */
export const isPDFExtractorAvailable = async (): Promise<boolean> => {
  try {
    const response = await fetch(HEALTH_CHECK_URL, {
      method: 'GET',
    });
    return response.ok;
  } catch {
    return false;
  }
};
