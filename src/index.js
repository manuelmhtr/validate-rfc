const getCheckDigit = require('./getCheckDigit');
const forbiddenWords = require('./forbiddenWords.json');
const validRfcs = require('./validRfcs.json');

// 3 letters for companies or 4 for people, a YYMMDD date, two homoclave
// characters and a check digit (0-9 or A).
const RFC_REGEXP = /^[A-ZÑ&]{3,4}[0-9]{6}[A-Z0-9]{2}[0-9A]$/;
const INVALID_FORMAT_ERROR = 'INVALID_FORMAT';
const INVALID_DATE_ERROR = 'INVALID_DATE';
const INVALID_VERIFICATION_DIGIT_ERROR = 'INVALID_VERIFICATION_DIGIT';
const FORBIDDEN_WORD_ERROR = 'FORBIDDEN_WORD';
const RFC_TYPE_FOR_LENGTH = {
  12: 'company',
  13: 'person',
};
const SPECIAL_CASES = {
  XEXX010101000: 'foreign',
  XAXX010101000: 'generic',
};

// Whitespace and ASCII punctuation (except "&", which is valid in an RFC) are
// treated as separators and removed. Any other character (accented letters,
// emoji...) is kept so the format check rejects it instead of it being
// silently dropped.
const SEPARATORS_REGEXP = /[\s!-%'-/:-@[-`{-~]/g;

const parseInput = (input) => {
  if (typeof input !== 'string') return '';
  return input.toUpperCase().replace(SEPARATORS_REGEXP, '');
};

const isRealDate = (year, month, day) => {
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year
    && date.getUTCMonth() === month - 1
    && date.getUTCDate() === day;
};

// The RFC only has 2 digits for the year, so the date is valid when it exists
// in either the 1900s or the 2000s (this only matters for February 29th of
// year "00", which exists in 2000 but not in 1900).
const validateDate = (rfc) => {
  const dateStr = rfc.slice(-9, -3);
  const shortYear = Number(dateStr.slice(0, 2));
  const month = Number(dateStr.slice(2, 4));
  const day = Number(dateStr.slice(4, 6));
  return isRealDate(1900 + shortYear, month, day) || isRealDate(2000 + shortYear, month, day);
};

const validateVerificationDigit = (rfc) => {
  const digit = rfc.slice(-1);
  const expected = getCheckDigit(rfc);
  return expected === digit;
};

const hasForbiddenWords = (rfc) => {
  const prefix = rfc.slice(0, 4);
  return forbiddenWords.includes(prefix);
};

const isSpecialCase = (rfc) => Object.prototype.hasOwnProperty.call(SPECIAL_CASES, rfc);

const isValidCase = (rfc) => validRfcs.includes(rfc);

const validate = (rfc, { omitVerificationDigit = false } = {}) => {
  if (isSpecialCase(rfc) || isValidCase(rfc)) return [];
  const errors = [];
  const hasValidFormat = RFC_REGEXP.test(rfc);
  const hasValidDate = hasValidFormat ? validateDate(rfc) : true;
  const hasValidDigit = hasValidFormat ? validateVerificationDigit(rfc) : true;
  if (!hasValidFormat) errors.push(INVALID_FORMAT_ERROR);
  if (!hasValidDate) errors.push(INVALID_DATE_ERROR);
  if (!hasValidDigit && !omitVerificationDigit) errors.push(INVALID_VERIFICATION_DIGIT_ERROR);
  if (hasValidFormat && hasForbiddenWords(rfc)) errors.push(FORBIDDEN_WORD_ERROR);
  return errors;
};

const getType = (rfc) => SPECIAL_CASES[rfc] || RFC_TYPE_FOR_LENGTH[rfc.length] || null;

const getValidResponse = (rfc) => ({
  isValid: true,
  rfc,
  type: getType(rfc),
});

const getInvalidResponse = (errors) => ({
  isValid: false,
  rfc: null,
  type: null,
  errors,
});

module.exports = (input, options) => {
  const rfc = parseInput(input);
  const errors = validate(rfc, options || {});
  const isValid = errors.length === 0;

  return isValid ? getValidResponse(rfc) : getInvalidResponse(errors);
};
