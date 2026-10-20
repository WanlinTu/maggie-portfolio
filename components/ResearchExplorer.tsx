'use client';

import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const stages = [
  {
    title: 'Filings & section parsing', phase: '01 / Data preparation',
    description: 'Start with SEC 10-K and 10-Q filings, isolate risk-factor sections, and preserve filing context so model outputs can be traced back to their source.',
    input: 'SEC filings · 2015–2025', output: 'Risk-factor text linked to its filing',
    decision: 'Keep company, filing date, and document context attached throughout the pipeline.',
  },
  {
    title: 'Thematic extraction', phase: '02 / Inference workflow',
    description: 'Use DeepSeek-R1-Distill-Qwen-14B to extract structured risk factors. vLLM supports inference, while three-sample self-consistency helps assess agreement across generated outputs.',
    input: 'Parsed risk-factor sections', output: 'Structured thematic factors',
    decision: 'Separate the scope of extracted text from the labeled samples used to validate it.',
  },
  {
    title: 'QLoRA sentiment tuning', phase: '03 / Supervised training',
    description: 'Adapt the base model to factor-level sentiment annotations with parameter-efficient QLoRA tuning. The supervised fine-tuned model (SFT) is evaluated against annotation labels.',
    input: 'Annotated factor examples', output: 'Sentiment-adapted model',
    decision: 'Annotation agreement measures label prediction; it does not establish investment performance.',
  },
  {
    title: 'GRPO return alignment', phase: '04 / Reinforcement training',
    description: 'Extend the supervised model with Group Relative Policy Optimization (GRPO), aligning the workflow to a return-quintile target. Evaluate this target separately from annotation validation.',
    input: 'Supervised model + return-alignment objective', output: 'SFT + GRPO model variant',
    decision: 'Compare base, SFT, and SFT + GRPO on the same target and evaluation panel.',
  },
  {
    title: 'Filing aggregation', phase: '05 / Inference & aggregation',
    description: 'Bring factor-level outputs back to filing context. Aggregation connects detailed language predictions to the document level needed for downstream financial research.',
    input: 'Factor-level predictions', output: 'Filing-level research signals',
    decision: 'Maintain point-in-time alignment between filing availability and downstream outcomes.',
  },
  {
    title: 'Evaluation', phase: '06 / Research validation',
    description: 'Inspect saved model evaluations across two distinct tasks: sentiment-annotation validation and return-quintile prediction. Each has its own labels, sample, and interpretation.',
    input: 'Model outputs + task-specific labels', output: 'Macro F1 and documented limitations',
    decision: 'Report comparable panels and limitations before drawing conclusions from model differences.',
  },
];

const benchmarks = {
  annotation: {
    label: 'Annotation validation', title: 'How well does the model match sentiment annotations?',
    scope: 'Saved Task 2 validation · 1,000 samples · sentiment-annotation target',
    data: [ { name: 'Base', f1: 0.6036137463 }, { name: 'SFT', f1: 0.7307078997 } ],
    summary: 'Saved validation Macro F1 rises from 0.6036 for the base model to 0.7307 after supervised tuning.',
    caveat: 'A factor-level split can place factors from the same filing in different partitions, potentially inflating performance through shared filing context.',
  },
  returns: {
    label: 'Return-quintile prediction', title: 'Does further alignment improve return-quintile prediction?',
    scope: 'Saved Task 3 test · 18,466 factors / 605 filings · 2023–2025 · return-quintile target',
    data: [ { name: 'Base', f1: 0.1600168326 }, { name: 'SFT', f1: 0.1734824257 }, { name: 'SFT + GRPO', f1: 0.1728149 } ],
    summary: 'Saved test Macro F1 is 0.1600 for base, 0.1735 for SFT, and 0.1728 for SFT + GRPO. The GRPO variant does not exceed SFT in this evaluation.',
    caveat: 'These scores describe return-quintile classification, not portfolio returns. Small score differences alone do not establish statistical significance.',
  },
};
const colors = ['#AFA0EC', '#2849DF', '#FA5B9B'];

