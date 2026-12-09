import { useState } from 'react';
import { Clipboard, FilePenLine } from 'lucide-react';
import type { AnalysisResponse } from '../types/analysis';

export default function ResumeSuggestions({ suggestions }: { suggestions: AnalysisResponse['resumeSuggestions'] }) {
  const [feedback, setFeedback] = useState<{ index: number; text: string } | null>(null);
  async function copy(suggestion: string, index: number) {
    try {
      await navigator.clipboard.writeText(suggestion);
      setFeedback({ index, text: 'Copied to clipboard.' });
    } catch {
      setFeedback({ index, text: 'Select and copy the suggestion text manually.' });
    }
  }

  return <section className="panel report-panel" aria-labelledby="resume-title">
    <div className="report-section-heading"><span className="step-icon"><FilePenLine size={21} /></span><div>
      <h3 id="resume-title">Resume improvements</h3><p>Use only details that accurately describe your experience.</p>
    </div></div>
    {suggestions.length ? <ul className="report-list">{suggestions.map((item, index) => <li className="sub-card" key={index}>
      <h4>{item.suggestion}</h4><p>{item.reason}</p>
      {/^(if accurate|if true|if applicable|replace with your real evidence)\b/i.test(item.suggestion.trim()) &&
        <button className="button text-button" onClick={() => void copy(item.suggestion, index)}><Clipboard size={15} /> Copy suggestion</button>}
      <span className="copy-feedback" role="status">{feedback?.index === index && feedback.text}</span>
    </li>)}</ul> : <p className="list-empty">No evidence-based edits were returned.</p>}
  </section>;
}
