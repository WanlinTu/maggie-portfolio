import Link from 'next/link';
import CityScroll from '@/components/chengdu/CityScroll';
import Ginkgo from '@/components/chengdu/Ginkgo';
import { display } from './fonts';
import { sitePath } from '@/lib/site-path';
import styles from './home.module.css';

const EMAIL = 'maggietu570@gmail.com';

const research = [
  {
    name: 'Language and mental health',
    summary: 'At Vanderbilt, I compared 918,861 Reddit posts to study how people in two communities describe trauma and anxiety.',
    href: '/projects/mental-health',
  },
  {
    name: 'Financial language modeling',
    summary: 'With AllianceBernstein, we tested whether the tone of 2,441 SEC filings could predict stock returns. Fine-tuning improved sentiment classification, but return predictions stayed near chance.',
    href: '/projects/financial-nlp',
  },
];

const toolkit: [string, string[]][] = [
  ['AI & NLP', ['LLM evaluation', 'QLoRA fine-tuning', 'vLLM', 'OpenAI API', 'Anthropic API']],
  ['Engineering', ['Python', 'TypeScript', 'Next.js', 'Pydantic', 'Chrome extensions']],
  ['Data', ['SQL', 'PostgreSQL', 'Supabase', 'Azure Functions']],
  ['Analytics', ['R', 'Power BI', 'Tableau']],
  ['Design', ['Figma']],
];

const experience = [
  {
    place: 'Qian Logic',
    when: '2026–present',
    role: 'Founder · Nashville',
    what: 'I set the release criteria for ApplyMango and built tests using saved job pages. The extension captured all 107 postings and prepared all 68 forms for review. I check autofill separately on live sites.',
    link: { href: '/projects/applymango#evaluation', label: 'See the ApplyMango tests' },
  },
  {
    place: 'Vanderbilt University',
    when: '2026',
    role: 'Research Assistant · HLAB',
    what: 'I built a pipeline for the computational linguistics lab to track how discussions of trauma and anxiety changed from 2020 to 2025.',
    link: { href: '/projects/mental-health', label: 'Explore the research' },
  },
  {
    place: 'FusionSite Services',
    when: 'May–Aug 2025',
    role: 'Data Engineer Intern · Nashville',
    what: 'I analyzed 15,000+ driver safety events across 56 sites to identify recurring risks for regional leaders. I also automated workforce and training reports with Azure Functions, PostgreSQL and Power BI.',
    link: { href: '/projects/operations', label: 'Read the FusionSite case study' },
  },
  {
    place: 'Protiviti',
    when: 'Mar–Jun 2024',
    role: 'Risk Analyst Intern · Cincinnati',
    what: 'I reviewed 10,000+ transactions for signs of money laundering and fraud, wrote 200+ investigative reports and worked with compliance teams to escalate cases.',
  },
  {
    place: 'WaterFire Providence',
    when: 'Jun–Aug 2023',
    role: 'Data Analyst Intern · Providence',
    what: 'I used R and Tableau to compare revenue across 200+ fundraising campaigns, then searched 8,000+ donor records to identify lapsed donors for outreach.',
  },
];

const education = [
  { school: 'Vanderbilt University', degree: 'M.S. in Data Science', when: 'May 2026' },
  { school: 'University of Cincinnati', degree: 'B.S. in Business Analytics', when: 'Dec 2023' },
];

