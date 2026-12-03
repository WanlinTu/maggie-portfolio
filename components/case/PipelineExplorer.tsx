'use client';

import { useState } from 'react';
import styles from './case.module.css';

export type Stage = { id: string; label: string; does: string; fails: string; file: string };

/** Pick a pipeline stage to see what it does, how it fails, and where it lives. */
export default function PipelineExplorer({ stages, initial }: { stages: Stage[]; initial: string }) {
  const [picked, setPicked] = useState(initial);
  const current = stages.find((stage) => stage.id === picked) ?? stages[0];

  return (
    <>
      <div className={styles.stages} role="group" aria-label="Pipeline stages">
        {stages.map((stage, i) => (
          <span key={stage.id} className={styles.stages}>
            <button type="button" className={styles.stage} aria-pressed={stage.id === current.id} onClick={() => setPicked(stage.id)}>
              {stage.label}
            </button>
            {i < stages.length - 1 ? <span className={styles.arrow} aria-hidden="true">→</span> : null}
          </span>
        ))}
      </div>
      <dl className={styles.detail} aria-live="polite">
        <div><dt>What it does</dt><dd>{current.does}</dd></div>
        <div><dt>How it fails</dt><dd>{current.fails}</dd></div>
        <div><dt>Where it lives</dt><dd className={styles.mono}>{current.file}</dd></div>
      </dl>
    </>
  );
}
