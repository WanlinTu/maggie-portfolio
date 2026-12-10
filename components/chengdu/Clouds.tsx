import { sitePath } from '@/lib/site-path';
import styles from './Clouds.module.css';

/**
 * Two clouds lifted from the sky of the Chengdu painting, so they share its line and colour.
 * Decorative only: hidden from assistive tech, never in the way of the pointer, and they
 * sit in the page margins (or the empty band above the headline on narrow screens).
 */
export default function Clouds() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <img className={`${styles.cloud} ${styles.cumulus}`} src={sitePath('/chengdu/cloud-cumulus.webp')} width={526} height={252} alt="" decoding="async" />
      <img className={`${styles.cloud} ${styles.bank}`} src={sitePath('/chengdu/cloud-bank.webp')} width={932} height={198} alt="" decoding="async" />
    </div>
  );
}
