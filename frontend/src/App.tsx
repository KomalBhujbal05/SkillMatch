import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { analyze, getMode } from './api/analysis';
import Header from './components/Header';
import Hero from './components/Hero';
import AnalysisForm from './components/AnalysisForm';
import AnalysisReport from './components/AnalysisReport';
import EmptyState from './components/EmptyState';
import LoadingState from './components/LoadingState';
import ErrorBanner from './components/ErrorBanner';
import { validDocument } from './components/TextInputCard';
import { sample } from './data/sample';
import type { AnalysisResponse, Inputs, Mode } from './types/analysis';

const empty: Inputs = { resumeText: '', jobDescription: '', targetRole: '' };

function goToHeading(id: string) {
  const heading = document.getElementById(id);
  heading?.focus({ preventScroll: true });
  heading?.scrollIntoView?.({ block: 'start' });
}

export default function App() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [inputs, setInputs] = useState(empty);
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [error, setError] = useState('');
  const [formVersion, setFormVersion] = useState(0);
  const request = useRef<AbortController | null>(null);
  const healthRequest = useRef<AbortController | null>(null);

  const checkHealth = useCallback(async () => {
    healthRequest.current?.abort();
    const controller = new AbortController();
    healthRequest.current = controller;
    const timeout = setTimeout(() => {
      if (healthRequest.current === controller) setHealthError(true);
      controller.abort();
    }, 8_000);
    try {
      const detected = await getMode(controller.signal);
      if (controller.signal.aborted) return;
      setMode(detected);
      setHealthError(false);
    } catch {
      if (!controller.signal.aborted) {
        setMode(null);
        setHealthError(true);
      }
    } finally {
      clearTimeout(timeout);
    }
  }, []);

  useEffect(() => {
    void checkHealth();
    return () => {
      healthRequest.current?.abort();
      request.current?.abort();
    };
  }, [checkHealth]);
  useEffect(() => { if (result) goToHeading('report-title'); }, [result]);

  const isSample = Object.keys(sample).every(key => inputs[key as keyof Inputs] === sample[key as keyof Inputs]);
  const ready = validDocument(inputs.resumeText) && validDocument(inputs.jobDescription)
    && inputs.targetRole.trim().length <= 100 && (mode === 'live' ? consent : mode === 'demo' && isSample);

  function invalidate() {
    request.current?.abort();
    request.current = null;
    setPending(false);
    setResult(null);
    setError('');
  }

  function allowReplacement(message: string) {
    return !Object.values(inputs).some(Boolean) || window.confirm(message);
  }

  function loadSample() {
    if (!isSample && !allowReplacement('Replace the current text with the fictional sample?')) return;
    invalidate();
    setInputs(sample);
    setConsent(false);
    setFormVersion(version => version + 1);
    goToHeading('workspace-title');
  }

  function clearInputs() {
    if (!allowReplacement('Discard the current entries and comparison?')) return;
    invalidate();
    setConsent(false);
    setInputs(empty);
    setFormVersion(version => version + 1);
    goToHeading('workspace-title');
  }

  async function submit() {
    if (!ready || request.current || !mode) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(true);
    setError('');
    setResult(null);
    try {
      const response = await analyze({ ...inputs, consent: mode === 'live' && consent }, controller);
      if (request.current !== controller) return;
      if (response.mode !== mode) {
        void checkHealth();
        setConsent(false);
        throw new Error('The backend switched modes. Review the current mode and try again.');
      }
      setResult(response);
    } catch (failure) {
      if (request.current === controller) {
        setError(failure instanceof Error ? failure.message : 'The comparison failed. Try again.');
      }
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(false);
      }
    }
  }

  return <>
    <a className="skip-link" href="#analyze">Skip to analysis</a>
    <Header mode={mode} />
    <main id="top">
      <Hero onSample={loadSample} />
      <div className="shell working-area">
        {healthError && <ErrorBanner title="Cannot check backend mode" message="Start the backend and retry the connection."
          onRetry={() => void checkHealth()} />}
        <AnalysisForm key={formVersion} inputs={inputs} mode={mode} consent={consent} ready={ready} pending={pending}
          onConsent={value => { invalidate(); setConsent(value); }}
          onEdit={(field, value) => {
            invalidate();
            setConsent(false);
            setInputs(previous => ({ ...previous, [field]: value }));
          }}
          onSample={loadSample} onSubmit={() => void submit()} onClear={clearInputs} />
        {error && <ErrorBanner title="Comparison unavailable" message={error} onRetry={() => void submit()} disabled={!ready || pending} />}
        {pending ? <LoadingState /> : result ? <AnalysisReport result={result} onEdit={() => goToHeading('workspace-title')}
          onNew={clearInputs} /> : !error && <EmptyState />}
      </div>
    </main>
    <footer className="site-footer"><div className="shell footer-layout">
      <div><strong>SkillMatch AI</strong><p>Know your fit. Build your edge.</p></div>
      <div><p>Built with Java, Spring AI and Gemini</p><p>For career preparation. No hiring predictions.</p></div>
      <a className="button text-button" href="#top">Back to top <ArrowUp size={16} /></a>
    </div></footer>
  </>;
}
