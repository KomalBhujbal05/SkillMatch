import { useRef, useState } from 'react';
import { Check, CircleMinus, CircleDot, ListChecks } from 'lucide-react';
import type { Requirement, Status } from '../types/analysis';

const statuses = {
  MATCHED: { label: 'Matched', icon: Check },
  PARTIAL: { label: 'Partial', icon: CircleDot },
  NOT_EVIDENCED: { label: 'Not evidenced', icon: CircleMinus },
};
const tabs = ['ALL', 'MATCHED', 'PARTIAL', 'NOT_EVIDENCED'] as const;

function Evidence({ text, print }: { text: string | null; print: boolean }) {
  if (!text) return <span className="muted">No evidence found</span>;
  if (print || text.length <= 150) return <q>{text}</q>;
  return <details className="evidence"><summary>{text.slice(0, 130)}… <span>Read more</span></summary><q>{text}</q></details>;
}

export default function RequirementsTable({ rows }: { rows: Requirement[] }) {
  const [active, setActive] = useState<Status | 'ALL'>('ALL');
  const [importance, setImportance] = useState('ALL');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const visible = rows.filter(row => (active === 'ALL' || row.status === active) && (importance === 'ALL' || row.importance === importance));

  function rowContent(row: Requirement, print = false) {
    const { icon: Icon, label } = statuses[row.status];
    return <tr key={row.name} role="row">
      <th scope="row" role="rowheader"><strong>{row.name}</strong><span className="importance">{row.importance === 'REQUIRED' ? 'Required' : 'Preferred'}</span></th>
      <td data-label="Status" role="cell"><span className={`status ${row.status}`}><Icon size={14} aria-hidden="true" /> {label}</span></td>
      <td data-label="Resume evidence" role="cell"><Evidence print={print} text={row.resumeEvidence} /></td>
      <td data-label="Job description" role="cell"><Evidence print={print} text={row.jdEvidence} /></td>
      <td data-label="Next action" role="cell">{row.nextAction}</td>
    </tr>;
  }

  return <section className="panel report-panel matrix" aria-labelledby="matrix-title">
    <div className="report-section-heading"><span className="step-icon"><ListChecks size={21} /></span><div>
      <h3 id="matrix-title">Where you stand</h3><p>Compare each requirement with the evidence in your resume.</p>
    </div></div>
    <div className="matrix-controls">
      <div role="tablist" aria-label="Requirement status">
        {tabs.map((tab, index) => <button key={tab} ref={element => { tabRefs.current[index] = element; }}
          type="button" role="tab" id={`status-${tab}`} aria-selected={active === tab}
          aria-controls="requirement-results" tabIndex={active === tab ? 0 : -1}
          onClick={() => setActive(tab)} onKeyDown={event => {
            const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
            const next = direction ? (index + direction + tabs.length) % tabs.length
              : event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : -1;
            if (next < 0) return;
            event.preventDefault();
            setActive(tabs[next]);
            tabRefs.current[next]?.focus();
          }}>
          {tab === 'ALL' ? 'All' : statuses[tab].label} <span>{tab === 'ALL' ? rows.length : rows.filter(row => row.status === tab).length}</span>
        </button>)}
      </div>
      <label><span className="sr-only">Filter by importance</span><select value={importance} onChange={event => setImportance(event.target.value)}>
        <option value="ALL">All priorities</option><option value="REQUIRED">Required</option><option value="PREFERRED">Preferred</option>
      </select></label>
    </div>
    <p className="matrix-caption">Tab counts include required and preferred requirements.</p>
    <div id="requirement-results" role="tabpanel" aria-labelledby={`status-${active}`} tabIndex={0}
      className="screen-matrix">
      {visible.length ? <RequirementTable rows={visible} renderRow={rowContent} /> :
        <p className="list-empty">No requirements match this filter.</p>}
    </div>
    <div className="print-matrix">
      {rows.length ? <RequirementTable rows={rows} renderRow={row => rowContent(row, true)} /> :
        <p>No explicit requirements were extracted.</p>}
    </div>
  </section>;
}

function RequirementTable({ rows, renderRow }: { rows: Requirement[]; renderRow: (row: Requirement) => React.ReactNode }) {
  return <table role="table" aria-label="Requirement evidence">
    <thead role="rowgroup"><tr role="row">{['Requirement', 'Status', 'Resume evidence', 'Job description', 'Next action'].map(label =>
      <th scope="col" role="columnheader" key={label}>{label}</th>)}</tr></thead>
    <tbody role="rowgroup">{rows.map(renderRow)}</tbody>
  </table>;
}
