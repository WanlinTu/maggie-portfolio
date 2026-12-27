import type { Metadata } from 'next';
import { CaseShell, Section, caseStyles as s } from '@/components/case/CaseStudy';

export const metadata: Metadata = {
  title: 'Driver safety and workforce reporting at FusionSite',
  description: 'How I analyzed driver safety events across 56 sites and automated workforce and training reports at FusionSite Services.',
};

export default function Operations() {
  return (
    <CaseShell
      title="Driver safety and workforce reporting at FusionSite"
      lede="Regional leaders wanted to know which driving risks kept coming up across their sites. They also needed a way to track staffing and training without rebuilding reports by hand."
      facts={[
        ['Role', 'Data Engineer Intern'],
        ['Company', 'FusionSite Services'],
        ['When', 'May–August 2025'],
        ['Tools', 'Azure Functions, PostgreSQL, Power BI'],
      ]}
      previous={{ href: '/#experience', label: 'Experience' }}
      next={{ href: '/#contact', label: 'Get in touch' }}
    >
      <Section title="Where did driving risks recur?">
        <p>I analyzed more than 15,000 driver safety events across 56 sites. I identified recurring patterns and used them to recommend where regional leaders could focus their safety efforts.</p>
        <p>In a separate analysis, I cleaned and reviewed over 14,000 records for more than 250 drivers enrolled in the company’s driver improvement program. I tracked how their performance changed over time.</p>
      </Section>

      <Section title="How did reporting change?">
        <p>I built pipelines with Azure Functions and PostgreSQL to bring safety, HR and training data into a common reporting workflow. Automating those steps reduced the manual work behind recurring reports.</p>
        <ul>
          <li>Executives could follow headcount and turnover in Power BI dashboards.</li>
          <li>Site leaders could check training completion and compliance using reports I built from DigitalChalk learning records.</li>
        </ul>
        <p className={s.note}>The figures above describe two separate analyses. Company records and internal dashboards are private.</p>
      </Section>
    </CaseShell>
  );
}
