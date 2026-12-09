import { ArrowUp, ChevronRight, CircleDot, CircleMinus, Check, Printer, RotateCcw } from 'lucide-react';
import type { AnalysisResponse } from '../types/analysis';
import CoverageRing from './CoverageRing';
import { ModeBadge } from './Header';
import RequirementsTable from './RequirementsTable';
import LearningPlan from './LearningPlan';
import ResumeSuggestions from './ResumeSuggestions';
import InterviewPrep from './InterviewPrep';

export default function AnalysisReport({ result, onEdit, onNew }: {
  result: AnalysisResponse; onEdit: () => void; onNew: () => void;
}) {
  const { coverage } = result;
  const rule = 'Required coverage weights a match as 1 point, partial evidence as 0.5 and no evidence as 0. It divides the total by the number of required items and rounds to a whole percent. Preferred items do not affect the score.';
  const counts = [
    ['Matched', 'MATCHED', Check, coverage.matched],
    ['Partial', 'PARTIAL', CircleDot, coverage.partial],
    ['Not evidenced', 'NOT_EVIDENCED', CircleMinus, coverage.notEvidenced],
  ] as const;

  return <article className="report" aria-labelledby="report-title">
    <div className="report-header">
      <div><p className="breadcrumb">Analysis <ChevronRight size={14} aria-hidden="true" /> Results</p>
        <h2 id="report-title" tabIndex={-1}>{result.targetRole || 'Your comparison'}</h2><ModeBadge mode={result.mode} /></div>
      <div className="button-row">
        <button className="button text-button" onClick={onEdit}><ArrowUp size={17} /> Edit inputs</button>
        <button className="button secondary" onClick={() => window.print()}><Printer size={17} /> Print report</button>
        <button className="button secondary" onClick={onNew}><RotateCcw size={17} /> New analysis</button>
      </div>
    </div>
    <div className="overview">
      <section className="panel report-coverage" aria-labelledby="coverage-title">
        <CoverageRing score={coverage.score} /><h3 id="coverage-title">Required-skill coverage</h3>
        <p>{coverage.score === null ? 'Not enough evidence' : `${coverage.matched + coverage.partial} of ${coverage.requiredTotal} evidenced requirements`}</p>
        {coverage.score === null && <p>No required requirements were extracted.</p>}
        <details className="score-details"><summary>How coverage is calculated</summary><p>{rule}</p></details>
      </section>
      <section className="panel summary-panel" aria-labelledby="summary-title">
        <h3 id="summary-title">At a glance</h3><p className="muted">Required requirements only</p>
        <div className="metric-grid">{counts.map(([label, status, Icon, count]) =>
          <div className="metric" key={status}><span className={`status ${status}`}><Icon size={14} /> {label}</span><strong>{count}</strong></div>)}</div>
        <p>{result.summary}</p>
        <p className="muted">{result.mode === 'demo' ? 'This fictional report uses sample documents.' : 'Evidence reflects the text you supplied.'}</p>
      </section>
    </div>
    <RequirementsTable rows={result.requirements} />
    <LearningPlan plan={result.learningPlan} />
    <div className="details-grid"><ResumeSuggestions suggestions={result.resumeSuggestions} />
      <InterviewPrep questions={result.interviewQuestions} /></div>
    <footer className="report-footer"><strong>{result.mode === 'demo' ? 'Local demo · synthetic fixture' : 'Live AI · Google Gemini'}</strong>
      <p>{rule}</p><p>{result.disclaimer}</p></footer>
  </article>;
}
