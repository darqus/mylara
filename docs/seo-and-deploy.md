# SEO & Deployment

## SEO

- Meta tags via the `usePageMeta` composable + `src/utils/meta.ts`.
- Canonical URLs and JSON-LD managed by `src/utils/seo-dom.ts` (router applies on navigation, `main.ts` applies organization schema).
- Base URL comes from router base / `import.meta.env.BASE_URL`.

## Deployment

- GitHub Pages from `dist/spa` with `.nojekyll`.
- Use `npm run deploy`.
