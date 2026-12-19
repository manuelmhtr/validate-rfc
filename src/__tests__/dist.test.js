// Checks that the browser build (dist/index.js) is up to date with the source.
// If this fails, run `pnpm build`.
const validateRfcFromSource = require('../index');
const validateRfcFromDist = require('../../dist/index');
const validRfcs = require('../validRfcs.json');

describe('browser build (dist/index.js)', () => {
  it.each([
    ['mhtr93041179a', undefined],
    ['RET130705MD5', undefined],
    ['XAXX010101000', undefined],
    ['MHTR930230A70', undefined],
    ['MHTR810511A79', undefined],
    ['MHTR810511A79', { omitVerificationDigit: true }],
    ['MHTR810511A79', { omitVerificationDigit: false }],
    ['MHTR810511A79', null],
    ['FETO930411792', undefined],
    ['MHTR93041É179A', undefined],
    [null, undefined],
    ...validRfcs.map((rfc) => [rfc, undefined]),
  ])('gives the same result as the source for %j', (input, options) => {
    expect(validateRfcFromDist(input, options)).toEqual(validateRfcFromSource(input, options));
  });
});
