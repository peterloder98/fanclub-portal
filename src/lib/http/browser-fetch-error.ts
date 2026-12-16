/** Rohfehler aus `fetch()` — TypeError/Abort, kein HTTP-Status. */

export function isRawBrowserNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  if (error.name === "AbortError" || error.name === "TimeoutError") return true;
  return /failed to fetch|load failed|networkerror|network request failed|aborted|the network connection was lost|fetch failed/i.test(
    error.message,
  );
}

export function germanUploadErrorMessage(
  error: unknown,
  fallback = "Upload fehlgeschlagen. Bitte erneut versuchen.",
): string {
  if (isRawBrowserNetworkError(error)) {
    return "Beleg konnte nicht hochgeladen werden. Die Datei ist möglicherweise zu groß, oder die Verbindung ist abgebrochen. Bitte ein kleineres Foto (JPEG/PNG/WebP) oder PDF wählen und erneut versuchen.";
  }
  if (error instanceof Error && error.message.trim()) {
    const msg = error.message.trim();
    if (/^unauthorized$/i.test(msg)) return "Bitte neu anmelden und den Beleg erneut hochladen.";
    if (/^forbidden$/i.test(msg)) return "Keine Berechtigung für den Beleg-Upload.";
    if (/unexpected token|not valid json|json\.parse/i.test(msg)) {
      return "Der Server hat keine gültige Antwort geliefert. Bitte erneut versuchen.";
    }
    return msg;
  }
  return fallback;
}
