import { ArrowDown, ArrowRight, Check, CircleMinus, FileText, BriefcaseBusiness, ListChecks, Sparkles } from 'lucide-react';
import CoverageRing from './CoverageRing';

const steps = [
  [FileText, 'Add your resume', 'Paste your experience as text.'],
  [BriefcaseBusiness, 'Paste the job description', 'Bring in the role’s requirements.'],
  [ListChecks, 'Get an actionable comparison', 'See the evidence and what to practice.'],
] as const;

export default function Hero({ onSample }: { onSample: () => void }) {
  return <>
    <section className="shell hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <p className="eyebrow"><Sparkles size={15} aria-hidden="true" /> YOUR CAREER, WITH CLARITY</p>
        <h1 id="hero-title">Find the gap between your resume and <span>your next role.</span></h1>
        <p>See which job requirements your resume supports, where the evidence is thin, and what you can do next. Your report is an AI-assisted comparison of the text you provide.</p>
        <div className="button-row">
          <a className="button primary" href="#analyze">Start analysis <ArrowDown size={17} /></a>
          <button className="button secondary" onClick={onSample}>Try an example <ArrowRight size={17} /></button>
        </div>
      </div>
      <aside className="preview" id="example" aria-labelledby="preview-title">
        <div className="preview-header"><span className="preview-icon"><ListChecks size={20} /></span>
          <div><h2 id="preview-title">Sample preview</h2><p>Junior Software Developer</p></div>
          <span className="sample-tag">Example</span>
        </div>
        <div className="preview-score"><CoverageRing score={50} />
          <div><strong>Required-skill coverage</strong><p>3 of 6 evidenced requirements</p></div>
        </div>
        <div className="preview-skills">
          <span className="status MATCHED"><Check size={13} /> Java</span>
          <span className="status MATCHED"><Check size={13} /> Spring Boot</span>
          <span className="status NOT_EVIDENCED"><CircleMinus size={13} /> Docker gap</span>
        </div>
      </aside>
    </section>
    <section className="shell" id="how" aria-label="How it works">
      <div className="steps">
        {steps.map(([Icon, title, description]) => <div className="step" key={title}>
          <span className="step-icon"><Icon size={20} aria-hidden="true" /></span>
          <div><h2>{title}</h2><p>{description}</p></div>
        </div>)}
      </div>
    </section>
  </>;
}
