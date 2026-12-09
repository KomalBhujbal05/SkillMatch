export default function CoverageRing({ score }: { score: number | null }) {
  return <div className="coverage-ring" role="img" aria-label={score === null ? 'Not enough evidence to calculate coverage' : `${score}% coverage`}>
    <svg viewBox="0 0 150 150" aria-hidden="true">
      <circle className="ring-track" cx="75" cy="75" r="64" />
      {score !== null && score > 0 && <circle className="ring-fill" cx="75" cy="75" r="64" pathLength="100"
        strokeDasharray={`${score} 100`} transform="rotate(-90 75 75)" />}
    </svg>
    <span aria-hidden="true">{score === null ? '—' : <>{score}<small>%</small></>}</span>
  </div>;
}
