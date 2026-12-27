import type { Metadata } from 'next';
import { CaseShell, DataTable, Figure, Section, caseStyles as s } from '@/components/case/CaseStudy';

export const metadata: Metadata = {
  title: 'Filing sentiment for AllianceBernstein',
  description: 'How our Vanderbilt team tested whether sentiment in SEC filings could predict stock returns for AllianceBernstein.',
};

const steps: [number: string, name: string, text: string, key?: boolean][] = [
  ['01', 'Extract', '67,741 risk factors from 2,441 10-K and 10-Q filings: 80 industrial tickers, 2015 to mid-2025'],
  ['02', 'Annotate', '5,217 examples relabeled by Claude Opus; it disagreed with the base model on 45.6%'],
  ['03', 'Fine-tune', 'QLoRA on DeepSeek-R1-Distill-Qwen-14B, served with vLLM'],
  ['04', 'Reinforce', 'GRPO, groups of 8. Reward: valid JSON × ordinal match to the 21-day return quintile'],
  ['05', 'Test', '18,466 held-out factors from 2023–2025, on a panel locked before any test inference', true],
];

export default function FinancialNlp() {
  return (
    <CaseShell
      title="Filing sentiment for AllianceBernstein"
      lede="Could the tone of a company’s risk disclosures help predict its stock returns? Our Vanderbilt team tested that question with AllianceBernstein using 2,441 SEC filings."
      facts={[
        ['My part', 'Extraction, annotation, fine-tuning, reinforcement learning'],
        ['When', 'Spring 2026'],
        ['Stack', 'DeepSeek-R1 14B, QLoRA, GRPO, vLLM'],
      ]}
      previous={{ href: '/projects/mental-health', label: 'Language and mental health' }}
      next={{ href: '/#experience', label: 'Experience' }}
    >
      <Figure caption="Macro-F1, higher is better. Left: agreement with Claude Opus labels on 1,045 validation rows. Right: against realized return quintiles on 18,466 held-out factors, where uniform guessing scores about 0.20.">
        <div className={s.stats}>
          <div className={s.stat}><div className={s.statValue}>0.604 → 0.731</div><div className={s.statLabel}>base → fine-tuned, matching the labels</div></div>
          <div className={s.stat}><div className={s.statValue}>0.160 → 0.174</div><div className={s.statLabel}>base → fine-tuned, predicting returns</div></div>
          <div className={s.stat}><div className={s.statValue}>0.173</div><div className={s.statLabel}>after reinforcement learning: no gain</div></div>
        </div>
      </Figure>

      <Section title="The question">
        <p>Risk disclosures say, in detail, what could hurt a business. AllianceBernstein wanted to know whether a language model could read them at scale, score the sentiment of each risk factor, and whether that score says anything about what the stock does next.</p>
        <p>Fine-tuning improved agreement with the reference labels. On filings held out for testing, the model’s return predictions stayed near chance.</p>
      </Section>

      <Section title="Pipeline">
        <ol className={s.steps}>
          {steps.map(([number, name, text, key]) => (
            <li key={number} className={`${s.step} ${key ? s.stepKey : ''}`}>
              <span className={s.tag}>{number}</span>
              <span className={s.stepName}>{name}</span>
              <span className={s.stepText}>{text}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="How well did the model predict returns?" id="evaluation">
        <p>We grouped 21-day stock returns into five equal ranks. The fine-tuned model predicted the correct rank 20.3% of the time. Random guessing would average 20%.</p>
        <DataTable
          numeric
          head={['Model', 'Accuracy', 'Macro-F1', 'QWK']}
          rows={[
            ['Base', '0.207', '0.160', '0.017'],
            ['Fine-tuned', '0.203', '0.174', '0.027'],
            ['Fine-tuned + GRPO', '0.202', '0.173', '0.024'],
            ['Uniform guess', '0.200', '≈0.20', '0'],
          ]}
        />
        <p className={s.note}>QWK: quadratic weighted kappa, agreement on an ordered scale, where 0 is chance. 18,466 held-out factors, 2023–2025.</p>
      </Section>

      <Section title="What I learned from the evaluation">
        <ul>
          <li><strong>Lock the test before running it.</strong> The test panel, metrics and hypotheses were written to a timestamped file before any test inference.</li>
          <li><strong>A learned verifier can be worse than none.</strong> An ordinal verifier collapsed to a single prediction (QWK 0.027) and was replaced with a self-consistency vote that has no parameters to train.</li>
          <li><strong>Distrust a headline that looks too good.</strong> An early information ratio of 2.02 traced back to look-ahead leakage. Those backtest numbers are being regenerated and are not reported here.</li>
          <li><strong>A model’s labels are not ground truth.</strong> The training labels came from Claude Opus with no human check, so 0.731 measures agreement with Opus, not accuracy.</li>
        </ul>
      </Section>
    </CaseShell>
  );
}
