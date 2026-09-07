import { GoogleGenAI } from '@google/genai';
import { APP_CONFIG } from '@/config/app.config';
import {
  LOCAL_EXTRACTION_SYSTEM_PROMPT,
  buildLocalUserPrompt,
} from './extractionPrompt';
import { createPreviewDataUrl, fileToBase64, formatFileSize, mimeForFile } from './fileUtils';
import {
  type LocalExtractionPayload,
  mapLocalExtractionToDocument,
} from './mapToDocument';
import type { DocumentRecord } from '@/types/document';

function parseJsonContent(text: string): LocalExtractionPayload {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed) as LocalExtractionPayload;
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start >= 0 && end > start) {
      return JSON.parse(trimmed.slice(start, end + 1)) as LocalExtractionPayload;
    }
    throw new Error('Gemini returned non-JSON extraction output');
  }
}

/**
 * Extract invoice/receipt fields from a local File using browser Gemini.
 * Requires NEXT_PUBLIC_GEMINI_API_KEY when USE_API=false.
 */
export async function extractDocumentLocally(
  file: File,
  fileType: 'pdf' | 'jpg' | 'png',
  onStage?: (stage: 'preprocessing' | 'extracting' | 'validating') => void
): Promise<DocumentRecord> {
  const apiKey = APP_CONFIG.LOCAL_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'Mock AI needs NEXT_PUBLIC_GEMINI_API_KEY in extractly/.env.local (restart next after setting).'
    );
  }

  onStage?.('preprocessing');
  const [base64, previewUrl] = await Promise.all([
    fileToBase64(file),
    createPreviewDataUrl(file, fileType),
  ]);
  const mime = mimeForFile(file, fileType);

  onStage?.('extracting');
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: APP_CONFIG.LOCAL_GEMINI_MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          { text: buildLocalUserPrompt(file.name) },
          { inlineData: { mimeType: mime, data: base64 } },
        ],
      },
    ],
    config: {
      systemInstruction: LOCAL_EXTRACTION_SYSTEM_PROMPT,
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const text =
    response.text ||
    response.candidates?.[0]?.content?.parts
      ?.map((p) => ('text' in p ? p.text : ''))
      .join('') ||
    '';

  if (!text.trim()) {
    throw new Error('Gemini returned an empty extraction response');
  }

  onStage?.('validating');
  const payload = parseJsonContent(text);
  return mapLocalExtractionToDocument({
    payload,
    filename: file.name,
    fileType,
    fileSize: formatFileSize(file.size),
    previewUrl,
  });
}
