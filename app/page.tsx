import Link from 'next/link';
import CityScroll from '@/components/chengdu/CityScroll';
import Clouds from '@/components/chengdu/Clouds';
import { display } from './fonts';
import { sitePath } from '@/lib/site-path';
import styles from './home.module.css';

const EMAIL = 'maggietu570@gmail.com';

type Project = { name: string; tag: string; summary: string; href?: string; external?: boolean; featured?: boolean };

const projects: Project[] = [
  { name: 'Filing sentiment for AllianceBernstein', tag: 'team of 3 · capstone', summary: 'Fine-tuned a 14B reasoning model on ten years of SEC filings, then tested whether its signals predict returns', href: '/projects/financial-nlp', featured: true },
  { name: 'ApplyMango', tag: 'solo · beta', summary: "Resume copilot that can't invent a qualification", href: '/projects/applymango' },
  { name: 'NoHeat Nashville', tag: 'solo', summary: 'Class finder where every claim cites its source', href: '/projects/noheat' },
  { name: 'deal-lens', tag: 'solo · pre-alpha', summary: 'Deal-memo checker: models extract, Python does the math', href: '/projects/deal-lens' },
  { name: 'cPTSD vs anxiety language', tag: 'research', summary: 'Topic analysis of 84,197 Reddit user-years', href: '/projects/mental-health' },
];

const toolkit: [string, string[]][] = [
  ['AI', ['OpenAI API', 'Anthropic API', 'structured outputs', 'LLM evals', 'QLoRA fine-tuning', 'vLLM']],
  ['Build', ['Python', 'TypeScript', 'Next.js', 'Pydantic']],
  ['Data', ['PostgreSQL', 'Supabase', 'Azure Functions']],
  ['Design', ['Figma', 'Chrome extensions']],
];

const experience = [
  { place: 'Qian Logic', when: '2026 – Now', role: 'Founder · Nashville', what: 'Building ApplyMango end to end: Chrome extension, Python engine, evaluation and release process.' },
  { place: 'FusionSite Services', when: '2025', role: 'Data Engineer Intern', what: 'Azure Functions pipelines into PostgreSQL, with Power BI reporting for operations.' },
  { place: 'Protiviti', when: '2024', role: 'Risk Analyst Intern', what: 'Anti-money-laundering investigations and risk analytics.' },
  { place: 'Vanderbilt University', when: '2026', role: 'MS, Data Science', what: 'Research assistant in the computational linguistics lab.' },
];

function ProjectRow({ project }: { project: Project }) {
  const body = (
    <>
      <span className={styles.workTop}>
        <span className={styles.workName}>{project.name}</span>
        <span className={styles.mono}>{project.tag}</span>
      </span>
      <span className={styles.workSummary}>{project.summary}</span>
    </>
  );
  const card = project.featured ? `${styles.work} ${styles.lead}` : styles.work;
  if (!project.href) return <div className={card}>{body}</div>;
  if (project.external) return <a className={card} href={project.href} target="_blank" rel="noreferrer">{body}</a>;
  return <Link className={card} href={project.href}>{body}</Link>;
}

export default function Home() {
  return (
    <div className={`${styles.page} ${display.variable}`}>
      <Clouds />
      <div className={styles.column}>
        <header className={styles.header}>
          <Link href="/" className={styles.name}>Maggie Tu</Link>
          <nav aria-label="Main" className={styles.nav}>
            <a href="#work">Work</a>
            <a href="#toolkit">Toolkit</a>
            <a href="#experience">Experience</a>
            <a href={sitePath('/Maggie-Tu-Resume.pdf')} target="_blank" rel="noreferrer">Resume ↗</a>
          </nav>
        </header>

        <main id="main" className={styles.main}>
          <section className={styles.hero} aria-labelledby="hero-heading">
            <p className={styles.role}>Applied AI engineer · Founder, Qian Logic</p>
            <h1 id="hero-heading" className={styles.title}>Hi, I’m Maggie. I build AI systems that can’t make things up.</h1>
            <p className={styles.lede}>Right now that’s ApplyMango, a resume copilot where every bullet cites its source.</p>
          </section>

          <section id="work" aria-labelledby="work-heading">
            <h2 id="work-heading" className={styles.label}>Selected work</h2>
            <div className={styles.works}>
              {projects.map((project) => <ProjectRow key={project.name} project={project} />)}
            </div>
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
                  <span className={styles.stopWhat}>{item.what}</span>
                </li>
              ))}
            </ol>
          </section>
        </main>

        <footer className={styles.footer}>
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
