import { useState } from 'react';
import { ArrowRight, FlaskConical, ShieldCheck, Sparkles, Trash2 } from 'lucide-react';
import type { Inputs, Mode } from '../types/analysis';
import TextInputCard from './TextInputCard';

interface Props {
  inputs: Inputs;
  mode: Mode | null;
  consent: boolean;
  ready: boolean;
  pending: boolean;
  onConsent: (value: boolean) => void;
  onEdit: (field: keyof Inputs, value: string) => void;
  onSample: () => void;
  onSubmit: () => void;
  onClear: () => void;
}

export default function AnalysisForm(props: Props) {
  const { inputs, mode, consent, ready, pending } = props;
  const [touched, setTouched] = useState({ resumeText: false, jobDescription: false });
  return <section className="workspace panel" id="analyze" aria-labelledby="workspace-title">
    <div className="section-header">
      <div><h2 id="workspace-title" tabIndex={-1}>Analyze your fit</h2>
        <p>Paste both documents to see how your experience lines up with the role.</p></div>
      <button className="button secondary" type="button" onClick={props.onSample}><FlaskConical size={17} /> Use sample</button>
    </div>
    <form noValidate onSubmit={(event) => { event.preventDefault(); props.onSubmit(); }}>
      <div className="role-field">
        <label htmlFor="targetRole">Target role <span>Optional</span></label>
        <input id="targetRole" placeholder="e.g. Junior Software Developer" value={inputs.targetRole} maxLength={100}
          onChange={(event) => props.onEdit('targetRole', event.target.value)} />
      </div>
      <div className="document-grid">
        {(['resumeText', 'jobDescription'] as const).map(id => <TextInputCard key={id} id={id} value={inputs[id]}
          touched={touched[id]} onChange={(value) => props.onEdit(id, value)}
          onBlur={() => setTouched(previous => ({ ...previous, [id]: true }))} />)}
      </div>
      <div className="privacy-note">
        <ShieldCheck size={20} aria-hidden="true" />
        <div><strong>Before you submit</strong>
          <p>Remove personal information before sending text to the AI service. Free-tier provider processing may use submitted data to improve products.</p>
          {mode === 'demo' && <p className="demo-note">Local demo compares the fictional sample only. It makes no calls to Gemini.</p>}
          {mode === 'live' && <label className="consent"><input type="checkbox" checked={consent}
            onChange={event => props.onConsent(event.target.checked)} /> I removed personal information and agree to send this text to Gemini.</label>}
        </div>
      </div>
      <div className="form-actions">
        <div className="button-row">
          <button className="button primary" type="submit" disabled={!ready || pending} aria-describedby="submit-note">
            <Sparkles size={18} /> {pending ? 'Comparing…' : mode === 'demo' ? 'Analyze fictional sample' : 'Analyze my resume'} <ArrowRight size={17} />
          </button>
          <button className="button text-button" type="button" onClick={() => { props.onClear(); setTouched({ resumeText: false, jobDescription: false }); }}><Trash2 size={16} /> Clear inputs</button>
        </div>
        <p id="submit-note" className="submit-note">{pending ? 'Your documents stay in the form while the comparison runs.'
          : mode === null ? 'Connect to the backend to check the analysis mode.'
          : !ready && mode === 'demo' ? 'Load the fictional sample to run the demo.'
          : !ready ? 'Complete both documents and confirm the privacy notice.'
          : mode === 'demo' ? 'The report will use the fictional sample above.' : 'Your comparison usually takes less than a minute.'}</p>
      </div>
    </form>
  </section>;
}
