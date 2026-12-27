'use client';

import { useId, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import styles from './MentalHealthResults.module.css';
import shared from './case/case.module.css';

const corpus = [
  { year: '2020', CPTSD: 39129, Anxiety: 88934 },
  { year: '2021', CPTSD: 53381, Anxiety: 94959 },
  { year: '2022', CPTSD: 60914, Anxiety: 93994 },
  { year: '2023', CPTSD: 66310, Anxiety: 82675 },
  { year: '2024', CPTSD: 72573, Anxiety: 102956 },
  { year: '2025', CPTSD: 73790, Anxiety: 89246 },
];
const topics = [
  { label: 'Trauma narrative', theme: 'Trauma & abuse narrative', words: 'trauma, abuse, flashbacks, cptsd, emotional, abusive', r: 0.281 },
  { label: 'Childhood abuse', theme: 'Family & childhood abuse', words: 'parents, child, family, mother, mum, father, childhood', r: 0.257 },
  { label: 'Relationships', theme: 'Trauma & relationships', words: 'trauma, relationship, partner, cptsd, therapy, emotional', r: 0.254 },
  { label: 'Shame & emotions', theme: 'Shame & self/emotions', words: 'myself, self, feeling, others, shame, emotions', r: 0.230 },
  { label: 'Family dynamics', theme: 'Family dynamics', words: 'she, her, mom, mother, dad, sister, family, never', r: 0.229 },
  { label: 'Physical symptoms', theme: 'Panic & physical symptoms', words: 'panic, chest, heart, attack, attacks, anxious, breathing', r: -0.280 },
  { label: 'Medical help', theme: 'Medical help-seeking', words: 'doctor, medication, anxiety, prescribed, weeks, meds', r: -0.249 },
  { label: 'Medication', theme: 'Medication & treatment', words: 'medication, prescribed, mg, dose, taking, started', r: -0.232 },
];
const signed = (value: number) => `${value > 0 ? '+' : ''}${value.toFixed(3)}`;
const number = (value: number) => value.toLocaleString('en-US');

export default function MentalHealthResults({ compact = false }: { compact?: boolean }) {
  const [view, setView] = useState<'corpus' | 'topics'>('corpus');
  const id = useId();
  return <div className={`${styles.results} ${compact ? styles.compact : ''}`}>
    <div className={shared.stages} role="group" aria-label="Mental-health research chart">
      <button className={shared.stage} type="button" aria-pressed={view === 'corpus'} aria-controls={id} onClick={() => setView('corpus')}>Post counts</button>
      <button className={shared.stage} type="button" aria-pressed={view === 'topics'} aria-controls={id} onClick={() => setView('topics')}>Topic associations</button>
    </div>
    <div id={id}>
      <div className={styles.graphHeading} aria-live="polite">
        <h3>{view === 'corpus' ? 'Annual submissions by community' : 'Eight selected topics'}</h3>
        <p>{view === 'corpus' ? 'Reddit posts from 2020 to 2025' : 'Correlation with community membership (Pearson r)'}</p>
      </div>
      <div className={styles.legend} aria-label="Chart legend">
        <span><i className={styles.cptsd} />r/CPTSD{view === 'topics' ? ' · positive r' : ''}</span>
        <span><i className={styles.anxiety} />r/Anxiety{view === 'topics' ? ' · negative r' : ''}</span>
      </div>
      <div className={view === 'topics' ? styles.topicChart : styles.chart} role="img" aria-label={view === 'corpus' ? 'Annual post counts for r/CPTSD and r/Anxiety. Exact counts are in the table below.' : 'Eight selected topic associations, with positive values toward r/CPTSD and negative values toward r/Anxiety. Exact values are in the table below.'}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {view === 'corpus' ? <LineChart data={corpus} margin={{ top: 16, right: 15, bottom: 8, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="var(--line)" />
            <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: 'var(--quiet)', fontSize: 11 }} interval={0} />
            <YAxis domain={[0, 120000]} ticks={[0, 30000, 60000, 90000, 120000]} width={36} tickFormatter={value => value === 0 ? '0' : `${value / 1000}K`} axisLine={false} tickLine={false} tick={{ fill: 'var(--quiet)', fontSize: 11 }} />
            <Tooltip formatter={(value) => number(Number(value))} contentStyle={{ borderRadius: 6, borderColor: 'var(--rule)', fontSize: 12 }} />
            <Line dataKey="CPTSD" name="r/CPTSD" stroke="var(--ink)" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
            <Line dataKey="Anxiety" name="r/Anxiety" stroke="var(--accent)" strokeWidth={2.5} dot={{ r: 3 }} isAnimationActive={false} />
          </LineChart> : <BarChart data={topics} layout="vertical" margin={{ top: 8, right: 16, bottom: 8, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid horizontal={false} stroke="var(--line)" />
            <XAxis type="number" domain={[-0.3, 0.3]} ticks={[-0.3, 0, 0.3]} tickFormatter={value => value > 0 ? `+${value}` : String(value)} axisLine={false} tickLine={false} tick={{ fill: 'var(--quiet)', fontSize: 11 }} />
            <YAxis type="category" dataKey="label" width={106} axisLine={false} tickLine={false} tick={{ fill: 'var(--quiet)', fontSize: 10 }} />
            <ReferenceLine x={0} stroke="var(--quiet)" />
            <Tooltip formatter={(value) => [signed(Number(value)), 'Pearson r']} contentStyle={{ borderRadius: 6, borderColor: 'var(--rule)', fontSize: 12 }} />
            <Bar dataKey="r" maxBarSize={22} isAnimationActive={false}>{topics.map(row => <Cell key={row.theme} fill={row.r > 0 ? 'var(--ink)' : 'var(--accent)'} />)}</Bar>
          </BarChart>}
        </ResponsiveContainer>
      </div>
      <p className={styles.note}>{view === 'corpus'
        ? 'The comparison includes 366,097 posts from r/CPTSD and 552,764 from r/Anxiety. May 2020 is missing.'
        : 'Positive values indicate topics more common in r/CPTSD. Negative values point to r/Anxiety. The authors named each topic based on its most frequent words.'}</p>
      <details className={styles.dataDetails}>
        <summary>View exact {view === 'corpus' ? 'post counts' : 'topic associations'}</summary>
        <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={view === 'corpus' ? 'Annual post counts table, scroll horizontally if needed' : 'Topic associations table, scroll horizontally if needed'}>
          {view === 'corpus' ? <table>
            <caption>Annual submissions · Working draft, Table 1</caption>
            <thead><tr><th scope="col">Year</th><th scope="col">r/CPTSD</th><th scope="col">r/Anxiety</th></tr></thead>
            <tbody>{corpus.map(row => <tr key={row.year}><th scope="row">{row.year}</th><td>{number(row.CPTSD)}</td><td>{number(row.Anxiety)}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row">Total</th><td>366,097</td><td>552,764</td></tr></tfoot>
          </table> : <table>
            <caption>Selected LDA topics · Working draft, Table 2</caption>
            <thead><tr><th scope="col">Theme</th><th scope="col">Top words</th><th scope="col">r</th></tr></thead>
            <tbody>{topics.map(row => <tr key={row.theme}><th scope="row">{row.theme}</th><td>{row.words}</td><td>{signed(row.r)}</td></tr>)}</tbody>
          </table>}
        </div>
      </details>
      <p className={styles.provenance}>April 2026 working draft · These associations describe communities and cannot establish an individual diagnosis.</p>
    </div>
  </div>;
}
