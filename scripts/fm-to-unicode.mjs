// Converts Sinhala text typed in the legacy FM-Bindumathi / FM-Abhaya font
// encoding (ASCII/Latin-1 characters drawn as Sinhala glyphs) to Unicode.
// Mapping was checked glyph by glyph against static/fonts/FMBindumathi.ttf
// from the old Gatsby site.

const ZWJ = '‍';
const HAL = '්';

// Multi-character sequences, applied before single characters.
const SEQUENCES = [
  ['wd', 'ආ'],
  ['we', 'ඇ'],
  ['wE', 'ඈ'],
  ['W!', 'ඌ'],
  ['T!', 'ඖ'],
  ['U!', 'ඖ'],
  ['ta', 'ඒ'],
  ['re', 'රු'],
  ['rE', 'රූ'],
  ['ff', '\uE001'], // placeholder for the double kombuva (ෛ), reordered below
];

const CHARS = {
  // independent vowels
  w: 'අ', b: 'ඉ', B: 'ඊ', W: 'උ', R: 'ඍ', t: 'එ', T: 'ඔ', '´': 'ඕ',
  // consonants
  l: 'ක', L: 'ඛ', '.': 'ග', '>': 'ඝ', X: 'ඞ', 'Õ': 'ඟ',
  p: 'ච', P: 'ඡ', c: 'ජ', C: 'ක' + HAL + ZWJ, // C is drawn as the first half of ක්‍ෂ
  '[': 'ඤ', '{': 'ඥ', '×': 'ඥ',
  g: 'ට', G: 'ඨ', v: 'ඩ', V: 'ඪ', K: 'ණ', '~': 'ඬ',
  ';': 'ත', ':': 'ථ', o: 'ද', O: 'ධ', '|': 'ඳ',
  m: 'ප', M: 'ඵ', n: 'බ', N: 'භ', u: 'ම', U: 'ඹ',
  k: 'න', h: 'ය', r: 'ර', ',': 'ල', j: 'ව',
  Y: 'ශ', I: 'ෂ', i: 'ස', y: 'හ', '<': 'ළ', '*': 'ෆ',
  // vowel signs and modifiers
  d: 'ා', e: 'ැ', E: 'ෑ', s: 'ි', S: 'ී', q: 'ු', '=': 'ු', Q: 'ූ', '+': 'ූ',
  D: 'ෘ', '!': 'ෟ', a: HAL, A: HAL, x: 'ං', '#': 'ඃ',
  f: '\uE000', // placeholder for kombuva (ෙ), reordered below
  // joined forms
  '%': HAL + ZWJ + 'ර', // rakaransaya
  H: HAL + ZWJ + 'ය', // yansaya
  '¾': 'ර' + HAL, // repaya (fonts form it from ර් + consonant)
  // ligatures
  '/': 'රැ', '?': 'රෑ', 'ß': 'රි', 'Í': 'රී',
  'É': 'ච' + HAL, 'Ñ': 'චි', 'Ô': 'ජී',
  'Ü': 'ට' + HAL, 'á': 'ටි', 'à': 'ටී', 'À': 'ඨි',
  'â': 'ඩ' + HAL, 'ä': 'ඩි', 'ã': 'ඩී',
  'ê': 'ධි', 'ë': 'ධී',
  'È': 'දි', '§': 'දී', 'Þ': 'දා', 'ÿ': 'දු', '¥': 'දූ', 'ø': 'ද' + HAL + ZWJ + 'ර',
  '÷': 'ඳු',
  'í': 'බ' + HAL, 'ì': 'බි',
  'ï': 'ම' + HAL, 'ñ': 'මි', 'ó': 'මී',
  'õ': 'ව' + HAL, 'ú': 'වි', 'ù': 'වී',
  '¨': 'ලු', 'Æ': 'ලූ', '¿': 'ළු',
  'Ë': 'ක' + HAL + ZWJ + 'ෂ',
  '‚': 'ණි',
  // punctuation remapped by the font
  '"': ',', "'": '.', '¡': '.', '^': '(', '&': ')', '(': ':', ')': '*',
  ']': '%', '$': '/', '}': '=', '²': '•',
  'Ω': '', // not in the font; stray character in the source data
};

const CONSONANT = '[\u0D9A-\u0DC6]';
const CLUSTER = `${CONSONANT}(?:${HAL}${ZWJ}${CONSONANT})*`;
const KOMBUVA_RE = new RegExp(
  `(\uE001|\uE000)(${CLUSTER})(ා${HAL}|ා|${HAL}|ෟ)?`,
  'g',
);

const VOWEL_THEN_JOINED_RE = new RegExp(`([\u0DCF-\u0DDF]+)(${HAL}${ZWJ}[රය])`, 'g');

function reorderKombuva(text) {
  return text.replace(KOMBUVA_RE, (_, kombuva, cluster, sign = '') => {
    if (kombuva === '\uE001') return cluster + 'ෛ' + sign;
    const vowel = { '': 'ෙ', [HAL]: 'ේ', 'ා': 'ො', ['ා' + HAL]: 'ෝ', 'ෟ': 'ෞ' }[sign];
    return cluster + vowel;
  });
}

export function hasUnicodeSinhala(text) {
  return /[\u0D80-\u0DFF]/.test(text);
}

export function fmToUnicode(text) {
  if (!text || hasUnicodeSinhala(text)) return text;
  let out = '';
  for (let i = 0; i < text.length; ) {
    const seq = SEQUENCES.find(([fm]) => text.startsWith(fm, i));
    if (seq) {
      out += seq[1];
      i += seq[0].length;
      continue;
    }
    const ch = text[i];
    out += ch in CHARS ? CHARS[ch] : ch;
    i += 1;
  }
  out = out
    // repaya over yansaya (¾H) is just ර් + ය
    .replaceAll('ර' + HAL + HAL + ZWJ + 'ය', 'ර' + HAL + 'ය')
    // a doubled hal kirima (typing slip) renders as one in the old font
    .replaceAll(HAL + HAL, HAL)
    // FM allows typing rakaransaya/yansaya after a vowel sign; Unicode wants it first
    .replace(VOWEL_THEN_JOINED_RE, '$2$1');
  out = reorderKombuva(out);
  if (/[\uE000\uE001]/.test(out)) {
    throw new Error(`Unplaced kombuva in: ${text}`);
  }
  return out.replace(/[ \t]+/g, ' ').trim();
}
