const VALUES_MAP = {
  '0': 0,
  '1': 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  'A': 10,
  'B': 11,
  'C': 12,
  'D': 13,
  'E': 14,
  'F': 15,
  'G': 16,
  'H': 17,
  'I': 18,
  'J': 19,
  'K': 20,
  'L': 21,
  'M': 22,
  'N': 23,
  '&': 24,
  'O': 25,
  'P': 26,
  'Q': 27,
  'R': 28,
  'S': 29,
  'T': 30,
  'U': 31,
  'V': 32,
  'W': 33,
  'X': 34,
  'Y': 35,
  'Z': 36,
  ' ': 37,
  'Ñ': 38
};

const getScore = (string) => string.split('').reverse().reduce((sum, char, i) => {
  const index = i + 2;
  const value = VALUES_MAP[char] || 0;
  return sum + value * index;
}, 0);

// Company RFCs have 12 characters: they are padded with a leading space so
// they get the same weights as people's 13-character RFCs.
module.exports = (input) => {
  const rfc = input.length === 12 ? ` ${input}` : input;
  const base = rfc.slice(0, -1);
  const score = getScore(base);
  const remainder = score % 11;
  if (remainder === 0) return '0';
  const digit = 11 - remainder;
  return digit === 10 ? 'A' : String(digit);
};
