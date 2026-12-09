import { ClipboardList } from 'lucide-react';
export default function EmptyState() {
  return <section className="panel feedback empty"><span className="step-icon"><ClipboardList size={22} aria-hidden="true" /></span>
    <div><h2>Your comparison will appear here</h2><p>Review required-skill coverage, evidence and practical next steps after analysis.</p></div>
  </section>;
}
