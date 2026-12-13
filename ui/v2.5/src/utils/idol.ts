// hiragana, katakana and CJK ideographs
const japanese = /[぀-ヿ㐀-鿿]/;

export function isJapanese(s: string) {
  return japanese.test(s);
}

// Splits an idol's names into a Japanese primary name and a romaji secondary
// name, whichever of name/aliases each one is stored in.
export function idolNames(name: string, aliases: string[] = []) {
  const all = [name, ...aliases];
  const jp = all.find(isJapanese);
  const romaji = all.find((n) => n && !isJapanese(n));
  return { primary: jp ?? name, secondary: jp ? romaji : undefined };
}

// Cup letter from a measurements string: "88E-58-86", "B88(E)-W58-H86", "34DD-24-34".
export function cupSize(measurements?: string | null) {
  const m = measurements?.match(
    /^\D*\d{2,3}\s*\(?\s*([A-K]{1,2})(?![0-9A-Z])/i
  );
  return m ? m[1].toUpperCase() : undefined;
}

// Counts items by id, most frequent first.
export function topCounts<T extends { id: string; name: string }>(
  items: T[],
  limit = 5
) {
  const counts = new Map<string, { id: string; name: string; count: number }>();
  for (const { id, name } of items) {
    const c = counts.get(id) ?? { id, name, count: 0 };
    c.count++;
    counts.set(id, c);
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

// Server-side (Go RE2) regexes for the idol quick filters.
export const nameStartsWithRegex = (letter: string) => `(?i)^${letter}`;
export const cupRegex = (cup: string) =>
  `(?i)^\\D*\\d{2,3}\\s*\\(?\\s*${cup}([^0-9a-z]|$)`;
