/** Note ids are ObjectIDs: the first 8 hex digits are a Unix timestamp. */
export function noteIdToDate(url: string): string {
  const match = url.match(/\/(?:search_result|explore|note)\/([0-9a-f]{24})(?=[?#/]|$)/i)
  if (!match) return ""
  const ts = parseInt(match[1]!.substring(0, 8), 16)
  if (!ts || ts < 1_000_000_000 || ts > 4_000_000_000) return ""
  return new Date((ts + 8 * 3600) * 1000).toISOString().slice(0, 10)
}