function ResearchList() {
  return (
    <div className={styles.works}>
      {research.map((project) => (
        <Link key={project.href} className={styles.work} href={project.href}>
          <span className={styles.workName}>{project.name} <span aria-hidden="true">→</span></span>
          <span className={styles.workSummary}>{project.summary}</span>
        </Link>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <div className={`${styles.page} ${display.variable}`}>
      <Ginkgo />
      <div className={styles.column}>
        <header className={styles.header}>
          <Link href="/" className={styles.name}>Maggie Tu</Link>
          <nav aria-label="Main" className={styles.nav}>
            <a href="#work">Work</a>
            <a href="#experience">Experience</a>
            <a href="#toolkit">Toolkit</a>
            <a href={sitePath('/Maggie-Tu-Resume.pdf')} target="_blank" rel="noreferrer">Resume ↗</a>
          </nav>
        </header>

        <main id="main" className={styles.main}>
          <section className={styles.hero} aria-labelledby="hero-heading">
            <p className={styles.role}>Applied AI engineer · Founder, Qian Logic</p>
            <h1 id="hero-heading" className={styles.title}>Hi, I’m Maggie. I care as much about the business as the code.</h1>
            <p className={styles.lede}>My favorite part of being a founder is going from “Would anyone pay for this?” to “Here, try it.” I build the first version myself and weigh what AI adds for the customer against what it costs to run.</p>
          </section>

          <section id="work" aria-labelledby="work-heading">
            <h2 id="work-heading" className={styles.label}>Featured project</h2>
            <article className={styles.feature} aria-labelledby="applymango-heading">
              <h3 id="applymango-heading">ApplyMango</h3>
              <p className={styles.featureIntro}>I built a Chrome extension that tailors your resume to job postings across 13 hiring platforms and keeps your original layout.</p>
              <p>An AI rewrite can turn <em>“supported the launch”</em> into <em>“led the launch.”</em> Both might match the job description. Only one matches what you did.</p>
              <p>ApplyMango links each bullet to a fact you approved. A separate AI review checks for changes in meaning, while code checks numbers and dates. If a check fails, ApplyMango restores your wording and explains why.</p>
              <Link className={styles.caseLink} href="/projects/applymango">
                How I built and tested it <span aria-hidden="true">→</span>
              </Link>
            </article>
          </section>

          <section id="research" aria-labelledby="research-heading">
            <h2 id="research-heading" className={styles.label}>Research</h2>
            <ResearchList />
          </section>

          <section id="experience" aria-labelledby="experience-heading">
            <h2 id="experience-heading" className={styles.label}>Experience</h2>
            <ol className={styles.timeline}>
              {experience.map((item) => (
                <li key={item.place} className={styles.stop}>
                  <div className={styles.stopTop}>
                    <span className={styles.place}>{item.place}</span>
                    <span className={styles.mono}>{item.when}</span>
                  </div>
                  <span className={styles.stopRole}>{item.role}</span>
                  <p className={styles.stopWhat}>{item.what}</p>
                  {item.link && (
                    <Link className={styles.detailLink} href={item.link.href}>
                      {item.link.label} <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section id="education" aria-labelledby="education-heading">
            <h2 id="education-heading" className={styles.label}>Education</h2>
            <ul className={styles.timeline}>
              {education.map((item) => (
                <li key={item.school} className={styles.stop}>
                  <div className={styles.stopTop}>
                    <span className={styles.place}>{item.school}</span>
                    <span className={styles.mono}>{item.when}</span>
                  </div>
                  <span className={styles.stopWhat}>{item.degree}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="toolkit" aria-labelledby="toolkit-heading">
            <h2 id="toolkit-heading" className={styles.label}>Toolkit</h2>
            <dl className={styles.toolkit}>
              {toolkit.map(([group, tools]) => (
                <div key={group} className={styles.toolRow}>
                  <dt>{group}</dt>
                  <dd>{tools.map((tool) => <span key={tool} className={styles.tool}>{tool}</span>)}</dd>
                </div>
              ))}
            </dl>
          </section>
        </main>

        <footer id="contact" className={styles.footer}>
          <span>© 2026 Maggie Tu</span>
          <span className={styles.contact}>
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <a href="https://github.com/WanlinTu" target="_blank" rel="noreferrer">GitHub</a>
            <a href="https://www.linkedin.com/in/maggie-tu" target="_blank" rel="noreferrer">LinkedIn</a>
          </span>
        </footer>
      </div>
      <CityScroll />
    </div>
  );
}
