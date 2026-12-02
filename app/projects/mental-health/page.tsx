import { sitePath } from '@/lib/site-path';
import PlayfulAtmosphere from '@/components/PlayfulAtmosphere';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowUpRight, Download } from 'lucide-react';
import { Navigation, Footer } from '@/components/Shell';
import MentalHealthResults from '@/components/MentalHealthResults';
import styles from '@/components/MentalHealthResults.module.css';

export const metadata: Metadata = {
  title: 'Mental-health language research',
  description: 'An interpretable NLP study of Reddit mental-health communities, with reported corpus counts and topic associations from an April 2026 working draft.',
};

export default function MentalHealth() {
  return <><PlayfulAtmosphere /><Navigation /><main id="main" className="container">
    <header className="case-hero">
      <Link className="back-link" href="/#projects">Selected work</Link>
      <p className="section-index" style={{ display: 'block', marginTop: 36 }}>RESEARCH / LANGUAGE & COMMUNITY</p>
      <h1 className="section-title">Listening for patterns<br />in language.</h1>
      <p className="section-intro">How do people describe trauma and anxiety in their own words? A computational linguistics study exploring the themes that distinguish online communities—and how their language changes over time.</p>
      <div className="case-meta"><span>HLAB · Vanderbilt</span><span>Python · MySQL · DLATK · MALLET</span><span>2020–2025 research window</span></div>
      <p className={styles.status}>April 2026 working draft · not peer reviewed · not for citation</p>
      <div className={styles.actions}>
        <a className="button button-blue" href={sitePath('/mental-health-working-draft.docx')} download>Download the working draft <Download size={17} /></a>
        <a className="project-link" href="#reported-results">Explore the reported results <span aria-hidden="true">↓</span></a>
      </div>
    </header>

    <section className={`case-section ${styles.editorial}`}>
      <p className="section-index">THE RESEARCH QUESTION</p>
      <h2 className="section-title">Related experiences.<br />Different language?</h2>
      <p>The research considers r/CPTSD, r/PTSD, and r/Anxiety: communities where people discuss overlapping experiences through different lenses. It asks which words and topics are associated with each community, and how recurring themes shift across years.</p>
      <p>The exact corpus counts shown here cover the r/CPTSD–r/Anxiety comparison. The broader draft also discusses r/PTSD, but its 2021–2025 post counts are estimates pending full extraction and are excluded from these graphs.</p>
      <dl className={styles.facts}>
        <div><dt>918,861</dt><dd>submissions · r/CPTSD + r/Anxiety</dd></div>
        <div><dt>100</dt><dd>LDA topics in the shared model</dd></div>
        <div><dt>2020–2025</dt><dd>comparison window · May 2020 missing</dd></div>
      </dl>
      <div className="contribution-box"><p className="detail-label">MY CONTRIBUTION</p><p>I built NLP workflows and user-level features, applied differential language analysis, and explored longitudinal patterns in trauma-related language and support-seeking behavior.</p></div>
    </section>

    <section id="reported-results" className="case-section">
      <p className="section-index">EXPLORE THE EVIDENCE</p>
      <h2 className="section-title">From corpus to community patterns.</h2>
      <MentalHealthResults />
      <div className={styles.editorial}>
        <h3>What these comparisons suggest</h3>
        <p>The selected topics associated with r/CPTSD center on trauma narratives, childhood, family relationships, and emotions. Those associated with r/Anxiety emphasize physical symptoms and medical help-seeking. These are aggregate associations with community membership; participation does not establish a clinical diagnosis.</p>
        <p>The draft reports that 98 of 100 topics differed after Benjamini–Hochberg false discovery rate correction: 41 were more prevalent in r/CPTSD and 57 in r/Anxiety. The chart shows eight selected topics from Table 2, rather than the complete topic set.</p>
      </div>
    </section>

    <section className={`case-section ${styles.editorial}`}>
      <p className="section-index">THE METHOD</p>
      <h2 className="section-title">A path from text to interpretation.</h2>
      <ol className={styles.method}>
        <li><div><h3>Structure the corpus</h3><p>Extract Reddit submissions from the World Well-Being Project’s MySQL database. Organize annual community tables and prepare user-level features for pairwise comparisons.</p></div></li>
        <li><div><h3>Represent the language</h3><p>Use Python and DLATK to extract 1–3-gram features, retaining the 50,000 most frequent n-grams per year and removing common English stopwords.</p></div></li>
        <li><div><h3>Build shared topics</h3><p>Fit a single MALLET LDA model with 100 topics and 1,000 iterations on the combined r/CPTSD and r/Anxiety dataset, so topic representations can be compared across communities and years.</p></div></li>
        <li><div><h3>Compare and track</h3><p>Test language associations with community membership, apply Benjamini–Hochberg false discovery rate correction, and estimate annual trends in topic prevalence.</p></div></li>
      </ol>
    </section>

    <section className={`case-section ${styles.editorial}`}>
      <p className="section-index">INTERPRETATION & CARE</p>
      <h2 className="section-title">Context belongs beside the result.</h2>
      <p>These figures transcribe reported values from the April 2026 working draft. The analyses have not been independently reproduced, and the draft is not peer reviewed. Submission counts describe corpus size; the reported 84,197 user-years describe the topic comparison’s analytical sample.</p>
      <p>The study uses submissions rather than comments, misses May 2020, and reflects people who chose to participate on Reddit. Uneven yearly volumes may influence topic formation. Language shifts can generate research questions, but cannot establish causes, population prevalence, or treatment effects.</p>
      <p>This case study presents aggregate statistics and topic terms. It does not reproduce individual posts, usernames, or private research records.</p>
      <div className={styles.actions}>
        <a className="button button-blue" href={sitePath('/mental-health-working-draft.docx')} download>Read the working draft <Download size={17} /></a>
        <a className="project-link" href="https://github.com/WanlinTu/cptsd-anxiety-nlp" target="_blank" rel="noreferrer">Project documentation <ArrowUpRight size={17} /></a>
      </div>
    </section>
    <section className="case-section"><p className="section-index">CONTINUE EXPLORING</p><h2 className="section-title">Different data. The same curiosity.</h2><Link className="project-link" href="/projects/financial-nlp/">Explore financial NLP <ArrowUpRight size={17} /></Link></section>
  </main><Footer /></>;
}
