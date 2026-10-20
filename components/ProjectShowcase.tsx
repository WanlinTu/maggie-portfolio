'use client';
import { sitePath } from '@/lib/site-path';

import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import styles from './ProjectShowcase.module.css';
import MentalHealthResults from './MentalHealthResults';

type ProjectKey = 'financial' | 'mental' | 'operations';
type Evaluation = 'annotation' | 'quintile';

const projects = {
  financial: {
    label: 'Financial NLP',
    title: 'From financial language to testable signals.',
    description: 'A team research pipeline connecting SEC filings, factor extraction, model adaptation, and evaluation. Explore how two different tasks tell different stories.',
    link: '/projects/financial-nlp/',
    index: '01',
  },
  mental: {
    label: 'Mental-health NLP',
    title: 'Understanding community through language.',
    description: 'Comparing language in r/CPTSD, r/PTSD, and r/Anxiety with computational linguistics. Explore draft-reported post counts for the 918,861-post cPTSD–Anxiety corpus.',
    link: '/projects/mental-health/',
    index: '02',
  },
  operations: {
    label: 'Operational data',
    title: 'Connecting everyday data to a clearer picture.',
    description: 'An operational data workflow connecting safety, HR, and training sources to a shared reporting path with Azure Functions, PostgreSQL, and Power BI.',
    link: '/projects/operations/',
    index: '03',
  },
};

const evaluations = {
  annotation: [
    { model: 'Base', value: 0.6036137463, color: '#9CAAE9' },
    { model: 'SFT', value: 0.7307078997, color: '#2849DF' },
  ],
  quintile: [
    { model: 'Base', value: 0.1600168326, color: '#9CAAE9' },
    { model: 'SFT', value: 0.1734824257, color: '#2849DF' },
    { model: 'SFT + GRPO', value: 0.1728149, color: '#C63D79' },
  ],
};

const workflows = {
  mental: [
    { label: 'Community posts', detail: 'Posts are the source material for the language-analysis workflow. The 918K+ figure describes résumé-reported corpus scope.' },
    { label: 'Language preparation', detail: 'Language preparation creates the text inputs used in the subsequent analysis. This diagram describes methodology rather than measured effects.' },
    { label: 'DLATK / LDA', detail: 'DLATK and latent Dirichlet allocation (LDA) support the exploration of language patterns and topics.' },
    { label: 'Community language analysis', detail: 'The workflow brings language patterns into community-level analysis. No clinical or causal outcomes are asserted here.' },
  ],
  operations: [
    { label: 'Safety · HR · training', detail: 'Safety, HR, and training sources provide the operational inputs. This diagram shows the workflow without exposing private records.' },
    { label: 'Azure Functions', detail: 'Azure Functions connects the source data to the reporting workflow.' },
    { label: 'PostgreSQL', detail: 'PostgreSQL provides the database layer between data processing and reporting.' },
    { label: 'Power BI', detail: 'Power BI is the reporting endpoint. This diagram makes no claims about performance improvements or measured business outcomes.' },
  ],
};

