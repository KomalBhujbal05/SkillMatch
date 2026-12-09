export default function LoadingState() {
  return <section className="panel feedback loading" aria-busy="true">
    <p role="status">Comparing your resume with the job description…</p>
    <div className="skeleton" aria-hidden="true"><div /><div><span /><span /><span /></div></div>
  </section>;
}
