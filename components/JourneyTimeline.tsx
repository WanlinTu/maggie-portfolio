'use client';
import { sitePath } from '@/lib/site-path';
import { useState } from 'react';
const milestones = [
  { date: 'JUN — AUG 2023', place: 'Providence', title: 'Data Analyst Intern', organization: 'WaterFire Providence', kind: 'Experience', detail: 'Analyzed fundraising campaigns and donor records to inform outreach and improve data quality.' },
  { date: 'DEC 2023', place: 'Cincinnati', title: 'B.S. Business Analytics', organization: 'University of Cincinnati', kind: 'Education', detail: 'A business analytics foundation that connects data, technology, and decision making.' },
  { date: 'MAR — JUN 2024', place: 'Cincinnati', title: 'Risk Analyst Intern', organization: 'Protiviti', kind: 'Experience', detail: 'Investigated financial-crime risk through transaction analysis, customer evidence, and clear risk narratives.' },
  { date: 'MAY — AUG 2025', place: 'Nashville', title: 'Data Engineer Intern', organization: 'FusionSite Services', kind: 'Experience', detail: 'Automated data workflows and executive reporting across safety, HR, and training systems.' },
  { date: 'MAY 2026', place: '', title: 'M.S. Data Science', organization: 'Vanderbilt University', kind: 'Education', detail: 'Graduate study in data science, building technical depth informed by a business lens.' },
];
export default function JourneyTimeline() {
  const [selected, setSelected] = useState(0);
  const active = milestones[selected];
  return <div className="journey-layout"><div className="journey-track" role="group" aria-label="Select a career or education milestone">
    {milestones.map((item, index) => <button key={`${item.date}-${item.organization}`} className="journey-stop" type="button" aria-pressed={selected === index} aria-controls="journey-detail" onClick={() => setSelected(index)}><span className="journey-dot" aria-hidden="true"/><span className="journey-meta">{item.date}</span><span className="journey-title">{item.title}</span><span className="journey-org">{item.organization}</span></button>)}
  </div><article className="journey-detail" id="journey-detail" aria-live="polite"><p className="detail-label">{active.kind}{active.place ? ` · ${active.place}` : ""}</p><h3>{active.title}</h3><p className="journey-detail-org">{active.organization}</p><p>{active.detail}</p><a className="project-link" href={sitePath('/Maggie-Tu-Resume.pdf')} target="_blank" rel="noreferrer">View my resume <span aria-hidden="true">↗</span></a></article></div>
}
