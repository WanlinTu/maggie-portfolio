import type { Metadata } from 'next';
import PlayfulAtmosphere from '@/components/PlayfulAtmosphere';
import Link from 'next/link';
import { Navigation, Footer } from '@/components/Shell';
import { ArchitectureExplorer, EvaluationExplorer } from '@/components/ResearchExplorer';

export const metadata: Metadata = {
  title: 'Financial NLP Research — Maggie Tu',
  description: 'A collaborative AB × Vanderbilt capstone exploring financial risk language, language-model adaptation, and careful evaluation.',
};

export default function FinancialNLPPage() {
  return <>
    <PlayfulAtmosphere /><Navigation />
    <main id="main">
      <div className="container">
        <section className="case-hero" aria-labelledby="case-title">
          <Link className="back-link" href="/#projects">All projects</Link>
          <div style={{ marginTop: 42 }}><span className="section-index">Financial NLP / Research case study</span></div>
          <h1 id="case-title" className="section-title">From financial language<br />to testable signals.</h1>
          <p className="section-intro">How can language models turn the risk disclosures in SEC filings into structured research signals? Our three-person AB × Vanderbilt capstone explored the full path—from extracting risk factors to testing what model adaptation actually changes.</p>
          <div className="case-meta"><span>AB × Vanderbilt</span><span>Spring 2026</span><span>Three-person capstone</span><span>Financial NLP · Applied ML</span></div>
          <div className="chips" aria-label="Tools and methods"><span className="chip">DeepSeek-R1-Distill-Qwen-14B</span><span className="chip">QLoRA</span><span className="chip">GRPO</span><span className="chip">vLLM</span><span className="chip">Self-consistency</span></div>
        </section>

        <section className="case-section" aria-labelledby="question-title">
          <span className="section-index">01 / The question</span>
          <h2 id="question-title" className="section-title">Read the risks.<br />Then challenge the signal.</h2>
          <p className="section-intro" style={{ maxWidth: 800, marginBottom: 30 }}>Risk disclosures contain detailed language about what might affect a business. We investigated whether a language model could structure that information, adapt to sentiment annotations, and support a separate return-prediction research task.</p>
          <div className="research-grid">
            <div className="research-card"><span className="detail-label">Reported corpus scope</span><h3 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.7rem)', letterSpacing: '-.05em' }}>2,441 filings</h3><p>SEC 10-K and 10-Q reports spanning 2015–2025, yielding 67,741 risk factors.</p></div>
            <div className="research-card" style={{ background: 'var(--blue-pale)' }}><span className="detail-label">Reported annotation scope</span><h3 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.7rem)', letterSpacing: '-.05em' }}>5,217 samples</h3><p>Annotation samples within the research workflow. The saved validation and test panels below have their own sample sizes and targets.</p></div>
          </div>
          <div className="contribution-box"><span className="detail-label">My contribution, within the team</span><p>I originated the concept and contributed across extraction, model workflows, evaluation, and research communication. This case study reflects the pipeline we developed collaboratively as a three-person team.</p></div>
        </section>

        <section className="case-section" aria-labelledby="architecture-title">
          <span className="section-index">02 / The system</span>
          <h2 id="architecture-title" className="section-title">One pipeline.<br />Six connected decisions.</h2>
          <p className="section-intro" style={{ maxWidth: 760, marginBottom: 30 }}>Select a stage to explore its inputs, outputs, and research rationale. Training adapts the model; inference applies it to text; evaluation tests a specific target.</p>
          <ArchitectureExplorer />
        </section>

        <section className="case-section" aria-labelledby="evaluation-title">
          <span className="section-index">03 / The evidence</span>
          <h2 id="evaluation-title" className="section-title">Two questions.<br />Two distinct benchmarks.</h2>
          <p className="section-intro" style={{ maxWidth: 760, marginBottom: 30 }}>Matching sentiment annotations and predicting return quintiles are different problems. Explore each saved evaluation with its own target, sample, and limitations.</p>
          <EvaluationExplorer />
        </section>

        <section className="case-section" aria-labelledby="lessons-title">
          <span className="section-index">04 / What I took forward</span>
          <h2 id="lessons-title" className="section-title">The evaluation is part<br />of the architecture.</h2>
          <div className="research-grid">
            <article className="research-card"><span className="detail-label">Lesson 01</span><h3>Define the target first.</h3><p>Improvement against human annotations answers a different question from improvement against return labels. A useful model claim names its target and evaluation sample.</p></article>
            <article className="research-card" style={{ background: 'var(--mint)' }}><span className="detail-label">Lesson 02</span><h3>Protect the comparison.</h3><p>Fair model comparison needs identical panels and point-in-time alignment. Shared filing context across splits can make results appear stronger than they generalize.</p></article>
          </div>
          <p className="chart-note" style={{ maxWidth: 850, marginTop: 26 }}>Portfolio evaluation is a separate downstream step. Earlier backtests require regeneration after alignment fixes; updated portfolio results are pending. The evidence shown here is limited to saved classification evaluations.</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 34 }}><Link href="/#projects" className="button button-blue" style={{ background: 'var(--cobalt)', color: 'white' }}>Explore more projects ↗</Link><Link href="/#contact" className="button" style={{ borderColor: 'var(--cobalt)', color: 'var(--cobalt)' }}>Let’s talk ↗</Link></div>
        </section>
      </div>
    </main>
    <Footer />
  </>;
}
