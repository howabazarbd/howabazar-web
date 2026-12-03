/** Strips PostgREST operators, HTML tags & control chars to prevent injection/XSS */
export function sanitizeSearchQuery(input: string, maxLen = 80): string {
  return input
    .replace(/[<>{}()\\,;'"`]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

export function sanitizePlainText(input: string, maxLen = 500): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function isSafeHttpsUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}