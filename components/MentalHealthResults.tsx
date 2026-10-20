'use client';

import { useId, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import styles from './MentalHealthResults.module.css';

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
    <div className={styles.selector} role="group" aria-label="Mental-health research chart">
      <button type="button" aria-pressed={view === 'corpus'} aria-controls={id} onClick={() => setView('corpus')}>Corpus over time</button>
      <button type="button" aria-pressed={view === 'topics'} aria-controls={id} onClick={() => setView('topics')}>Topic associations</button>
    </div>
    <div id={id}>
      <div className={styles.graphHeading} aria-live="polite">
        <h3>{view === 'corpus' ? 'Two communities. Six years of language.' : 'Different themes, shared human context.'}</h3>
        <p>{view === 'corpus' ? 'Annual Reddit submissions · 2020–2025' : 'Selected LDA topics · Pearson r · fixed −0.3 to +0.3 scale'}</p>
      </div>
      <div className={styles.legend} aria-label="Chart legend">
        <span><i className={styles.teal} />r/CPTSD{view === 'topics' ? ' · positive r' : ''}</span>
        <span><i className={styles.coral} />r/Anxiety{view === 'topics' ? ' · negative r' : ''}</span>
      </div>
      <div className={view === 'topics' ? styles.topicChart : styles.chart} role="img" aria-label={view === 'corpus' ? 'Annual post counts for r/CPTSD and r/Anxiety. Exact counts are in the table below.' : 'Eight selected topic associations, with positive values toward r/CPTSD and negative values toward r/Anxiety. Exact values are in the table below.'}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          {view === 'corpus' ? <LineChart data={corpus} margin={{ top: 16, right: 16, bottom: 8, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke="#DDDAD5" />
            <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#625F70', fontSize: 11 }} interval={0} />
            <YAxis domain={[0, 120000]} ticks={[0, 30000, 60000, 90000, 120000]} width={42} tickFormatter={value => value === 0 ? '0' : `${value / 1000}K`} axisLine={false} tickLine={false} tick={{ fill: '#625F70', fontSize: 11 }} />
            <Tooltip formatter={(value) => number(Number(value))} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
            <Line dataKey="CPTSD" name="r/CPTSD" stroke="#157B75" strokeWidth={3} dot={{ r: 4 }} isAnimationActive={false} />
            <Line dataKey="Anxiety" name="r/Anxiety" stroke="#B74E63" strokeWidth={3} dot={{ r: 4 }} isAnimationActive={false} />
          </LineChart> : <BarChart data={topics} layout="vertical" margin={{ top: 8, right: 12, bottom: 8, left: 0 }} accessibilityLayer={false}>
            <CartesianGrid horizontal={false} stroke="#DDDAD5" />
            <XAxis type="number" domain={[-0.3, 0.3]} ticks={[-0.3, 0, 0.3]} tickFormatter={value => value > 0 ? `+${value}` : String(value)} axisLine={false} tickLine={false} tick={{ fill: '#625F70', fontSize: 11 }} />
            <YAxis type="category" dataKey="label" width={116} axisLine={false} tickLine={false} tick={{ fill: '#625F70', fontSize: 10 }} />
            <ReferenceLine x={0} stroke="#625F70" />
            <Tooltip formatter={(value) => [signed(Number(value)), 'Pearson r']} contentStyle={{ borderRadius: 10, fontSize: 12 }} />
            <Bar dataKey="r" maxBarSize={22} isAnimationActive={false}>{topics.map(row => <Cell key={row.theme} fill={row.r > 0 ? '#157B75' : '#B74E63'} />)}</Bar>
          </BarChart>}
        </ResponsiveContainer>
      </div>
      <p className={styles.note}>{view === 'corpus'
        ? '918,861 submissions across these two communities: 366,097 from r/CPTSD and 552,764 from r/Anxiety. May 2020 is missing. Estimated r/PTSD counts are excluded.'
        : 'The draft reports N = 84,197 user-years for this comparison; this is distinct from the submission count. Positive r indicates greater prevalence in r/CPTSD, negative r in r/Anxiety. Theme labels are author interpretations.'}</p>
      <details className={styles.dataDetails}>
        <summary>View exact {view === 'corpus' ? 'post counts' : 'topic associations'}</summary>
        <div className={styles.tableScroll} tabIndex={0} role="region" aria-label={view === 'corpus' ? 'Annual post counts table, scroll horizontally if needed' : 'Topic associations table, scroll horizontally if needed'}>
          {view === 'corpus' ? <table>
            <caption>Annual submissions · working draft, Table 1 (exact two-community subset)</caption>
            <thead><tr><th scope="col">Year</th><th scope="col">r/CPTSD</th><th scope="col">r/Anxiety</th></tr></thead>
            <tbody>{corpus.map(row => <tr key={row.year}><th scope="row">{row.year}</th><td>{number(row.CPTSD)}</td><td>{number(row.Anxiety)}</td></tr>)}</tbody>
            <tfoot><tr><th scope="row">Total</th><td>366,097</td><td>552,764</td></tr></tfoot>
          </table> : <table>
            <caption>Selected LDA topics · working draft, Table 2 · Pearson r</caption>
            <thead><tr><th scope="col">Theme</th><th scope="col">Top words</th><th scope="col">r</th></tr></thead>
            <tbody>{topics.map(row => <tr key={row.theme}><th scope="row">{row.theme}</th><td>{row.words}</td><td>{signed(row.r)}</td></tr>)}</tbody>
          </table>}
        </div>
      </details>
      <p className={styles.provenance}>Source: April 2026 working draft · not peer reviewed or independently reproduced. Community language associations do not establish diagnosis or causality.</p>
    </div>
  </div>;
}
