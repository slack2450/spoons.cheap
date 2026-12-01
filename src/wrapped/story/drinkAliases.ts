import aliases from '../../../data/drink-aliases.json';

// Python casefold exceptions whose NFKD output differs from ordinary lowercase.
const folds = new Map(Object.entries({"ß": "ss", "ͅ": "ι", "ς": "σ", "ᲀ": "в", "ᲁ": "д", "ᲂ": "о", "ᲃ": "с", "ᲄ": "т", "ᲅ": "т", "ᲆ": "ъ", "ᲇ": "ѣ", "ᲈ": "ꙋ", "ẞ": "ss", "ᾀ": "αι", "ᾁ": "αι", "ᾂ": "αι", "ᾃ": "αι", "ᾄ": "αι", "ᾅ": "αι", "ᾆ": "αι", "ᾇ": "αι", "ᾈ": "αι", "ᾉ": "αι", "ᾊ": "αι", "ᾋ": "αι", "ᾌ": "αι", "ᾍ": "αι", "ᾎ": "αι", "ᾏ": "αι", "ᾐ": "ηι", "ᾑ": "ηι", "ᾒ": "ηι", "ᾓ": "ηι", "ᾔ": "ηι", "ᾕ": "ηι", "ᾖ": "ηι", "ᾗ": "ηι", "ᾘ": "ηι", "ᾙ": "ηι", "ᾚ": "ηι", "ᾛ": "ηι", "ᾜ": "ηι", "ᾝ": "ηι", "ᾞ": "ηι", "ᾟ": "ηι", "ᾠ": "ωι", "ᾡ": "ωι", "ᾢ": "ωι", "ᾣ": "ωι", "ᾤ": "ωι", "ᾥ": "ωι", "ᾦ": "ωι", "ᾧ": "ωι", "ᾨ": "ωι", "ᾩ": "ωι", "ᾪ": "ωι", "ᾫ": "ωι", "ᾬ": "ωι", "ᾭ": "ωι", "ᾮ": "ωι", "ᾯ": "ωι", "ᾲ": "αι", "ᾳ": "αι", "ᾴ": "αι", "ᾷ": "αι", "ᾼ": "αι", "ῂ": "ηι", "ῃ": "ηι", "ῄ": "ηι", "ῇ": "ηι", "ῌ": "ηι", "ῲ": "ωι", "ῳ": "ωι", "ῴ": "ωι", "ῷ": "ωι", "ῼ": "ωι"}));
// Unicode characters with nonzero canonical combining class (Python unicodedata 15.0.0).
const combining = /[\u{300}-\u{34e}\u{350}-\u{36f}\u{483}-\u{487}\u{591}-\u{5bd}\u{5bf}\u{5c1}-\u{5c2}\u{5c4}-\u{5c5}\u{5c7}\u{610}-\u{61a}\u{64b}-\u{65f}\u{670}\u{6d6}-\u{6dc}\u{6df}-\u{6e4}\u{6e7}-\u{6e8}\u{6ea}-\u{6ed}\u{711}\u{730}-\u{74a}\u{7eb}-\u{7f3}\u{7fd}\u{816}-\u{819}\u{81b}-\u{823}\u{825}-\u{827}\u{829}-\u{82d}\u{859}-\u{85b}\u{898}-\u{89f}\u{8ca}-\u{8e1}\u{8e3}-\u{8ff}\u{93c}\u{94d}\u{951}-\u{954}\u{9bc}\u{9cd}\u{9fe}\u{a3c}\u{a4d}\u{abc}\u{acd}\u{b3c}\u{b4d}\u{bcd}\u{c3c}\u{c4d}\u{c55}-\u{c56}\u{cbc}\u{ccd}\u{d3b}-\u{d3c}\u{d4d}\u{dca}\u{e38}-\u{e3a}\u{e48}-\u{e4b}\u{eb8}-\u{eba}\u{ec8}-\u{ecb}\u{f18}-\u{f19}\u{f35}\u{f37}\u{f39}\u{f71}-\u{f72}\u{f74}\u{f7a}-\u{f7d}\u{f80}\u{f82}-\u{f84}\u{f86}-\u{f87}\u{fc6}\u{1037}\u{1039}-\u{103a}\u{108d}\u{135d}-\u{135f}\u{1714}-\u{1715}\u{1734}\u{17d2}\u{17dd}\u{18a9}\u{1939}-\u{193b}\u{1a17}-\u{1a18}\u{1a60}\u{1a75}-\u{1a7c}\u{1a7f}\u{1ab0}-\u{1abd}\u{1abf}-\u{1ace}\u{1b34}\u{1b44}\u{1b6b}-\u{1b73}\u{1baa}-\u{1bab}\u{1be6}\u{1bf2}-\u{1bf3}\u{1c37}\u{1cd0}-\u{1cd2}\u{1cd4}-\u{1ce0}\u{1ce2}-\u{1ce8}\u{1ced}\u{1cf4}\u{1cf8}-\u{1cf9}\u{1dc0}-\u{1dff}\u{20d0}-\u{20dc}\u{20e1}\u{20e5}-\u{20f0}\u{2cef}-\u{2cf1}\u{2d7f}\u{2de0}-\u{2dff}\u{302a}-\u{302f}\u{3099}-\u{309a}\u{a66f}\u{a674}-\u{a67d}\u{a69e}-\u{a69f}\u{a6f0}-\u{a6f1}\u{a806}\u{a82c}\u{a8c4}\u{a8e0}-\u{a8f1}\u{a92b}-\u{a92d}\u{a953}\u{a9b3}\u{a9c0}\u{aab0}\u{aab2}-\u{aab4}\u{aab7}-\u{aab8}\u{aabe}-\u{aabf}\u{aac1}\u{aaf6}\u{abed}\u{fb1e}\u{fe20}-\u{fe2f}\u{101fd}\u{102e0}\u{10376}-\u{1037a}\u{10a0d}\u{10a0f}\u{10a38}-\u{10a3a}\u{10a3f}\u{10ae5}-\u{10ae6}\u{10d24}-\u{10d27}\u{10eab}-\u{10eac}\u{10efd}-\u{10eff}\u{10f46}-\u{10f50}\u{10f82}-\u{10f85}\u{11046}\u{11070}\u{1107f}\u{110b9}-\u{110ba}\u{11100}-\u{11102}\u{11133}-\u{11134}\u{11173}\u{111c0}\u{111ca}\u{11235}-\u{11236}\u{112e9}-\u{112ea}\u{1133b}-\u{1133c}\u{1134d}\u{11366}-\u{1136c}\u{11370}-\u{11374}\u{11442}\u{11446}\u{1145e}\u{114c2}-\u{114c3}\u{115bf}-\u{115c0}\u{1163f}\u{116b6}-\u{116b7}\u{1172b}\u{11839}-\u{1183a}\u{1193d}-\u{1193e}\u{11943}\u{119e0}\u{11a34}\u{11a47}\u{11a99}\u{11c3f}\u{11d42}\u{11d44}-\u{11d45}\u{11d97}\u{11f41}-\u{11f42}\u{16af0}-\u{16af4}\u{16b30}-\u{16b36}\u{16ff0}-\u{16ff1}\u{1bc9e}\u{1d165}-\u{1d169}\u{1d16d}-\u{1d172}\u{1d17b}-\u{1d182}\u{1d185}-\u{1d18b}\u{1d1aa}-\u{1d1ad}\u{1d242}-\u{1d244}\u{1e000}-\u{1e006}\u{1e008}-\u{1e018}\u{1e01b}-\u{1e021}\u{1e023}-\u{1e024}\u{1e026}-\u{1e02a}\u{1e08f}\u{1e130}-\u{1e136}\u{1e2ae}\u{1e2ec}-\u{1e2ef}\u{1e4ec}-\u{1e4ef}\u{1e8d0}-\u{1e8d6}\u{1e944}-\u{1e94a}]/gu;

export function normalizeDrinkName(name: string) {
  const folded = Array.from(name, c => /\p{Script=Cherokee}/u.test(c) ? c.toUpperCase() : folds.get(c) ?? c.toLowerCase()).join('');
  return folded.normalize('NFKD').replace(combining, '').replace(/['‘’ʼ]/g, '').replace(/&/g, ' and ')
    .replace(/[-‐‑‒–—/:.,()[\]]+/g, ' ').replace(/(?<![\p{L}\p{N}_])bros(?![\p{L}\p{N}_])/gu, 'brothers')
    // eslint-disable-next-line no-control-regex -- Python str.split includes the four ASCII separators.
    .replace(/[\p{White_Space}\u001c-\u001f]+/gu, ' ').replace(/^ | $/g, '');
}

const aliasesByKey = new Map<string, { key: string; name: string }>();
for (const group of aliases.groups) {
  const name = group.canonical.trim();
  const canonical = { key: normalizeDrinkName(name), name };
  for (const spelling of [name, ...group.aliases]) aliasesByKey.set(normalizeDrinkName(spelling), canonical);
}

export function resolveDrink(name: string) {
  const key = normalizeDrinkName(name);
  return aliasesByKey.get(key) ?? { key, name };
}
