import { BriefcaseBusiness, FileText, X } from 'lucide-react';

interface Props {
  id: 'resumeText' | 'jobDescription';
  value: string;
  onChange: (value: string) => void;
  touched: boolean;
  onBlur: () => void;
}

export function validDocument(value: string) {
  const length = value.trim().length;
  return length >= 40 && length <= 12_000;
}

export default function TextInputCard({ id, value, onChange, touched, onBlur }: Props) {
  const resume = id === 'resumeText';
  const title = resume ? 'Resume' : 'Job description';
  const Icon = resume ? FileText : BriefcaseBusiness;
  const invalid = (touched || value.length > 0) && !validDocument(value);
  return <div className="input-card">
    <div className="input-card-heading">
      <label htmlFor={id}><span className="field-icon"><Icon size={18} aria-hidden="true" /></span>{title}</label>
      <button type="button" className="button text-button" disabled={!value}
        aria-label={`Clear ${title.toLowerCase()}`} onClick={() => onChange('')}><X size={15} /> Clear</button>
    </div>
    <textarea id={id} value={value} onChange={(event) => onChange(event.target.value)} onBlur={onBlur}
      required aria-invalid={invalid} aria-describedby={`${id}-note`}
      placeholder={resume ? 'Paste your resume here. Include projects, skills, internships and other relevant experience.'
        : 'Paste the responsibilities, required skills and preferred qualifications from the job posting.'} />
    <div className="input-meta" id={`${id}-note`}>
      <span className={invalid ? 'invalid' : ''}>{invalid ? 'Enter 40–12,000 characters.' : 'Plain text · 40–12,000 characters'}</span>
      <span className={value.trim().length > 12_000 ? 'invalid' : ''}>{value.trim().length.toLocaleString()} / 12,000</span>
    </div>
  </div>;
}
