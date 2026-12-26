import { sitePath } from '@/lib/site-path';
import styles from './Ginkgo.module.css';

/**
 * A ginkgo branch reaching in from the right, painted to match the line and muted colour of the Chengdu painting.
 * Decorative only: hidden from assistive tech, never in the way of the pointer, and kept clear of the text
 * at every width.
 */
export default function Ginkgo() {
  return (
    <div className={styles.corner} aria-hidden="true">
      <img className={styles.ginkgo} src={sitePath('/chengdu/ginkgo.webp')} width={906} height={596} alt="" decoding="async" />
    </div>
  );
}
