import type { Metadata } from 'next';
import { CaseShell, Code, DataTable, Figure, Section, caseStyles as s } from '@/components/case/CaseStudy';
import PipelineExplorer, { type Stage } from '@/components/case/PipelineExplorer';
import { sitePath } from '@/lib/site-path';

export const metadata: Metadata = {
  title: 'ApplyMango',
  description: 'A Chrome extension that links each resume bullet to your work history and checks for unsupported claims.',
};

const stages: Stage[] = [
  { id: 'retrieve', label: 'retrieve', does: 'Scores your saved facts against the job description and spreads picks across employers and projects. Local, no model call.', fails: 'A relevant fact worded differently from the job is missed.', file: 'resume_agent.py · retrieval' },
  { id: 'draft', label: 'draft · LLM 1', does: 'One structured call returns Pydantic-validated bullets. Each must cite exactly one fact ID.', fails: 'Overstates scope, or adds a tool the fact never mentions.', file: 'resume_agent.py · draft' },
  { id: 'audit', label: 'audit · LLM 2', does: 'A second call sees each bullet with only its cited fact and judges entailment, not plausibility.', fails: 'Can share the drafter’s blind spots or be too lenient.', file: 'resume_agent.py · audit' },
  { id: 'rules', label: 'rule check', does: 'Rejects numbers or dates absent from the source, editorial notes, and inflated scope on team work.', fails: 'Checks form, not meaning. That is why the audit exists.', file: 'resume_agent.py · deterministic_check' },
  { id: 'approve', label: 'fallback · you approve', does: 'A failed bullet reverts to the source wording with its reason logged. You edit and approve; nothing submits.', fails: 'A reverted bullet reads flatter than a tailored one.', file: 'chrome_extension/sidepanel.js' },
];

const ruleCheck = String.raw`def numbers(s):
    s = re.sub(r'\bmore than (\d[\d,]*(?:\.\d+)?(?:[KM])?)(?![\w.+%])',
               r'\1+', s, flags=re.I)
    return set(re.findall(r'\d(?:[\d,]*\d)?(?:\.\d+)?(?:K|M)?\+?%?', s, re.I))

if not numbers(bullet.text) <= numbers(fact['statement']):
    return 'Metric or date not in the cited source'`;

