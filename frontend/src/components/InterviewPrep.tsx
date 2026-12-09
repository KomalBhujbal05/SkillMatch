import { MessageSquareText } from 'lucide-react';
import type { AnalysisResponse } from '../types/analysis';

export default function InterviewPrep({ questions }: { questions: AnalysisResponse['interviewQuestions'] }) {
  return <section className="panel report-panel" aria-labelledby="interview-title">
    <div className="report-section-heading"><span className="step-icon"><MessageSquareText size={21} /></span><div>
      <h3 id="interview-title">Interview preparation</h3><p>Rehearse each question with a concrete example.</p>
    </div></div>
    {questions.length ? <ul className="report-list">{questions.map((item, index) => <li className="sub-card" key={index}>
      <h4>{item.question}</h4><details><summary>Study hint</summary><p>{item.hint}</p></details>
      <p className="print-hint"><strong>Study hint</strong> {item.hint}</p>
    </li>)}</ul> : <p className="list-empty">No interview questions were returned.</p>}
  </section>;
}
