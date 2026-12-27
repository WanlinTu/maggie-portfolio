import type { Metadata } from 'next';
import { CaseShell, Figure, Section, caseStyles as s } from '@/components/case/CaseStudy';
import MentalHealthResults from '@/components/MentalHealthResults';
import { sitePath } from '@/lib/site-path';

export const metadata: Metadata = {
  title: 'Language and mental health',
  description: 'A Vanderbilt study of how people in two Reddit communities describe trauma and anxiety, with topic comparisons from an April 2026 working draft.',
};

const steps = [
  ['Collect posts', 'Group submissions from the World Well-Being Project’s MySQL database by year and community.'],
  ['Extract phrases', 'Remove common English stopwords and keep the 50,000 most frequent one- to three-word sequences each year.'],
  ['Model topics', 'Fit one LDA model to both communities using MALLET, with 100 topics and 1,000 iterations.'],
  ['Compare groups', 'Test topic associations with community membership, correct for multiple comparisons and estimate annual trends.'],
];

export default function MentalHealth() {
  return (
    <CaseShell
      title="Language and mental health"
      lede="How do people describe trauma and anxiety in their own words? At Vanderbilt, I compared the topics people discussed in two Reddit communities and tracked how those conversations changed over six years."
      facts={[
        ['Research group', 'HLAB, Vanderbilt University'],
        ['Study period', '2020–2025'],
        ['Tools', 'Python, MySQL, DLATK, MALLET'],
      ]}
      links={
        <>
          <a href="#reported-results">Explore results ↓</a>
          <a href={sitePath('/mental-health-working-draft.docx')} download>Working draft (DOCX) ↓</a>
          <a href="https://github.com/WanlinTu/cptsd-anxiety-nlp" target="_blank" rel="noreferrer">Project documentation ↗</a>
        </>
      }
      previous={{ href: '/#research', label: 'Research' }}
      next={{ href: '/projects/financial-nlp', label: 'Financial language modeling' }}
    >
      <Figure caption="April 2026 working draft · Not peer reviewed · Not for citation">
        <div className={s.stats}>
          <div className={s.stat}>
            <div className={s.statValue}>918,861</div>
            <div className={s.statLabel}>posts in r/CPTSD and r/Anxiety</div>
          </div>
          <div className={s.stat}>
            <div className={s.statValue}>84,197</div>
            <div className={s.statLabel}>user-years in the topic comparison</div>
          </div>
          <div className={s.stat}>
            <div className={s.statValue}>100</div>
            <div className={s.statLabel}>topics in the shared LDA model</div>
          </div>
        </div>
      </Figure>

      <Section title="My contribution">
        <p>I built the language processing pipeline, grouped posts by user and year, and applied differential language analysis to identify words and topics associated with each community. I also tracked how people described trauma and sought support over time.</p>
      </Section>

      <Section title="Which topics differed between communities?" id="reported-results">
        <p>Topics about childhood, family relationships and trauma appeared more often in r/CPTSD. Topics about physical symptoms and seeking medical help appeared more often in r/Anxiety.</p>
        <MentalHealthResults />
        <p>After the Benjamini–Hochberg correction for multiple comparisons, the draft reported differences in 98 of 100 topics. Of those, 41 were more common in r/CPTSD and 57 in r/Anxiety.</p>
      </Section>

      <Section title="How I compared the posts">
        <ol className={s.steps}>
          {steps.map(([name, text], index) => (
            <li key={name} className={s.step}>
              <span className={s.tag}>{String(index + 1).padStart(2, '0')}</span>
              <span className={s.stepName}>{name}</span>
              <span className={s.stepText}>{text}</span>
            </li>
          ))}
        </ol>
      </Section>

      <Section title="Limits of the study">
        <p>Community membership alone cannot establish a diagnosis. People choose whether to post on Reddit, so these findings cannot tell us how common a condition is, what causes it or whether a treatment works.</p>
        <p>The analysis covers submissions only and excludes comments. May 2020 is missing, and uneven posting volumes may affect which topics emerge. The broader draft also discusses r/PTSD. Its 2021–2025 counts are estimates, so the charts exclude that community.</p>
        <p className={s.note}>The figures come from the working draft and have not been independently reproduced. This page shows aggregate statistics and topic terms only. Individual posts, usernames and private research records are excluded.</p>
      </Section>
    </CaseShell>
  );
}
