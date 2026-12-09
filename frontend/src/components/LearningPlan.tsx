import { BookOpen } from 'lucide-react';
import type { AnalysisResponse } from '../types/analysis';

export default function LearningPlan({ plan }: { plan: AnalysisResponse['learningPlan'] }) {
  return <section className="panel report-panel" aria-labelledby="learning-title">
    <div className="report-section-heading"><span className="step-icon"><BookOpen size={21} /></span><div>
      <h3 id="learning-title">Learning priorities</h3><p>Practice the gaps that matter most for this role.</p>
    </div></div>
    {plan.length ? <ol className="learning-grid">{plan.map((item, index) => <li key={`${item.skill}-${index}`} className="sub-card">
      <div className="learning-label"><span className="step-number">{index + 1}</span><span className={`priority ${item.priority}`}>{item.priority.toLowerCase()} priority</span></div>
      <h4>{item.skill}</h4><p>{item.why}</p>
      <p><strong>Practice</strong> {item.task}</p><p><strong>Done when</strong> {item.doneWhen}</p>
    </li>)}</ol> : <p className="list-empty">No learning priorities were identified for this comparison.</p>}
  </section>;
}
