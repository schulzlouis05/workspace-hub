export async function parseJsonResponse<T>(
  response: Response,
  fallbackMessage: string,
) {
  const raw = await response.text();
  const contentType = response.headers.get("content-type")?.toLowerCase() ?? "";

  if (!raw.trim()) {
    throw new Error(`${fallbackMessage} Leere Serverantwort (HTTP ${response.status}).`);
  }

  if (!contentType.includes("application/json")) {
    throw new Error(
      `${fallbackMessage} Erwartet wurde JSON, erhalten wurde ${contentType || "eine unbekannte Antwort"} (HTTP ${response.status}).`,
    );
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(
      `${fallbackMessage} Die Serverantwort war kein gueltiges JSON (HTTP ${response.status}).`,
    );
  }
}

export function getApiErrorMessage(
  payload: unknown,
  fallbackMessage: string,
  status?: number,
) {
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    typeof payload.error === "string" &&
    payload.error.trim()
  ) {
    return payload.error.trim();
  }

  return status
    ? `${fallbackMessage} (HTTP ${status}).`
    : fallbackMessage;
}
