# Roadmap

Reviewed in public each quarter. Each phase ends with something public.

## Now: first release (spec 0.1)

- [x] `spec/words` and `spec/phone` with sources and shared vectors
- [x] `@mdgascar/number-words`, `@mdgascar/phone-number`, `@mdgascar/malagasy-intl`
- [x] Publish 0.1.0 to npm from CI
- [x] Live demo page

## Next: PHP port and remaining modules

- [x] Codegen for PHP; `malagasy-intl-php` passes the same vectors
- [x] Split into `malagasy-intl-spec`, `malagasy-intl-js` and `malagasy-intl-php` ([ADR 0003](docs/adr/0003-split-repos-per-language.md))
- [x] `malagasy-intl-php` on Packagist
- [x] Symfony bundle as a separate package
- [x] `ariary` and `date-time` modules in both languages
- [x] Fixed-line numbers in `phone-number`
- [x] Words back to numbers, ordinals, dates back to calendar fields
- [ ] Release 1.0.0 of spec and packages

## Later

- [ ] Python port (`malagasy-intl-python`), led by a contributor
- [ ] Docs site with versioned API reference
- [ ] `mg-geo` and `mg-pay` in their own repositories
