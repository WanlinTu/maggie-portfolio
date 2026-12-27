import { sitePath } from '@/lib/site-path';
import styles from './Ginkgo.module.css';

// Reuse the painted leaves at their original locations on the branch.
const leaves = [
  { crop: '238 222 133 122', shape: styles.gold },
  { crop: '110 386 120 104', shape: styles.olive },
  { crop: '496 416 127 138', shape: styles.fan },
  { crop: '238 222 133 122', shape: styles.gold },
];

export default function Ginkgo() {
  const painting = sitePath('/chengdu/ginkgo.webp');
  return (
    <div className={styles.corner} aria-hidden="true">
      <div className={styles.branch}>
        <img className={styles.ginkgo} src={painting} width={906} height={596} alt="" decoding="async" />
        <div className={styles.leaves}>
          {leaves.map(({ crop, shape }, index) => (
            <span className={styles.fall} key={index}>
              <svg className={shape} viewBox={crop} focusable="false">
                <image href={painting} width="906" height="596" />
              </svg>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
