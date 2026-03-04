function ResultCard({ analysis }) {
  if (!analysis) return null;

  return (
    <div className="card result-card">
      <h3>Resume Analysis</h3>
      <p><strong>Summary:</strong> {analysis.summary}</p>
      <p><strong>Experience (years):</strong> {analysis.experience_years_estimate ?? 'N/A'}</p>
      <p><strong>Skills:</strong> {analysis.skills && analysis.skills.length ? analysis.skills.join(', ') : 'N/A'}</p>
      <div>
        <strong>Suggestions:</strong>
        <ul>
          {(analysis.suggestions || []).map((s, i) => <li key={i}>{s}</li>)}
        </ul>
      </div>
    </div>
  );
}

export default ResultCard;