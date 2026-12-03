import type { Metadata } from 'next';
import { CaseShell, Code, DataTable, Figure, Section, caseStyles as s } from '@/components/case/CaseStudy';

export const metadata: Metadata = {
  title: 'deal-lens',
  description: 'A checker for acquisition documents: models extract values with evidence, deterministic Python does the arithmetic.',
};

const rules: [name: string, text: string][] = [
  ['No model arithmetic', 'Models extract. Python adds, divides and compares.'],
  ['Provenance is mandatory', 'A value without a page and a quote is a bug, not low confidence.'],
  ['Skipped is never passed', 'A check that can’t run says why, and never looks like a pass.'],
  ['Precision over recall', 'Judgment calls become questions for the seller, not verdicts.'],
];

const schema = `class Evidenced(BaseModel, Generic[T]):
    model_config = ConfigDict(extra="forbid", validate_assignment=True)

    value: T
    page: int = Field(ge=1)
    quote: str
    epistemic_type: EpistemicType
    confidence: _Confidence
    corroborations: list[Evidenced[T]] = Field(default_factory=list)`;

export default function DealLens() {
  return (
    <CaseShell
      title="deal-lens"
      lede="Checks small-business acquisition documents for figures that don’t reconcile. Models only extract values, with a page and a quote; deterministic Python does every calculation."
      facts={[['Role', 'Solo'], ['Status', 'Pre-alpha: schema and check engine'], ['Started', 'Aug 2026'], ['Stack', 'Python 3.11, Pydantic v2, pytest']]}
      previous={{ href: '/projects/noheat', label: 'NoHeat Nashville' }}
      next={{ href: '/', label: 'Back to home' }}
    >
      <Figure caption="Synthetic example of the first planned check. The check itself is not implemented yet.">
        <div className={s.pair}>
          <div className={s.pane}>
            <span className={s.tag}>PAGE 4 · EXECUTIVE SUMMARY</span>
            <span>“…delivering Adjusted EBITDA of <span className={s.markBad}>$2,410,000</span> in the latest fiscal year.”</span>
            <span className={s.kind}>seller_representation</span>
          </div>
          <div className={s.pane}>
            <span className={s.tag}>PAGE 17 · EARNINGS BRIDGE</span>
            <div className={s.sumRow}><span>Net income</span><span className={s.mono}>1,480,000</span></div>
            <div className={s.sumRow}><span>Add-backs</span><span className={s.mono}>790,000</span></div>
            <div className={`${s.sumRow} ${s.sumTotal}`}><span>Recomputed in Python</span><span className={s.mono}>2,270,000</span></div>
            <span className={s.kind}>fact</span>
          </div>
        </div>
        <div className={s.verdict}>
          <span className={`${s.pill} ${s.pillBad}`}>FAIL · bridge_reconciliation</span>
          <span>Headline exceeds the recomputed total by <span className={s.mono}>$140,000</span>. Question for seller: which add-back is missing from page 17?</span>
        </div>
      </Figure>

      <Section title="The premise">
        <p>Most mistakes in reviewing a deal memo aren’t comprehension failures. They’re arithmetic and framing failures: totals that don’t match across pages, a multiple applied to the wrong earnings figure, add-backs that won’t survive diligence. Ask a model to summarize such a document and it faithfully repeats the errors. Recomputing from extracted inputs catches them.</p>
      </Section>

      <Section title="Design rules">
        <div className={s.rules}>
          {rules.map(([name, text]) => (
            <div key={name} className={s.rule}><div className={s.ruleName}>{name}</div><div className={s.ruleText}>{text}</div></div>
          ))}
        </div>
      </Section>

      <Section title="Every extracted value says what kind of claim it is">
        <DataTable
          head={['Type', 'Meaning']}
          rows={[
            [<span key="1" className={s.mono}>fact</span>, 'Verifiable from the document’s own financial statements'],
            [<span key="2" className={s.mono}>seller_representation</span>, 'Asserted by the seller or broker, not independently supported'],
            [<span key="3" className={s.mono}>inference</span>, 'Derived by the extractor from other fields'],
            [<span key="4" className={s.mono}>assumption</span>, 'A modeling input with no document support'],
          ]}
        />
        <p className={s.note}>That lets a check say “this seller representation contradicts a fact on page 17” instead of “inconsistency found”.</p>
      </Section>

      <Section title="Code: a value can’t exist without its evidence">
        <Code file="src/deallens/schema.py · floats are rejected: money is a string or Decimal">{schema}</Code>
      </Section>

      <Section title="Status">
        <p>Schema v1.1 and the check framework are built, with 113 passing tests. No checks are implemented yet, and there is no extraction or PDF step. Next: one complete slice, one check run on a synthetic memo with a planted error.</p>
      </Section>
    </CaseShell>
  );
}
