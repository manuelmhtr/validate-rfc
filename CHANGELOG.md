# Changelog
All notable changes to this project will be documented in this file.

## [4.1.0] - 2026-12-19
### Added
- An [online demo](https://manuelmhtr.github.io/validate-rfc/) in `docs/` to validate RFCs and try the options in the browser. `pnpm build` also writes the copy of the library it uses (`docs/validate-rfc.js`). The npm package is unchanged.

## [4.0.0] - 2026-12-18
### Changed (breaking)
- The `omitVerificationDigit` option was replaced by `validateCheckDigit` (default `false`), so a falsy value means the check digit is not validated. `omitVerificationDigit` is now ignored: replace `{ omitVerificationDigit: false }` with `{ validateCheckDigit: true }`, and remove `{ omitVerificationDigit: true }`, which is now the default.
- The `INVALID_VERIFICATION_DIGIT` error was renamed to `INVALID_CHECK_DIGIT`, the same name used by [validate-curp](https://github.com/manuelmhtr/validate-curp).

## [3.0.0] - 2026-12-18
### Changed (breaking)
- `omitVerificationDigit` is now `true` by default: the check digit is no longer validated unless you pass `{ omitVerificationDigit: false }`. The SAT has issued valid RFCs whose check digit doesn't match, so validating it by default rejected real RFCs unless they had been added to the list of valid RFCs (like `LME060822IH5`). To keep the 2.x behavior, pass `{ omitVerificationDigit: false }`.
- As a result, `INVALID_VERIFICATION_DIGIT` is only reported when `omitVerificationDigit` is `false`.

## [2.1.0] - 2026-12-18
### Added
- `FOSA730325H42` to the list of valid RFCs ([#34](https://github.com/manuelmhtr/validate-rfc/pull/34)).
- `lint` script, run in CI.

### Fixed
- Impossible dates (e.g. February 30th, April 31st, or February 29th of a non-leap year) were accepted as valid.
- Accented letters, emoji and other non-ASCII characters were silently removed, making some invalid inputs valid. Only whitespace and ASCII symbols (except `&`) are removed now.
- Non-string inputs (arrays, objects, numbers) are reported as `INVALID_FORMAT` instead of being converted to strings.
- The last character must be a valid check digit (`0`-`9` or `A`), also when `omitVerificationDigit` is `true`.
- `FORBIDDEN_WORD` is no longer reported when the format is invalid.
- Passing `null` as `options` threw a `TypeError`.
- The browser build in `dist/` was missing the latest RFCs added to the list of valid RFCs.
- TypeScript declarations: they now match the CommonJS export (`export =`), the `null` values returned for invalid RFCs, and the cleaned-up `rfc` (a `string`, not the input's type). The result type is split on `isValid`.
- CI was broken: it ran on Node.js 16 with an outdated setup.

### Changed
- The npm package now only includes `dist/`, the type declarations and the changelog.
- Development now uses pnpm instead of Yarn.
- Updated development dependencies: Rollup 5 (with `@rollup/plugin-terser` replacing the deprecated `rollup-plugin-terser`), Jest 30, Babel 7.29 and ESLint 10. Linting now uses ESLint's recommended rules: the previous config extended the Airbnb rules, which were not installed and do not support recent ESLint versions.
- README rewritten: features, TypeScript usage, how an RFC is built, and examples that return the documented errors.

## [2.0.3] - 2023-07-22
### Changed
- Include typescript declaration file in package.json ([#33](https://github.com/manuelmhtr/validate-rfc/pull/33) by [@armando-cruz-digital](https://github.com/armando-cruz-digital))

## [2.0.2] - 2022-07-24
### Changed
- Translated README to English.
- Replaced Mocha with Jest.

## [2.0.1] - 2021-08-23
### Fixed
- Update TS definition file.

## [2.0.0] - 2021-06-12
### Added
- Accepts an optional second parameter `options`.
- Accepts the options `omitVerificationDigit` to skip the `INVALID_VERIFICATION_DIGIT` error validation.
- Adds the `FORBIDDEN_WORD` error that validates the RFC does not contain one of the "inconvenient" words.
- Add the `valid-rfc.json` list with the list of valid RFCs by the SAT that does not comply with the "verification digit" rule.