export default function ApplyMango() {
  return (
    <CaseShell
      title="ApplyMango"
      lede="ApplyMango tailors your resume to a job posting and helps you fill out the application in Chrome. Each suggested bullet links back to a fact you saved, so you can check it before you apply."
      facts={[['Interface', 'Chrome extension'], ['Backend', 'Python, Pydantic'], ['Models', 'OpenAI, Anthropic']]}
      links={<><a href="https://applymango.com" target="_blank" rel="noreferrer">applymango.com ↗</a><a href="#demo">Demo ↓</a><a href="#evaluation">Evaluation ↓</a><a href="#code">Code ↓</a></>}
      previous={{ href: '/#work', label: 'Featured project' }}
      next={{ href: '/#research', label: 'Research' }}
    >
      <Section title="ApplyMango in action" id="demo">
        <video
          className={s.demo}
          aria-label="ApplyMango product demo"
          controls
          playsInline
          preload="none"
          width={1600}
          height={900}
          poster={sitePath('/projects/applymango-poster.png')}
        >
          <source src={sitePath('/projects/applymango-demo.mp4')} type="video/mp4" />
          <track kind="captions" srcLang="en" label="English" src={sitePath('/projects/applymango-demo.vtt')} />
          <a href={sitePath('/projects/applymango-demo.mp4')}>Open the demo video</a>
        </video>
        <p className={s.note}>
          This silent 58-second demo uses fictional data and simulated AI responses.{' '}
          <a className={s.transcript} href={sitePath('/projects/applymango-transcript.txt')}>Read the transcript</a>
        </p>
      </Section>

      <Section title="Why I built it">
        <p>A keyword score tells you how well your resume matches a job description. It can’t tell you whether you actually used a tool the employer wants. I wanted applicants to be able to check the evidence behind each suggestion.</p>
        <p>I built a second review step for changes in meaning and separate rules for numbers and dates. If a bullet fails either check, the extension restores the source text and explains why.</p>
      </Section>

      <Section title="What it does">
        <ul>
          <li>Captures the job posting from 13 applicant-tracking systems.</li>
          <li>Tailors resume bullets from your saved facts, each one cited.</li>
          <li>Fills contact fields and answers you approved. Never salary, never passwords, never Submit.</li>
          <li>Exports DOCX and PDF in your own template.</li>
        </ul>
      </Section>

      <Figure caption="Illustrative example with a fictional fact. The rejection message is the real one from the code.">
        <div className={s.pair}>
          <div className={s.pane}>
            <span className={s.tag}>SAVED FACT · F-12</span>
            <span>Built an ETL pipeline that processes <span className={s.markGood}>40K</span> records a day with Azure Functions.</span>
          </div>
          <div className={s.pane}>
            <span className={s.tag}>DRAFT BULLET · LLM 1</span>
            <span>Built an Azure Functions ETL pipeline processing <span className={s.markBad}>50K+</span> records daily.</span>
          </div>
        </div>
        <div className={s.verdict}><span className={`${s.pill} ${s.pillBad}`}>Rejected by rule check</span><span className={s.mono}>Metric or date not in the cited source</span></div>
        <div className={s.verdict}><span className={`${s.pill} ${s.pillGood}`}>Restored for review</span><span>The source wording, with the rejection reason logged for review.</span></div>
      </Figure>

      <Section title="How a draft gets checked">
        <p>Pick a stage to see what it does, how it fails, and where it lives.</p>
        <PipelineExplorer stages={stages} initial="rules" />
      </Section>

      <Section title="Decisions and trade-offs">
        <DataTable
          head={['Decision', 'Instead of', 'Why', 'What it cost']}
          rows={[
            ['Draft + independent audit + rules', 'One “be accurate” prompt', 'A model can’t reliably grade its own claims', 'A second call per resume'],
            ['Keyword retrieval', 'Embeddings + vector store', 'Small personal corpus; every pick is explainable', 'Misses synonyms'],
            ['Local-first bridge', 'Hosted from day one', 'Resumes stay on the user’s machine', 'Harder setup; hosted API built, not deployed'],
            ['Cache key includes source code', 'Key on inputs only', 'A code change can’t serve a stale result', 'More cache misses after edits'],
            ['OpenAI + Anthropic behind one schema', 'One provider', 'Swap models per stage; replay tests offline', 'Only features both share'],
          ]}
        />
      </Section>

      <Section title="Evaluation" id="evaluation">
        <p>I compared five model configurations on the same five job descriptions. The best run cost less than a cent per resume and passed review on four of five drafts. I counted failed runs and kept retrieval, prompts and checks fixed.</p>
        <DataTable
          numeric
          head={['Draft + review setup', 'USD / resume', 'Seconds', 'Quality gate', 'Completed']}
          rows={[
            ['Large + large (baseline)', '0.170', '48.3', '0/5', '5/5'],
            ['Small, low reasoning', '0.007', '43.8', '4/5', '5/5'],
            ['Small draft + large review', '0.069', '35.9', '2/5', '5/5'],
            ['Small, default reasoning', '–', '–', '–', <span key="a" className={s.fail}>1/5</span>],
            ['Small + large, default reasoning', '–', '–', '–', <span key="b" className={s.fail}>1/5</span>],
          ]}
        />
        <p className={s.note}>Quality gate: an anonymized reviewer model scores accuracy, relevance and writing at least 4/5, with no unsupported claim. n = 5, single runs: a sample, not a benchmark.</p>
        <div className={s.stats}>
          <div className={s.stat}><div className={s.statValue}>107/107</div><div className={s.statLabel}>job pages captured, saved-page stress test</div></div>
          <div className={s.stat}><div className={s.statValue}>68/68</div><div className={s.statLabel}>application forms ready to preview</div></div>
          <div className={s.stat}><div className={s.statValue}>423</div><div className={s.statLabel}>Python tests, no paid model calls in CI</div></div>
        </div>
      </Section>

      <Section title="What broke, and what changed">
        <ul>
          <li><strong>Some drafts were cut short.</strong> At default reasoning, 8 of 10 runs exhausted the output budget or returned truncated JSON. Usage is now recovered from raw responses even when parsing fails.</li>
          <li><strong>One release broke the side panel.</strong> I rolled it back with one command. Each release keeps a backup and a record of what changed.</li>
          <li><strong>Live forms still need a manual check.</strong> The automated tests cover job capture and form previews. I check autofill separately on live sites.</li>
        </ul>
      </Section>

      <Section title="How the number check works" id="code">
        <p>Any number in a bullet must appear in the fact it cites. No rounding, no unit conversion, no “about”.</p>
        <Code file="resume_agent.py · deterministic_check">{ruleCheck}</Code>
      </Section>

      <Section title="How it was built">
        <p>I design the system, write the specs and acceptance tests, and review every change. Coding agents implement under written rules: one task per branch, a failing test before a bug fix, no paid model calls in tests, and nothing reaches Stable without my approval.</p>
      </Section>
    </CaseShell>
  );
}
