# Development Notes

## Formatting

- Oxlint is used for linting and Oxfmt for formatting.
- Code, comments, strings in English. UI text in Russian.

## Testing

- Unit tests run with Vitest. Place specs near code or under `test/`.

## Layout

- The landing shell is `GLayout view="hhh lpr fff" scroll="shell"` with
  `GHeader position="fixed"` and `GFooter position="static"`: the header stays
  pinned, the footer scrolls with the content and the shell owns the single
  scrollbar.
- `view` is purely geometric in Grid UI. Pinning is expressed with the region
  `position` props plus `GLayout` `scroll`/`fill`, not with the Quasar
  uppercase-letter notation.
- Grid UI 0.8.0 bounds `.g-layout--scroll` to the viewport height, so the
  shell owns scrolling and a sticky header stays pinned. No host override is
  needed.
