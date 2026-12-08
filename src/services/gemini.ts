import {
  AuditMode,
  ChatMessage,
  ScanResult,
  SwapFinderResult,
  WebVerificationResult,
} from "../types";

export interface AnalyzeLabelOptions {
  imageData?: string;
  secondaryImageData?: string;
  ingredientsText?: string;
  conditions: string[];
  language?: string;
  auditMode?: AuditMode;
}

async function parseErrorResponse(response: Response, fallbackMessage: string): Promise<Error> {
  try {
    const data = await response.json();
    if (data?.error && typeof data.error === "string") {
      return new Error(data.error);
    }
  } catch {
    // ignore JSON parse failure
  }
  return new Error(`${fallbackMessage} (HTTP ${response.status})`);
}

export async function analyzeLabel(options: AnalyzeLabelOptions) {
  const response = await fetch("/api/ai/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response, "Failed to analyze food label");
  }

  return response.json();
}

export async function translateScanResult(
  result: ScanResult,
  language: string
): Promise<Pick<ScanResult, "productName" | "summary" | "warnings" | "nutrients" | "alternatives" | "marketingClaimCheck">> {
  const { image: _img, secondaryImage: _secImg, ...lightweightResult } = result;

  const response = await fetch("/api/ai/translate-result", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ result: lightweightResult, language }),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response, "Unable to translate scan result");
  }

  return response.json();
}

export async function verifyProductOnline(
  productName: string,
  conditions: string[],
  language: string = "English"
): Promise<WebVerificationResult> {
  const response = await fetch("/api/ai/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productName, conditions, language }),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response, "Unable to verify product online");
  }

  return response.json();
}

export async function streamLabelChat(
  result: ScanResult,
  history: ChatMessage[],
  userQuestion: string,
  language: string = "English",
  onChunk: (fullText: string) => void
): Promise<string> {
  const { image: _img, secondaryImage: _secImg, ...lightweightResult } = result;

  const response = await fetch("/api/ai/chat/stream", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      result: lightweightResult,
      history,
      userQuestion,
      language,
    }),
  });

  if (!response.ok || !response.body) {
    throw await parseErrorResponse(response, "Failed to connect to Swastha streaming chat");
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let accumulated = "";

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const eventBlock of events) {
      const lines = eventBlock.split("\n");
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload) continue;
        try {
          const parsed = JSON.parse(payload);
          if (parsed.error) {
            throw new Error(parsed.error);
          }
          if (typeof parsed.delta === "string") {
            accumulated += parsed.delta;
            onChunk(accumulated);
          }
        } catch (err) {
          if (err instanceof SyntaxError) continue;
          throw err;
        }
      }
    }
  }

  return accumulated.trim();
}

export async function findSafeSwaps(
  craving: string,
  conditions: string[],
  language: string = "English"
): Promise<SwapFinderResult> {
  const response = await fetch("/api/ai/swaps", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ craving, conditions, language }),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response, "Unable to find safe swaps");
  }

  return response.json();
}

export async function generateVerdictAudio(
  result: ScanResult,
  language: string = "English"
): Promise<string> {
  const { image: _img, secondaryImage: _secImg, ...lightweightResult } = result;

  const response = await fetch("/api/ai/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      result: lightweightResult,
      language,
    }),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response, "Failed to generate audio verdict");
  }

  const audioBlob = await response.blob();
  return URL.createObjectURL(audioBlob);
}
