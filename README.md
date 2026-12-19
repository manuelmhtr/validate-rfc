# validate-rfc

[![Tests](https://github.com/manuelmhtr/validate-rfc/actions/workflows/tests.yml/badge.svg)](https://github.com/manuelmhtr/validate-rfc/actions/workflows/tests.yml)
[![npm version](https://img.shields.io/npm/v/validate-rfc)](https://www.npmjs.com/package/validate-rfc)
[![npm downloads](https://img.shields.io/npm/dm/validate-rfc)](https://www.npmjs.com/package/validate-rfc)
![TypeScript types included](https://img.shields.io/badge/types-included-blue)
[![License](https://img.shields.io/github/license/manuelmhtr/validate-rfc?color=blue)](LICENSE)

Validate Mexican [RFCs](https://es.wikipedia.org/wiki/Registro_Federal_de_Contribuyentes) (_Registro Federal de Contribuyentes_, the tax ID) in Node.js and the browser, and find out exactly why one is invalid.

**[Try it in your browser →](https://manuelmhtr.github.io/validate-rfc/)**

```js
const validateRfc = require('validate-rfc');

validateRfc('mhtr93041179a');
// => { isValid: true, rfc: 'MHTR93041179A', type: 'person' }

validateRfc('MHTR930230A70');
// => { isValid: false, rfc: null, type: null, errors: ['INVALID_DATE'] }
```

## Features

- ✅ **More than a regex.** Checks the structure, the date and the list of forbidden words, and can also verify the check digit.
- 🏢 **Tells people and companies apart.** Every valid RFC comes with its `type`: `person`, `company`, or one of the SAT's generic RFCs.
- 🔍 **Tells you what's wrong.** Every invalid RFC comes back with a list of error codes, so you can show users a useful message.
- 🧹 **Forgiving input.** Accepts lowercase letters, spaces and separators such as `-` or `.`, and returns the RFC cleaned up.
- 🪶 **Tiny, with zero dependencies.** About 1.4 KB gzipped.
- 🟦 **TypeScript ready.** Type declarations are included.
- 🌐 **Runs anywhere.** Node.js, bundlers, or a plain `<script>` tag.

## Install

```shell
npm install validate-rfc
```

Or with pnpm or Yarn:

```shell
pnpm add validate-rfc
yarn add validate-rfc
```

### Browser

Load it from a CDN. It adds a global `validateRfc` function:

```html
<script src="https://cdn.jsdelivr.net/gh/manuelmhtr/validate-rfc@v4.0.0/dist/index.js"></script>
<script>
  var result = validateRfc('mhtr93041179a');
  console.log(result.isValid); // true
</script>
```

> Pin a version as shown above in production. `@latest` is also available, but it may change under you.

## Usage

### CommonJS

```js
const validateRfc = require('validate-rfc');

const result = validateRfc(input);

if (result.isValid) {
  save(result.rfc, result.type); // e.g. 'MHTR93041179A', 'person'
} else {
  console.log(result.errors); // e.g. ['INVALID_DATE']
}
```

### ES modules and TypeScript

```ts
import validateRfc from 'validate-rfc';

const result = validateRfc(input);

if (result.isValid) {
  result.rfc; // string
  result.type; // 'person' | 'company' | 'generic' | 'foreign'
} else {
  result.errors; // validateRfc.ErrorCode[]
}
```

In TypeScript, the default import needs `esModuleInterop` (on by default in most setups). Without it, use `import validateRfc = require('validate-rfc');`.

The result type is split on `isValid`, so TypeScript knows `rfc` and `type` are set when the RFC is valid, and that `errors` is present when it isn't.

## API

### `validateRfc(rfc, [options])`

| Parameter | Type | Description |
| --------- | ---- | ----------- |
| `rfc` | `string` | The RFC to validate. Any value that is not a string is reported as `INVALID_FORMAT`. |
| `options` | `object` | Optional settings (see below). |

#### Options

| Option | Type | Default | Description |
| ------ | ---- | ------- | ----------- |
| `validateCheckDigit` | `boolean` | `false` | Also validate the [check digit](https://en.wikipedia.org/wiki/Check_digit) (the last character). It is off by default because the SAT has issued valid RFCs whose check digit is wrong (see [Check digit mismatches](#check-digit-mismatches)). All other checks always apply. |

> **Upgrading to v4:** the `omitVerificationDigit` option was replaced by `validateCheckDigit`, and the `INVALID_VERIFICATION_DIGIT` error was renamed to `INVALID_CHECK_DIGIT`. `omitVerificationDigit` is now ignored:
>
> | Before | v4 |
> | ------ | -- |
> | `{ omitVerificationDigit: false }` (or no option in v2) | `{ validateCheckDigit: true }` |
> | `{ omitVerificationDigit: true }` (or no option in v3) | No option needed |
> | `'INVALID_VERIFICATION_DIGIT'` | `'INVALID_CHECK_DIGIT'` |

```js
validateRfc('MHTR810511A79');
// => { isValid: true, rfc: 'MHTR810511A79', type: 'person' }

validateRfc('MHTR810511A79', { validateCheckDigit: true });
// => { isValid: false, rfc: null, type: null, errors: ['INVALID_CHECK_DIGIT'] }
```

#### Returns

| Property | Type | Description |
| -------- | ---- | ----------- |
| `isValid` | `boolean` | Whether the input is a valid RFC. |
| `rfc` | `string \| null` | The cleaned-up RFC, or `null` when it is invalid. |
| `type` | `string \| null` | The kind of RFC (see below), or `null` when it is invalid. |
| `errors` | `string[]` | Only present when the RFC is invalid: every reason it failed (see below). |

**Types:**

| Type | Meaning |
| ---- | ------- |
| `person` | An individual (_persona física_). 13 characters. |
| `company` | A company or other legal entity (_persona moral_). 12 characters. |
| `generic` | The generic RFC `XAXX010101000`, used for sales to the general public. |
| `foreign` | The RFC `XEXX010101000`, used for foreign residents. |

**Input clean-up:** the input is uppercased, and whitespace and ASCII symbols such as `-`, `.`, `/` or `_` are removed (except `&`, which can be part of an RFC), so `' mhtr-930411-79a '` is valid. Any other character, such as accented letters or emoji, is kept and makes the RFC invalid.

### Error codes

| Error | Meaning | Example |
| ----- | ------- | ------- |
| `INVALID_FORMAT` | The input doesn't have the length or structure of an RFC. When the format is wrong, no other check runs. | `XYZ` |
| `INVALID_DATE` | The date doesn't exist. | `MHTR815511A70` (month 55)<br>`MHTR930230A70` (February 30th) |
| `INVALID_CHECK_DIGIT` | The last character doesn't match the calculated check digit. Only reported when `validateCheckDigit` is `true`. | `MHTR810511A79` (should end in `2`) |
| `FORBIDDEN_WORD` | The first four letters form one of the [words the SAT doesn't allow](src/forbiddenWords.json) (from the [official list](https://solucionfactible.com/sfic/resources/files/palabrasInconvenientes-rfc.pdf)). | `FETO930411792` |

An RFC can have several errors at once, for example `['INVALID_DATE', 'FORBIDDEN_WORD']`.

## How an RFC is built

People have 13 characters and companies have 12. This is what the library checks in each part:

```
 Person:   M H T R  9 3 0 4 1 1  7 9  A
 Company:    R E T  1 3 0 7 0 5  M D  5
           └──┬──┘  └────┬────┘  └┬┘  │
              │          │        │   └── Check digit (0-9 or A), calculated from the rest
              │          │        └────── Homoclave, assigned by the SAT
              │          └─────────────── Date: YYMMDD (birth date, or incorporation date for companies)
              └────────────────────────── Letters from the name: 4 for people, 3 for companies
```

The year has only two digits, so the date is accepted if it exists in either the 1900s or the 2000s.

The check digit must always be `0`-`9` or `A`, but whether it matches the rest of the RFC is only checked when `validateCheckDigit` is `true`.

## Limitations

This library checks that an RFC **is well formed and internally consistent**. It works offline and doesn't check that the RFC is registered with the SAT. For that, try [Verifier](https://rapidapi.com/manuelmhtr/api/verifier), which can also tell you whether an RFC is blacklisted.

## Known issues

### Check digit mismatches

Some RFCs issued by the SAT (Mexico's tax authority) don't pass the check digit validation. For example, `LME060822IH5` is a valid RFC that can be invoiced according to the [SAT's official validator](https://agsc.siat.sat.gob.mx/PTSC/ValidaRFC/index.jsf), but its check digit should be `3`, not `5`.

Because the SAT accepts these RFCs, **the check digit is not validated by default**, so they are reported as valid. The trade-off is that a typo in the last character is not caught.

If you want to catch those typos, pass `{ validateCheckDigit: true }`. RFCs in the [list of valid RFCs](src/validRfcs.json) are still accepted in that mode. If you find a real RFC that fails the check digit, add it to that list with a pull request (keep it uppercase and sorted alphabetically), so everyone who validates the check digit benefits.

References:
- [Issue #10](https://github.com/manuelmhtr/validate-rfc/issues/10)
- [Validación de RFC con errores (Stack Overflow en español)](https://es.stackoverflow.com/questions/140420/validacion-de-rfc-con-errores)

## Development

```shell
pnpm install
pnpm test    # run the tests
pnpm lint    # run ESLint
pnpm build   # build dist/index.js and the demo's copy in docs/
```

The [online demo](https://manuelmhtr.github.io/validate-rfc/) is the static page in [`docs/`](docs/index.html). After `pnpm build`, open it by serving that folder, for example with `npx serve docs`.

## Used by

| <a href="https://www.zenfi.mx/"><img src="https://avatars.githubusercontent.com/u/68744962?s=200&v=4" width="64" alt="Zenfi"></a><br/>Zenfi | <a href="https://www.yotepresto.com/"><img src="https://avatars.githubusercontent.com/u/31322412?s=200&v=4" width="64" alt="Yotepresto"></a><br/>Yotepresto | <a href="https://www.deacero.com/"><img src="https://avatars.githubusercontent.com/u/64057746?s=200&v=4" width="64" alt="DeAcero"></a><br/>DeAcero | <a href="https://uphold.com/"><img src="https://avatars.githubusercontent.com/u/7734494?s=200&v=4" width="64" alt="Uphold"></a><br/>Uphold |
| :--: | :--: | :--: | :--: |

Using `validate-rfc` in your project? [Open a pull request](https://github.com/manuelmhtr/validate-rfc/pulls) to add your team.

## Related

- [validate-curp](https://github.com/manuelmhtr/validate-curp): validate Mexican CURPs (personal IDs).
- [Verifier](https://rapidapi.com/manuelmhtr/api/verifier): check whether an RFC is registered with the SAT or is blacklisted.

## License

[MIT](LICENSE)
