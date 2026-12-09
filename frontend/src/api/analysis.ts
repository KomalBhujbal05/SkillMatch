import type { AnalysisRequest, AnalysisResponse, Mode } from '../types/analysis';

export async function getMode(signal: AbortSignal): Promise<Mode> {
  const response = await fetch('/api/health', { signal, cache: 'no-store' });
  if (!response.ok) throw new Error('The backend is unavailable.');
  const { mode } = await response.json();
  if (mode !== 'demo' && mode !== 'live') throw new Error('The backend mode could not be verified.');
  return mode;
}

export async function analyze(input: AnalysisRequest, controller: AbortController): Promise<AnalysisResponse> {
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, 60_000);

  try {
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
      signal: controller.signal,
    });
    const body = await response.json().catch(() => null);
    if (!response.ok || !body) {
      throw new Error(body?.message ?? 'The backend could not complete the comparison. Check that it is running and try again.');
    }
    return body;
  } catch (error) {
    if (timedOut) throw new Error('The comparison timed out. Try again or shorten the text.');
    if (error instanceof TypeError) throw new Error('Could not reach the backend. Check that it is running and try again.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
