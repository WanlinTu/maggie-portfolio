import type { Metadata } from 'next';
import { CaseShell, Code, Figure, Section, caseStyles as s } from '@/components/case/CaseStudy';

export const metadata: Metadata = {
  title: 'NoHeat Nashville',
  description: 'A yoga class finder where a model may propose a claim, but only a cited, dated source can publish it.',
};

const steps: [number: string, name: string, text: string, key?: boolean][] = [
  ['01', 'Source policy', 'Which uses each source allows: capture, AI processing, public facts'],
  ['02', 'Snapshot', 'Page text stored with a SHA-256 hash and a timestamp'],
  ['03', 'Model proposal', 'Claims cite character offsets into a snapshot'],
  ['04', 'Gates', 'Scope, validity window, independent critic, budget, emergency stop', true],
  ['05', 'Decision', 'Ready, quarantined or blocked. Shadow mode: zero public writes'],
];

const contract = `// A model cannot output permissions, reviewer authority,
// approval flags or mutations.
export const reviewerOutputSchema = z.object({
  task: z.enum(['extract', 'critic']),
  findings: z.array(z.object({
    externalId: text,
    kind: z.enum(['schedule', 'heating', 'identity', 'conflict']),
    citations: z.array(citationSchema).min(1),
    verdict: z.enum(['supported', 'ambiguous', 'contradicted']),
  }).strict()).max(1000),
}).strict();`;

export default function NoHeat() {
  return (
    <CaseShell
      title="NoHeat Nashville"
      lede="A class finder for yoga that is verifiably not heated. A model may suggest that a class is unheated, but only a cited, dated source can make the site say so."
      facts={[['Role', 'Solo'], ['Status', 'Built; not deployed'], ['Built', 'Oct 2026'], ['Stack', 'Next.js, TypeScript, Supabase, Zod']]}
      previous={{ href: '/projects/applymango', label: 'ApplyMango' }}
      next={{ href: '/projects/deal-lens', label: 'Next: deal-lens' }}
    >
      <Figure caption="Fictional demo data. The fields are the real citation contract: snapshot hash, character offsets, authority, scope.">
        <div className={s.pair}>
          <div className={s.pane}>
            <span className={s.tag}>WHAT A VISITOR SEES</span>
            <strong>Slow Flow</strong>
            <span className={s.note}>Tue 6:00 PM · 60 min · Demo Studio, East Nashville</span>
            <span className={`${s.pill} ${s.pillGood}`} style={{ alignSelf: 'flex-start' }}>Not heated · source cited</span>
          </div>
          <div className={s.paneDark}>
            <span className={s.tag}>WHAT BACKS IT</span>
            <span>…all classes in the Garden Room are <span className={s.markQuote}>taught at room temperature with no added heat</span>, year round…</span>
            <span className={s.tag}>snapshot 3f9a…c21e · chars 1204–1258 · authority: owner_final · scope: location</span>
          </div>
        </div>
      </Figure>

      <Section title="Why it’s harder than it looks">
        <p>Studios rarely say on a schedule whether a room is heated, and the answer changes by room, by class and by season. A wrong “not heated” label is worse than no label, so the system has to know exactly where every claim came from and how far it applies.</p>
      </Section>

      <Section title="How a class earns the label">
        <ol className={s.steps}>
          {steps.map(([number, name, text, key]) => (
            <li key={number} className={`${s.step} ${key ? s.stepKey : ''}`}>
              <span className={s.tag}>{number}</span>
              <span className={s.stepName}>{name}</span>
              <span className={s.stepText}>{text}</span>
            </li>
          ))}
        </ol>
        <ul>
          <li>A model proposal never counts as evidence for “unheated”. Only an owner statement or a reviewed source does.</li>
          <li>Any applicable “heated”, “warm” or “conflict” claim overrides a broader “unheated” policy.</li>
          <li>A model-proposed heat claim needs a second, independent critic before the class can pass.</li>
        </ul>
      </Section>

      <Section title="Code: what a model is not allowed to say">
        <Code file="lib/autonomy/contracts.ts · excerpt">{contract}</Code>
      </Section>

      <Section title="Data safety">
        <ul>
          <li>Row-level security on every table; anonymous writes are forbidden.</li>
          <li>The public site reads restricted views, never base tables.</li>
          <li>Missing configuration fails visibly instead of silently showing demo data.</li>
        </ul>
      </Section>

      <Section title="Status">
        <p>The app and the verification layer are built and tested. Model calls are switched off and publishing is disabled by schema. Next: verify a first set of Davidson County studios by hand.</p>
      </Section>
    </CaseShell>
  );
}
