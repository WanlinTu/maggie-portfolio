import { sitePath } from '@/lib/site-path';
import styles from './Bamboo.module.css';

/**
 * Bamboo lifted from the teahouse scene of the Chengdu painting, so it shares the painting's line and colour.
 * It leans in from the top right corner and its stems fade into the paper. Decorative only: hidden from
 * assistive tech, never in the way of the pointer, and kept clear of the text at every width.
 */
export default function Bamboo() {
  return (
    <div className={styles.corner} aria-hidden="true">
      <img className={styles.bamboo} src={sitePath('/chengdu/bamboo.webp')} width={673} height={465} alt="" decoding="async" />
    </div>
  );
}
