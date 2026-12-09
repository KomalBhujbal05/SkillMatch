import { Activity } from 'lucide-react';
import type { Mode } from '../types/analysis';

export function ModeBadge({ mode }: { mode: Mode | null }) {
  return <span className={`mode-badge ${mode ?? 'offline'}`}><span className="mode-dot" />
    {mode === 'demo' ? 'Local demo' : mode === 'live' ? 'Live AI' : 'Unavailable'}
  </span>;
}

export default function Header({ mode }: { mode: Mode | null }) {
  return <header className="site-header">
    <div className="shell masthead">
      <a className="brand" href="#top" aria-label="SkillMatch AI home">
        <svg className="brand-icon" width="36" height="36" viewBox="0 0 36 36" aria-hidden="true">
          <rect width="36" height="36" rx="10" fill="currentColor" />
          <path d="m9 19 5 5 12-13M15 18l4 4 7-8" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </svg>
        <span>SkillMatch <strong>AI</strong></span>
      </a>
      <nav aria-label="Main navigation">
        <a href="#analyze">Analyze</a><a className="desktop-link" href="#how">How it works</a><a className="desktop-link" href="#example">Example</a>
      </nav>
      <div className="header-mode">{mode === null && <Activity aria-hidden="true" size={15} />}<ModeBadge mode={mode} /></div>
    </div>
  </header>;
}
