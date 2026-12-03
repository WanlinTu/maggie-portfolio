import Link from 'next/link';
import type { ReactNode } from 'react';
import Pond from '@/components/pond/Pond';
import styles from './case.module.css';

/** Shared frame for a project page: header, title block, facts row, and next/previous links. */
export function CaseShell({
  title,
  lede,
  facts,
  links,
  previous,
  next,
  children,
}: {
  title: string;
  lede: string;
  facts: [label: string, value: string][];
  links?: ReactNode;
  previous: { href: string; label: string };
  next: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className={styles.page}>
      <Pond koi={false} />
      <div className={styles.column}>
        <header className={styles.header}>
          <Link href="/" className={styles.name}>Maggie Tu</Link>
          <Link href="/#work" className={styles.back}>← All projects</Link>
        </header>

        <main id="main" className={styles.main}>
          <section className={styles.intro}>
            <h1 className={styles.title}>{title}</h1>
            <p className={styles.lede}>{lede}</p>
            <dl className={styles.facts}>
              {facts.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            {links ? <div className={styles.links}>{links}</div> : null}
          </section>
          {children}
        </main>

        <footer className={styles.footer}>
          <Link href={previous.href}>← {previous.label}</Link>
          <Link href={next.href}>{next.label} →</Link>
        </footer>
      </div>
    </div>
  );
}

export function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <section id={id} className={styles.section}>
      <h2 className={styles.heading}>{title}</h2>
      {children}
    </section>
  );
}

/** A white card for an illustration, with a small caption saying what is real and what is an example. */
export function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className={styles.figure}>
      {children}
      <figcaption className={styles.caption}>{caption}</figcaption>
    </figure>
  );
}

export function Code({ file, children }: { file: string; children: string }) {
  return (
    <div className={styles.codeWrap}>
      <pre className={styles.code}><code>{children}</code></pre>
      <span className={styles.caption}>{file}</span>
    </div>
  );
}

export function DataTable({ head, rows, numeric = false }: { head: string[]; rows: ReactNode[][]; numeric?: boolean }) {
  return (
    <div className={styles.tableWrap}>
      <table className={`${styles.table} ${numeric ? styles.numeric : ''}`}>
        <thead>
          <tr>{head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>{row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export { styles as caseStyles };
