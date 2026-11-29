/**
 * Storefront search: French, Arabic and Moroccan Darija synonyms plus light typo tolerance.
 *
 * A query is normalised (accents, Arabic letter variants, punctuation), multi-word synonyms are
 * detected first ("machine à laver", "ماكينة الصابون"), then every remaining term expands to its
 * synonym group. A product matches when EVERY query term matches the product text through one of
 * its alternatives, either as a substring or, for words of 4+ letters, within a small edit distance.
 *
 * To add vocabulary, extend SYNONYM_GROUPS: write entries naturally, they are normalised here.
 */

/** Lowercase, strip Latin accents and Arabic diacritics, unify Arabic letter variants, drop punctuation. */
export function normalizeSearch(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "") // Latin accents
    .replace(/[ً-ٰٟـ]/g, "") // Arabic diacritics, hamza marks (after NFD), superscript alef, tatweel
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Each group lists words customers use for the same thing (FR, AR, Darija in Arabic and Latin script). */
const SYNONYM_GROUPS: string[][] = [
  ["réfrigérateur", "refrigerateur", "frigo", "frigidaire", "frego", "fridge", "combiné", "ثلاجة", "تلاجة", "فريكو", "فريجو", "فريجيدير", "تلاجه"],
  ["congélateur", "congelateur", "congel", "freezer", "كونجيلاتور", "كونجلاتور", "مجمد", "مجمدة", "فريزر"],
  ["lave-linge", "machine à laver", "machine a laver", "machine", "laveuse", "washing", "ماكينة الصابون", "ماكينة الصبون", "غسالة", "الة الغسيل", "آلة غسيل", "ماشينة"],
  ["sèche-linge", "seche linge", "séchoir", "نشافة", "مجففة"],
  ["lave-vaisselle", "lave vaisselle", "ماكينة الماعن", "غسالة الصحون", "غسالة الأواني"],
  ["téléviseur", "televiseur", "télévision", "television", "télé", "tele", "tv", "smart tv", "تلفاز", "تلفزة", "تلفزيون", "تلفازة", "تيلي", "شاشة"],
  ["chauffe-eau", "chauffe eau", "cumulus", "سخان الماء", "سخان", "شوفو", "شوفي"],
  ["chauffage", "radiateur", "poêle", "poele", "شوفاج", "مدفأة", "دفاية", "راديتور"],
  ["climatiseur", "climatisation", "clim", "split", "climatiseurs", "مكيف", "مكيف هواء", "كليماتيزور", "كليما"],
  ["four", "fours", "cuisinière", "cuisiniere", "cuisson", "plaque", "table de cuisson", "فرن", "كوزينيير", "بوطاجي", "طباخة", "كوزينة"],
  ["micro-ondes", "micro ondes", "micro-onde", "microondes", "ميكروويف", "ميكروند", "ميكرو"],
  ["hotte", "aspirante", "شفاط", "هوت"],
  ["aspirateur", "مكنسة كهربائية", "مكنسة", "اسبيراتور"],
  ["fer à repasser", "fer a repasser", "centrale vapeur", "مكواة", "حديدة"],
  ["mixeur", "blender", "robot", "خلاط", "مكسور", "روبو"],
  ["cafetière", "cafetiere", "machine à café", "expresso", "ماكينة القهوة", "قهوة"],
  ["ventilateur", "مروحة", "فونتيلاتور"],
];

type Group = { members: string[] };

/** Normalised groups, plus a lookup from each single-word member and the multi-word members (longest first). */
const GROUPS: Group[] = SYNONYM_GROUPS.map((g) => ({ members: [...new Set(g.map(normalizeSearch).filter(Boolean))] }));
const WORD_TO_GROUP = new Map<string, Group>();
const PHRASES: { phrase: string; group: Group }[] = [];
for (const group of GROUPS) {
  for (const m of group.members) {
    if (m.includes(" ")) PHRASES.push({ phrase: m, group });
    else if (!WORD_TO_GROUP.has(m)) WORD_TO_GROUP.set(m, group);
  }
}
PHRASES.sort((a, b) => b.phrase.length - a.phrase.length);

/** Damerau-Levenshtein (optimal string alignment) distance, stopping early above `max`. */
function editDistance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev2 = new Array<number>(b.length + 1).fill(0);
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let d = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d = Math.min(d, prev2[j - 2] + 1);
      cur[j] = d;
      if (d < rowMin) rowMin = d;
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j++) prev2[j] = prev[j];
    prev = cur;
  }
  return prev[b.length];
}

const allowedTypos = (word: string) => (word.length >= 8 ? 2 : word.length >= 4 ? 1 : 0);

/** One query term: the alternatives that satisfy it (the term itself, or its synonym group). */
export type SearchTerm = { raw: string; alternatives: string[]; synonym: boolean };

/** Parses a query into terms (at most 6) with their synonym alternatives. */
export function parseQuery(q: string | undefined): SearchTerm[] | undefined {
  if (!q) return undefined;
  let text = ` ${normalizeSearch(q)} `;
  if (!text.trim()) return undefined;
  const terms: SearchTerm[] = [];
  for (const { phrase, group } of PHRASES) {
    if (text.includes(` ${phrase} `)) {
      terms.push({ raw: phrase, alternatives: group.members, synonym: true });
      text = text.replace(` ${phrase} `, " ");
    }
  }
  for (const word of text.split(" ").filter(Boolean)) {
    let group = WORD_TO_GROUP.get(word);
    // A misspelt synonym ("frgo", "climatiseru") still finds its group.
    if (!group && word.length >= 4) {
      const max = allowedTypos(word);
      for (const [member, g] of WORD_TO_GROUP) {
        if (member.length >= 4 && editDistance(word, member, max) <= max) {
          group = g;
          break;
        }
      }
    }
    terms.push({ raw: word, alternatives: group ? [...new Set([word, ...group.members])] : [word], synonym: Boolean(group) });
  }
  return terms.slice(0, 6);
}

/** Text a product is searched against: stored searchText plus the Arabic name. */
export function productHaystack(p: { searchText: string; nameAr?: string | null }) {
  return ` ${normalizeSearch(`${p.searchText} ${p.nameAr ?? ""}`)} `;
}

/**
 * 0 = no match; otherwise a score (higher is better): exact substring matches outrank typo matches.
 * `haystack` must come from productHaystack().
 */
export function matchScore(haystack: string, terms: SearchTerm[]) {
  let score = 0;
  let words: string[] | null = null;
  for (const term of terms) {
    if (term.alternatives.some((alt) => haystack.includes(alt))) {
      // Whole-word hits beat partial ones ("tv" in "tv" vs. inside another word).
      score += term.alternatives.some((alt) => haystack.includes(` ${alt} `)) ? 3 : 2;
      continue;
    }
    // A known synonym group already captures the intent: fuzzy-matching it only adds noise
    // ("chauffage" ≈ "chauffe"). Typo tolerance is for brands, models and unknown words.
    if (term.synonym) return 0;
    words ??= haystack.trim().split(" ");
    const fuzzy = term.alternatives.some((alt) => {
      const max = allowedTypos(alt);
      return max > 0 && words!.some((w) => w.length >= 3 && (editDistance(alt, w, max) <= max || (w.length > alt.length && editDistance(alt, w.slice(0, alt.length), max) <= max)));
    });
    if (!fuzzy) return 0;
    score += 1;
  }
  return score;
}