export function ArchitectureExplorer() {
  const [selected, setSelected] = useState(0);
  const stage = stages[selected];
  return <div className="architecture-layout">
    <div className="stage-list" role="group" aria-label="Explore the six research stages">
      {stages.map((item, index) => <button key={item.title} type="button" className="stage-button" aria-pressed={selected === index} aria-controls="architecture-detail" onClick={() => setSelected(index)}>
        <span className="stage-icon" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{item.title}
      </button>)}
    </div>
    <div id="architecture-detail" className="stage-detail" role="region" aria-label="Selected architecture stage" aria-live="polite" aria-atomic="true">
      <span className="detail-label">{stage.phase}</span>
      <h3>{stage.title}</h3><p>{stage.description}</p>
      <dl style={{ display: 'grid', gap: 18, margin: '28px 0', paddingTop: 22, borderTop: '1px solid var(--line)' }}>
        <div><dt className="detail-label">Input</dt><dd style={{ margin: '5px 0 0' }}>{stage.input}</dd></div>
        <div><dt className="detail-label">Output</dt><dd style={{ margin: '5px 0 0' }}>{stage.output}</dd></div>
      </dl>
      <p style={{ fontSize: '.9rem', color: 'var(--cobalt)' }}>{stage.decision}</p>
    </div>
  </div>;
}

export function EvaluationExplorer() {
  const [target, setTarget] = useState<keyof typeof benchmarks>('annotation');
  const benchmark = benchmarks[target];
  return <div className="eval-panel">
    <div className="eval-tabs" role="group" aria-label="Choose an evaluation target">
      {(Object.keys(benchmarks) as Array<keyof typeof benchmarks>).map(key => <button key={key} type="button" className="eval-tab" aria-pressed={target === key} aria-controls="evaluation-content" onClick={() => setTarget(key)} style={target === key ? { background: 'var(--cobalt)', color: 'white', borderColor: 'var(--cobalt)' } : undefined}>{benchmarks[key].label}</button>)}
    </div>
    <div id="evaluation-content" aria-live="polite" aria-atomic="true">
      <h3 style={{ fontSize: 'clamp(1.25rem, 3vw, 1.7rem)', letterSpacing: '-.035em', lineHeight: 1.25, margin: '0 0 10px' }}>{benchmark.title}</h3>
      <p className="chart-note" style={{ margin: '0 0 20px' }}>{benchmark.scope}</p>
      <p style={{ maxWidth: 800, margin: '0 0 24px' }}>{benchmark.summary}</p>
    </div>
    <div className="chart-wrap" role="img" aria-label={`Macro F1 chart on a fixed zero-to-one scale. ${benchmark.summary} Exact values follow in a table.`}>
      <div style={{ width: '100%', height: 300, minWidth: 280 }} aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={benchmark.data} margin={{ top: 28, right: 22, left: 0, bottom: 16 }} accessibilityLayer={false}>
            <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#DBD8EB" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#625F70', fontSize: 12 }} interval={0} />
            <YAxis domain={[0, 1]} ticks={[0, .25, .5, .75, 1]} tickLine={false} axisLine={false} tick={{ fill: '#625F70', fontSize: 11 }} width={44} />
            <Tooltip cursor={{ fill: '#E9E2FF' }} formatter={(value) => [Number(value).toFixed(4), 'Macro F1']} contentStyle={{ borderRadius: 12, border: '1px solid #DBD8EB' }} />
            <Bar dataKey="f1" name="Macro F1" radius={[8, 8, 0, 0]} maxBarSize={110} isAnimationActive={false}>
              {benchmark.data.map((item, index) => <Cell key={item.name} fill={colors[index]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
    <p className="chart-note">Macro F1 · 0–1 scale; higher indicates better classification. Each view is a separate benchmark; scores should not be compared across views.</p>
    <div style={{ overflowX: 'auto', marginTop: 22 }}>
      <table className="data-table">
        <caption style={{ textAlign: 'left', color: 'var(--muted)', fontSize: '.84rem', padding: '0 14px 7px' }}>{benchmark.label}: saved Macro F1</caption>
        <thead><tr><th scope="col">Model</th><th scope="col">Macro F1</th></tr></thead>
        <tbody>{benchmark.data.map(row => <tr key={row.name}><th scope="row" style={{ textTransform: 'none', letterSpacing: 0, fontSize: '.88rem', color: 'var(--ink)' }}>{row.name}</th><td>{row.f1.toFixed(10)}</td></tr>)}</tbody>
      </table>
    </div>
    <p className="chart-note">{benchmark.caveat}</p>
    <p className="chart-note"><strong>Saved evaluation, not independently reproduced.</strong> Source: Research artifacts, Spring 2026.</p>
  </div>;
}
