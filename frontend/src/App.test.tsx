import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import App from './App';
import { sample } from './data/sample';
import type { AnalysisResponse } from './types/analysis';

const fixture: AnalysisResponse = {
  mode: 'demo', targetRole: sample.targetRole, summary: 'Fictional comparison.',
  coverage: { score: 50, requiredTotal: 2, matched: 1, partial: 0, notEvidenced: 1 },
  requirements: [
    { name: 'Java', importance: 'REQUIRED', status: 'MATCHED', jdEvidence: 'Java', resumeEvidence: 'Java', nextAction: 'Review Java.' },
    { name: 'Docker', importance: 'REQUIRED', status: 'NOT_EVIDENCED', jdEvidence: 'Docker', resumeEvidence: null, nextAction: 'Build an image.' },
  ],
  learningPlan: [], resumeSuggestions: [], interviewQuestions: [], disclaimer: 'Fictional comparison only.',
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('analysis workspace', () => {
  it('loads the example and only enables the synthetic inputs in demo mode', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => json({ mode: 'demo' })));
    render(<App />);
    const submit = await screen.findByRole('button', { name: 'Analyze fictional sample' }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Try an example' }));
    const resume = screen.getByRole('textbox', { name: 'Resume' }) as HTMLTextAreaElement;
    expect(resume.value).toBe(sample.resumeText);
    expect((screen.getByRole('button', { name: 'Analyze fictional sample' }) as HTMLButtonElement).disabled).toBe(false);
    fireEvent.change(resume, { target: { value: 'short' } });
    expect(resume.getAttribute('aria-invalid')).toBe('true');
    expect(submit.disabled).toBe(true);
  });

  it('shows pending, handles failure, retries and filters visible results', async () => {
    let finish: (response: Response) => void = () => undefined;
    const first = new Promise<Response>(resolve => { finish = resolve; });
    const fetchMock = vi.fn().mockResolvedValueOnce(json({ mode: 'demo' })).mockReturnValueOnce(first)
      .mockResolvedValueOnce(json(fixture));
    vi.stubGlobal('fetch', fetchMock);
    render(<App />);
    await screen.findByRole('button', { name: 'Analyze fictional sample' });
    fireEvent.click(screen.getByRole('button', { name: 'Use sample' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze fictional sample|Comparing…|Analyze my resume/ }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze fictional sample|Comparing…|Analyze my resume/ }));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('status').textContent).toMatch(/Comparing/);
    finish(json({ message: 'Try later.' }, 429));
    expect((await screen.findByRole('alert')).textContent).toContain('Try later.');
    expect((screen.getByRole('textbox', { name: 'Resume' }) as HTMLTextAreaElement).value).toBe(sample.resumeText);
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    const report = await screen.findByRole('article');
    expect(within(report).getByRole('img', { name: '50% coverage' })).toBeTruthy();
    fireEvent.click(within(report).getByRole('tab', { name: /Not evidenced/ }));
    const panel = within(report).getByRole('tabpanel');
    expect(within(panel).getByRole('rowheader', { name: /Docker/ })).toBeTruthy();
    expect(within(panel).queryByText('Java')).toBeNull();
  });

  it('requires live consent and ignores old results when the documents change', async () => {
    let finish: (response: Response) => void = () => undefined;
    const fetchMock = vi.fn().mockResolvedValueOnce(json({ mode: 'live' })).mockReturnValueOnce(
      new Promise<Response>(resolve => { finish = resolve; }),
    );
    vi.stubGlobal('fetch', fetchMock);
    render(<App />);
    await screen.findByRole('checkbox');
    const submit = screen.getByRole('button', { name: 'Analyze my resume' }) as HTMLButtonElement;
    fireEvent.click(screen.getByRole('button', { name: 'Use sample' }));
    expect(submit.disabled).toBe(true);
    fireEvent.click(screen.getByRole('checkbox'));
    fireEvent.click(screen.getByRole('button', { name: /Analyze fictional sample|Comparing…|Analyze my resume/ }));
    const [, options] = fetchMock.mock.calls[1];
    fireEvent.change(screen.getByRole('textbox', { name: 'Resume' }), { target: { value: 'replacement text' } });
    expect(options.signal.aborted).toBe(true);
    finish(json({ ...fixture, mode: 'live' }));
    await waitFor(() => expect(screen.queryByRole('article')).toBeNull());
  });
});
