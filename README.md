# Maggie Tu — Independent Portfolio

Separate Next.js + TypeScript portfolio, inspired by the supplied Canva reference. Uses Tailwind CSS, Recharts and Motion. This project does not modify the original AB research or existing GitHub Pages portfolio.

## Development

- Node.js 20.9+; `npm ci`
- `npm run dev`
- `npm run typecheck`
- `npm run build` creates static output in `out/`.

## Deployment

GitHub Pages: https://wanlintu.github.io/maggie-portfolio/

Push to `main` to build and deploy through `.github/workflows/pages.yml`. The workflow sets `NEXT_PUBLIC_BASE_PATH=/maggie-portfolio` and `NEXT_PUBLIC_SITE_URL` for correct assets, navigation, and metadata. The old user homepage remains separate.

For root-domain hosting, omit those variables. The `.openai/hosting.json` identity is retained for the separate private Sites publication; GitHub deployment does not change that audience. There is no runtime API or database.

## Content and interaction

- Home: introduction, selected work, toolkit, experience and contact on a paper-white ground, with the Chengdu scroll at the foot of the page.
- Chengdu scroll (`components/chengdu/`): a transparent cut-out strip that drifts slowly and can be dragged, swiped or moved with the arrow keys. "Explore the painting" opens the full painting in a deep-zoom viewer (OpenSeadragon, loaded on demand) backed by the detail-enhanced paper tiles in `public/chengdu/tiles/` (Deep Zoom layout, 9792 x 1668 px, 1024 px WebP tiles). Zoom stops at 4x the original artwork. Motion is off under `prefers-reduced-motion`.
- The two hero clouds are cut from the same painting. Headings use Newsreader (OFL), self-hosted from `app/fonts/`.
- Financial NLP: architecture explorer and model evaluation comparison. No stale backtest returns or investment performance claims.
- Mental-health NLP and operations: supporting case studies with scope/limitations.
- Resume: original supplied July 2026 PDF. Contact uses real mailto and LinkedIn links.
- Source policy and agent routing live in the parent workspace's AGENTS.md and agents/ directory.

Research aggregates are saved evaluation values, not independently reproduced metrics. Annotation validation and return-quintile prediction are separate tasks. Do not add raw data, model files, credentials, private research code or internal prompts to this repository.
