# Maggie Tu — Independent Portfolio

Separate Next.js + TypeScript portfolio, inspired by the supplied Canva reference. Uses Tailwind CSS, Recharts and Motion. This project does not modify the original AB research or existing GitHub Pages portfolio.

## Development

- Node.js 20.9+; `npm ci`
- `npm run dev`
- `npm run typecheck`
- `npm run build` creates static output in `out/`.

## Deployment

The tracked `.openai/hosting.json` points to the independent Sites project. Initial hosting is owner-private. For Vercel, import this directory as a separate project, use the Next.js framework preset and `npm run build`. There is no database or runtime API dependency. No Vercel deployment or GitHub repository creation is implied by this source package.

Before a public launch, review research disclosure and current copy, set the production metadata URL, and change `robots` in `app/layout.tsx` when indexing is desired. Keep the Sites audience unchanged unless explicitly requested.

## Content and interaction

- Home: professional introduction, supplied headshot, three projects, experience, skills and contact.
- Financial NLP: architecture explorer and model evaluation comparison. No stale backtest returns or investment performance claims.
- Mental-health NLP and operations: supporting case studies with scope/limitations.
- Resume: original supplied July 2026 PDF. Contact uses real mailto and LinkedIn links.
- Source policy and agent routing live in the parent workspace's AGENTS.md and agents/ directory.

Research aggregates are saved evaluation values, not independently reproduced metrics. Annotation validation and return-quintile prediction are separate tasks. Do not add raw data, model files, credentials, private research code or internal prompts to this repository.
