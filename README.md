<p align="center"><img src="https://raw.githubusercontent.com/mdgascar/.github/main/profile/assets/mark.png" alt="md.gascar" width="72"></p>

# malagasy-intl-spec

The shared contract behind malagasy-intl: Malagasy data with official sources, and the test
vectors every language port must pass.

[![CI](https://github.com/mdgascar/malagasy-intl-spec/actions/workflows/ci.yml/badge.svg)](https://github.com/mdgascar/malagasy-intl-spec/actions/workflows/ci.yml)

Spec version: see [`VERSION`](VERSION) · releases are tagged `vX.Y.Z`.

## Modules

| Module                                  | What it does                                                        |
| --------------------------------------- | ------------------------------------------------------------------- |
| [words](modules/number-words/README.md) | `21` → `iraika amby roapolo` and back, ordinals (`fahatelo`)        |
| [phone](modules/phone-number/README.md) | Parse, validate and format `+261` mobile and fixed numbers          |
| [ariary](modules/ariary/README.md)      | `1500` → `1 500 Ar`, parse, words, FMG                              |
| [date](modules/date-time/README.md)     | `2026-11-23` → `23 Novambra 2026` and back, month and weekday names |

Each folder in [`modules/`](modules) holds:

- `README.md`: rules in plain words, sources, recorded disagreements
- `data.yaml`: the data, every entry with `source:` and `checked:`
- `schema.json`: JSON Schema for `data.yaml`
- `tests.yaml`: shared test vectors (the contract)

Error codes shared by every language live in [`errors.yaml`](errors.yaml); the JSON Schemas
for sources, vectors and errors live in [`schemas/`](schemas).

```text
VERSION              spec version, tagged vX.Y.Z on release
errors.yaml          error codes shared by every language
modules/<name>/      README.md · data.yaml · schema.json · tests.yaml
schemas/             source, tests and errors JSON Schemas
tools/               validate, stale-data, style-check, new-module (dev only)
docs/adr/            architecture decisions
```

## The one-stop facade

Each port also gives one object with every writer and the app's settings built in, so a project
chooses once and calls plain functions everywhere. It adds no behaviour: each method calls the
module function with the setting, and the module rules decide the result.

| Method        | Calls               | Setting it uses                      |
| ------------- | ------------------- | ------------------------------------ |
| `words`       | `spell`             | `system`                             |
| `ordinal`     | `spellOrdinal`      | `system`                             |
| `money`       | `formatAriary`      | `ariary` (grouping, decimal, symbol) |
| `phone`       | `formatPhone`       | `phoneFormat`, default `national`    |
| `date`        | `formatDate`        | `dateStyle`                          |
| `time`        | `spellTime`         | none                                 |
| `dateTime`    | `spellDateTime`     | `dateStyle`                          |
| `phoneInput`  | `formatPhoneInput`  | none                                 |
| `amountInput` | `formatAmountInput` | `ariary` (grouping, decimal)         |
| `error`       | `describeError`     | none; the locale is an argument      |

JavaScript: `createMalagasy(settings)`. PHP: `new Malagasy(...)`. A setting that does not exist
is `INVALID_TYPE` in JavaScript; PHP types make it impossible. Decided on 2026-12-02.

## Implementations

Docs for every module, and a playground that runs each port live in the browser:
**[mdgascar.github.io/malagasy-docs](https://mdgascar.github.io/malagasy-docs/)**.

| Language   | Repository                                                         | Package                               |
| ---------- | ------------------------------------------------------------------ | ------------------------------------- |
| JavaScript | [malagasy-intl-js](https://github.com/mdgascar/malagasy-intl-js)   | `@mdgascar/*` on npm                  |
| PHP        | [malagasy-intl-php](https://github.com/mdgascar/malagasy-intl-php) | `mdgascar/malagasy-intl` on Packagist |

Each implementation includes this repository as a git submodule at `spec/`, pinned to a
spec commit. A port is done when it passes every vector. Want another language? Open a
[new-language issue](https://github.com/mdgascar/malagasy-intl-spec/issues/new/choose).

Why this layout: [ADR 0003](docs/adr/0003-split-repos-per-language.md).

## Known bugs

Bugs found in the spec or its data, and what became of them. Report a new one in an
[issue](https://github.com/mdgascar/malagasy-intl-spec/issues/new/choose).

### Fixed in 0.9.0

| Module | Bug                                                                                                                                                                                                                   | Fix                                                                                                      |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| words  | Two numbers had the same words: `iray sy roanjato tapitrisa` was both 201 000 000 and 200 000 001, and `iray sy arivo lavitrisa` both 1 001 000 000 000 and 1 000 000 000 001. A count before a group word used `sy`. | A count is one phrase joined by `amby` (rules 4 and 6): 201 000 000 is `iraika amby roanjato tapitrisa`. |
| words  | `280 000 000` was `valopolo sy roanjato tapitrisa`, against the dictionary and Wikipedia (`valopolo amby roanjato tapitrisa`).                                                                                        | Same fix.                                                                                                |
| words  | Rule 6 gave `iray tapitrisa lavitrisa` as 10¹⁸; it is 10¹⁵.                                                                                                                                                           | Example corrected.                                                                                       |
| ariary | `parseAriary` rounded decimals a number cannot hold (`0,123456789012345678`) without a word.                                                                                                                          | `PRECISION_LOSS`, or the exact digits with `{ as: 'text' }`.                                             |
| ariary | `fmgToAriary` and `ariaryToFmg` rounded results a number cannot hold (`0.30000000000000004` FMG → `0.06000000000000001` Ar).                                                                                          | Same fix.                                                                                                |
| ariary | `formatAriary` wrote amounts that `parseAriary` refused: formatting writes every decimal (up to 329 characters), reading stopped at 32.                                                                               | Reading takes 329 characters, so every formatted amount reads back.                                      |
| phone  | Yas numbers in `036` were `UNKNOWN_OPERATOR`.                                                                                                                                                                         | `36` added for Yas Madagascar.                                                                           |
| phone  | Fixed-line numbers (`020 …`, `022 …`) were `UNKNOWN_OPERATOR`, and the error description said "mobile operator".                                                                                                      | Fixed lines added with their zones and towns (rule 3); `UNKNOWN_OPERATOR` covers every operator.         |

### Fixed in 0.13.0

| Module    | Bug                                                                                                                                                               | Fix                                                                                  |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| date-time | `spellTime` said minutes with fractions and counted down (`sy sasany`, `telo latsaka fahefany`), and gave wrong parts of the day at night (`2:00` was `maraina`). | Every minute counted with `minitra`; `alina` 0–3 and 20–23, `hariva` 18–19 (rule 7). |

### Fixed in 0.11.0

| Module | Bug                                                                                                                                                                   | Fix                                                                                                        |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| words  | From one million billion up, a few phrases are written the same for two numbers (`dimy amby roapolo tapitrisa lavitrisa`), so `parseWords` had to answer `AMBIGUOUS`. | `parseWords` reads up to 15 digits, where every phrase names one number; larger values are `OUT_OF_RANGE`. |
| date   | `5 Mey 12` read as two dates (`Mey` is both the name and the abbreviation of May), so `parseDate` answered `AMBIGUOUS`.                                               | Without a style, the styles are tried in a fixed order and the first that reads wins (`long`).             |

### Open

None.

## Contributing

You can help without writing code: fix data with a source, or add test vectors. See
[CONTRIBUTING.md](.github/CONTRIBUTING.md).

## License

[MIT](LICENSE)
