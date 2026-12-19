const validateRfc = require('../index');
const getCheckDigit = require('../getCheckDigit');
const forbiddenWords = require('../forbiddenWords.json');
const validRfcs = require('../validRfcs.json');

// Appends the right check digit to an RFC without it.
const withCheckDigit = (base) => base + getCheckDigit(`${base}0`);

const invalid = (...errors) => ({ rfc: null, isValid: false, type: null, errors });

describe('.validateRfc', () => {
  describe('when RFC is valid', () => {
    it('should return true for a valid person RFC', () => {
      const rfc = 'MHTR93041179A';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc,
        isValid: true,
        type: 'person'
      });
    });

    it('should return true for a valid company RFC', () => {
      const rfc = 'RET130705MD5';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc,
        isValid: true,
        type: 'company'
      });
    });

    it('should return true when rfc has & or Ñ', () => {
      const rfc = 'Ñ&T130705MD6';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc,
        isValid: true,
        type: 'company'
      });
    });

    it('should work with lowercase and symbols', () => {
      const rfc = '  mhtr-930411/79a  ';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc: 'MHTR93041179A',
        isValid: true,
        type: 'person'
      });
    });

    it('should return valid for those documented cases when the check digit does not match', () => {
      const rfc = 'LME060822IH5';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc: 'LME060822IH5',
        isValid: true,
        type: 'company'
      });
    });
  });

  describe('support for special cases', () => {
    it('should return is valid and type "generic" for RFC XAXX010101000', () => {
      const rfc = 'XAXX010101000';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc: 'XAXX010101000',
        isValid: true,
        type: 'generic'
      });
    });

    it('should return is valid and type "foreign" for RFC XEXX010101000', () => {
      const rfc = 'XEXX010101000';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc: 'XEXX010101000',
        isValid: true,
        type: 'foreign'
      });
    });
  });

  describe('when RFC is not valid', () => {
    it('should return not valid and specify errors when input is not a string', () => {
      const rfc = null;
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc: null,
        isValid: false,
        type: null,
        errors: ['INVALID_FORMAT']
      });
    });

    it('should return not valid and specify errors when format is incorrect', () => {
      const rfc = 'INVALID_RFC';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc: null,
        isValid: false,
        type: null,
        errors: ['INVALID_FORMAT']
      });
    });

    it('should return not valid and specify errors when format is correct but date is not', () => {
      const rfc = 'MHTR815511A70';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc: null,
        isValid: false,
        type: null,
        errors: ['INVALID_DATE']
      });
    });

    it('should return not valid and specify errors when check digit is not correct and `validateCheckDigit` is true', () => {
      const rfc = 'MHTR810511A79';
      const response = validateRfc(rfc, { validateCheckDigit: true });
      expect(response).toEqual({
        rfc: null,
        isValid: false,
        type: null,
        errors: ['INVALID_CHECK_DIGIT']
      });
    });

    it('should skip check digit validation by default', () => {
      const rfc = 'MHTR810511A79';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc,
        isValid: true,
        type: 'person'
      });
    });

    it('should skip check digit validation when `validateCheckDigit` is false', () => {
      const rfc = 'MHTR810511A79';
      const response = validateRfc(rfc, { validateCheckDigit: false });
      expect(response).toEqual({
        rfc,
        isValid: true,
        type: 'person'
      });
    });

    it('should return not valid and specify errors when contains a forbidden word', () => {
      const rfc = 'FETO930411792';
      const response = validateRfc(rfc);
      expect(response).toEqual({
        rfc: null,
        isValid: false,
        type: null,
        errors: ['FORBIDDEN_WORD']
      });
    });

    it('should return multiple errors when is required', () => {
      const rfc = 'MHTR815511778';
      const response = validateRfc(rfc, { validateCheckDigit: true });
      expect(response).toEqual({
        rfc: null,
        isValid: false,
        type: null,
        errors: ['INVALID_DATE', 'INVALID_CHECK_DIGIT']
      });
    });
  });

  describe('date validation', () => {
    it.each([
      ['February 30th', 'MHTR930230A70'],
      ['April 31st', 'MHTR930431A76'],
      ['February 29th of a non-leap year ("01")', 'MHTR010229A70'],
      ['month 00', 'MHTR930011A77'],
      ['month 13', 'MHTR931311A74'],
      ['day 00', 'MHTR930400A73'],
      ['February 30th in a company RFC', 'RET130230MD7'],
    ])('returns INVALID_DATE for %s', (_, rfc) => {
      expect(validateRfc(rfc)).toEqual(invalid('INVALID_DATE'));
    });

    it.each([
      ['February 29th of a leap year ("96")', 'MHTR960229A70', 'person'],
      ['February 29th of year "00" (2000 is a leap year)', 'MHTR000229A78', 'person'],
      ['February 29th of year "00" in a company RFC', 'Ñ&T000229MDA', 'company'],
    ])('returns valid for %s', (_, rfc, type) => {
      expect(validateRfc(rfc)).toEqual({ rfc, isValid: true, type });
    });
  });

  describe('format rules', () => {
    it.each([
      ['an empty string', ''],
      ['11 characters', 'MHTR9304117'],
      ['14 characters', 'MHTR93041179A0'],
      ['5 letters', 'MHTRA93041179A'],
      ['2 letters', 'MH93041179A'],
      ['a letter other than A as the check digit', 'MHTR93041179B'],
      ['a letter in the date', 'MHTR9304I179A'],
    ])('returns INVALID_FORMAT for %s', (_, rfc) => {
      expect(validateRfc(rfc)).toEqual(invalid('INVALID_FORMAT'));
    });

    it('rejects a check digit other than 0-9 or A even when validateCheckDigit is false', () => {
      expect(validateRfc('MHTR93041179B', { validateCheckDigit: false }))
        .toEqual(invalid('INVALID_FORMAT'));
    });

    it('does not report FORBIDDEN_WORD when the format is invalid', () => {
      expect(validateRfc('CACA')).toEqual(invalid('INVALID_FORMAT'));
    });
  });

  describe('input normalization', () => {
    it('removes whitespace and ASCII punctuation but keeps "&"', () => {
      expect(validateRfc(' ñ&t-130705.md6\t')).toEqual({
        rfc: 'Ñ&T130705MD6',
        isValid: true,
        type: 'company',
      });
    });

    it('normalizes special cases', () => {
      expect(validateRfc('xaxx-010101-000')).toEqual({
        rfc: 'XAXX010101000',
        isValid: true,
        type: 'generic',
      });
    });

    it.each([
      ['accented letters', 'MHTR93041É179A'],
      ['emoji', 'MHTR93041179A🙂'],
    ])('does not silently drop %s', (_, rfc) => {
      expect(validateRfc(rfc)).toEqual(invalid('INVALID_FORMAT'));
    });

    it.each([
      ['an array', ['MHTR93041179A']],
      ['an array of parts', ['MHTR', '93041179A']],
      ['undefined', undefined],
      ['a number', 930411],
      ['an object', { toString: () => 'MHTR93041179A' }],
    ])('returns INVALID_FORMAT when input is %s', (_, input) => {
      expect(validateRfc(input)).toEqual(invalid('INVALID_FORMAT'));
    });
  });

  describe('options', () => {
    it.each([
      ['null', null],
      ['undefined', undefined],
      ['an empty object', {}],
    ])('skips the check digit validation by default when options is %s', (_, options) => {
      expect(validateRfc('MHTR810511A79', options)).toEqual({
        rfc: 'MHTR810511A79',
        isValid: true,
        type: 'person',
      });
      expect(validateRfc('MHTR93041179A', options)).toEqual({
        rfc: 'MHTR93041179A',
        isValid: true,
        type: 'person',
      });
    });

    it('still reports other errors when validateCheckDigit is false', () => {
      expect(validateRfc('MHTR930230A79', { validateCheckDigit: false }))
        .toEqual(invalid('INVALID_DATE'));
      expect(validateRfc('FETO930411799', { validateCheckDigit: false }))
        .toEqual(invalid('FORBIDDEN_WORD'));
    });

    it('validates the check digit when validateCheckDigit is true', () => {
      expect(validateRfc('MHTR810511A79', { validateCheckDigit: true }))
        .toEqual(invalid('INVALID_CHECK_DIGIT'));
      expect(validateRfc('MHTR93041179A', { validateCheckDigit: true })).toEqual({
        rfc: 'MHTR93041179A',
        isValid: true,
        type: 'person',
      });
    });
  });

  describe('validateCheckDigit option values', () => {
    it.each([
      ['a truthy non-boolean', 1],
    ])('validates the check digit for %s', (_, value) => {
      expect(validateRfc('MHTR810511A79', { validateCheckDigit: value }))
        .toEqual(invalid('INVALID_CHECK_DIGIT'));
    });

    it('ignores the removed omitVerificationDigit option', () => {
      expect(validateRfc('MHTR810511A79', { omitVerificationDigit: false })).toEqual({
        rfc: 'MHTR810511A79',
        isValid: true,
        type: 'person',
      });
    });
  });

  describe('documented valid RFCs', () => {
    it.each(validRfcs)('returns valid for "%s", even when the check digit is validated', (rfc) => {
      expect(validateRfc(rfc, { validateCheckDigit: true })).toEqual({
        rfc,
        isValid: true,
        type: rfc.length === 12 ? 'company' : 'person',
      });
    });

    it('only accepts the exact RFC, not one with a different homoclave', () => {
      expect(validateRfc('LME060822IA6')).toEqual({
        rfc: 'LME060822IA6',
        isValid: true,
        type: 'company',
      });
      expect(validateRfc('LME060822IA5', { validateCheckDigit: true }))
        .toEqual(invalid('INVALID_CHECK_DIGIT'));
    });

    it('keeps the list sorted, uppercase and without duplicates', () => {
      expect(validRfcs).toEqual([...new Set(validRfcs)].sort());
      validRfcs.forEach((rfc) => expect(rfc).toEqual(rfc.toUpperCase()));
    });
  });

  describe('forbidden words', () => {
    it.each(forbiddenWords)('rejects "%s"', (word) => {
      const rfc = withCheckDigit(`${word}930411A7`);
      expect(validateRfc(rfc)).toEqual(invalid('FORBIDDEN_WORD'));
    });
  });

  describe('multiple errors', () => {
    it('reports a forbidden word together with other errors, in order', () => {
      expect(validateRfc('FETO931311790', { validateCheckDigit: true })).toEqual(
        invalid('INVALID_DATE', 'INVALID_CHECK_DIGIT', 'FORBIDDEN_WORD'),
      );
    });

    it('returns a new errors array on every call', () => {
      const first = validateRfc('XYZ');
      first.errors.push('CHANGED');
      expect(validateRfc('XYZ')).toEqual(invalid('INVALID_FORMAT'));
    });
  });
});