function EvaluationGraph() {
  const [evaluation, setEvaluation] = useState<Evaluation>('annotation');
  const data = evaluations[evaluation];
  return (
    <div>
      <div className={styles.graphHeading}>
        <h4>What are we evaluating?</h4>
        <span>Saved model evaluations</span>
      </div>
      <div className={styles.evaluationSelector} role="group" aria-label="Evaluation task">
        <button type="button" aria-pressed={evaluation === 'annotation'} onClick={() => setEvaluation('annotation')}>Annotation validation</button>
        <button type="button" aria-pressed={evaluation === 'quintile'} onClick={() => setEvaluation('quintile')}>Return-quintile prediction</button>
      </div>
      <p className={styles.sample}>{evaluation === 'annotation' ? '1,000 annotated factors' : '18,466 factors · 605 filings'} <span>Macro F1 · 0–1 scale</span></p>
      <div className={styles.chart} aria-label={`${evaluation === 'annotation' ? 'Annotation validation' : 'Return-quintile prediction'} Macro F1 comparison. Exact scores are available in the data table below.`} role="img">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <BarChart data={data} margin={{ top: 26, right: 12, bottom: 0, left: -20 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="#DCD9D4" />
            <XAxis dataKey="model" axisLine={false} tickLine={false} tick={{ fill: '#625F70', fontSize: 12 }} />
            <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} axisLine={false} tickLine={false} tick={{ fill: '#625F70', fontSize: 11 }} />
            <Bar dataKey="value" maxBarSize={76} isAnimationActive={false}>
              {data.map(row => <Cell key={row.model} fill={row.color} />)}
              <LabelList dataKey="value" position="top" formatter={(value) => Number(value).toFixed(3)} fill="#171626" fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className={styles.caution}>{evaluation === 'annotation'
        ? 'The factor-level split may allow related factors from a filing across sets: interpret this annotation result with leakage caution.'
        : 'Scores measure return-quintile classification, not investment returns or backtest performance.'} Saved evaluations have not been independently reproduced.</p>
      <details className={styles.dataDetails}>
        <summary>View exact scores</summary>
        <table><caption>{evaluation === 'annotation' ? 'Annotation validation' : 'Return-quintile prediction'} · Macro F1</caption><thead><tr><th scope="col">Model</th><th scope="col">Score</th></tr></thead><tbody>{data.map(row => <tr key={row.model}><th scope="row">{row.model}</th><td>{row.value}</td></tr>)}</tbody></table>
      </details>
    </div>
  );
}

function WorkflowGraph({ project }: { project: 'mental' | 'operations' }) {
  const [selected, setSelected] = useState(0);
  const nodes = workflows[project];
  return (
    <div>
      <div className={styles.graphHeading}>
        <h4>{project === 'mental' ? 'How the language analysis connects' : 'How the data moves'}</h4>
        <span>{project === 'mental' ? 'Methodology diagram · not measured effects' : 'Workflow diagram · not performance metrics'}</span>
      </div>
      <p className={styles.diagramInstruction}>Select a step to explore the workflow.</p>
      <ol className={styles.workflow} aria-label={project === 'mental' ? 'Language-analysis methodology, in order' : 'Operational data workflow, in order'}>
        {nodes.map((node, index) => (
          <li key={node.label}>
            <button type="button" aria-pressed={selected === index} aria-controls={`workflow-description-${project}`} onClick={() => setSelected(index)}>
              <span className={styles.nodeNumber} aria-hidden="true">0{index + 1}</span>
              <span>{node.label}</span>
              {index < nodes.length - 1 && <span className={styles.edge} aria-hidden="true">↓</span>}
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.nodeDescription} id={`workflow-description-${project}`} aria-live="polite" aria-atomic="true">
        <strong>{nodes[selected].label}</strong>
        <p>{nodes[selected].detail}</p>
      </div>
    </div>
  );
}

export default function ProjectShowcase() {
  const [active, setActive] = useState<ProjectKey>('financial');
  const project = projects[active];
  return (
    <div className={styles.showcase}>
      <div className={styles.projectSelector} role="group" aria-label="Choose a project">
        {(Object.keys(projects) as ProjectKey[]).map(key => <button key={key} type="button" aria-pressed={active === key} aria-controls="project-showcase-content" onClick={() => setActive(key)}><span aria-hidden="true">{projects[key].index}</span>{projects[key].label}<span aria-hidden="true">↗</span></button>)}
      </div>
      <div id="project-showcase-content" className={styles.projectLayout}>
        <div className={styles.projectCopy}>
          <span className={styles.projectLabel}>{project.label}</span>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
          <a href={sitePath(project.link)} className={styles.caseLink}>Explore the case study <span aria-hidden="true">↗</span></a>
        </div>
        <div className={styles.visual}>
          {active === 'financial' ? <EvaluationGraph /> : active === 'mental' ? <MentalHealthResults compact /> : <WorkflowGraph key={active} project={active} />}
        </div>
      </div>
    </div>
  );
}
