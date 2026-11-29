# 0005. Names that say what the code does

- Status: accepted
- Date: 2026-11-29
- Comment window: 7 days from opening the PR

## Context

The product was called `mdg-utils`, the all-in-one npm package `@mdgascar/utils`, a module
`words`, four PHP classes `Data`, and many functions `read`, `failure` or `parts`. None of these
names say what the code does. A reader has to open the file to learn it.

## Decision

Every repository, package, class and function names its purpose: nouns for things, verbs for
actions.

| Before                                                     | Now                                                      |
| ---------------------------------------------------------- | -------------------------------------------------------- |
| product `mdg-utils`                                        | `malagasy-intl` (like JavaScript `Intl`, PHP `intl`)     |
| repos `mdg-utils-spec`, `-js`, `-php`, `-docs`, `-laravel` | `malagasy-intl-spec`, `-js`, `-php`, `-docs`, `-laravel` |
| repo `mdg-utils-bundle`                                    | `malagasy-intl-symfony`                                  |
| modules `words`, `phone`, `date`                           | `number-words`, `phone-number`, `date-time`              |
| npm `@mdgascar/utils`                                      | `@mdgascar/malagasy-intl`                                |
| npm `@mdgascar/words`, `phone`, `date`                     | `@mdgascar/number-words`, `phone-number`, `date-time`    |
| Composer `mdgascar/mdg-utils`                              | `mdgascar/malagasy-intl`                                 |
| PHP `Mdgascar\MdgUtils`                                    | `Mdgascar\MalagasyIntl`                                  |
| `MdgUtilsException`, `MdgError`                            | `MalagasyIntlException`, `MalagasyIntlError`             |

The `ariary` module keeps its name. Public verbs (`spell`, `parseWords`, `formatAriary`,
`parsePhone`, `formatDate`, `spellTime`) keep theirs: they already say what they do.

## Consequences

- Old npm and Packagist packages are deprecated and point to the new names.
- GitHub redirects the old repository URLs; the docs site moves to
  `mdgascar.github.io/malagasy-intl-docs/`.
- No behaviour changes: every vector stays the same.

## Alternatives considered

- `malagasy-locale`, `malagasy-humanize`, `malagasy-i18n`: less familiar to developers, or
  read as translation catalogues.
- Renaming only the code and keeping the packages: leaves the vaguest names (`utils`, `words`)
  in every install command.
