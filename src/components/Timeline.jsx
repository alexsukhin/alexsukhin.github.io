const entries = [
  {
    period: 'June 2026 – Present',
    title: 'Software Engineer',
    organization: 'Serac Technologies',
    points: [
      'Built search, document generation and Stripe payments for a planning platform with 500+ users, and made search and document generation faster',
      'Looked after event-driven data pipelines on AWS, raising data collection coverage to over 95%',
    ],
    skills: 'TypeScript, React, AWS Lambda, SQS, EventBridge, PostgreSQL',
  },
  {
    period: '2024 – 2028',
    title: 'BSc Computer Science with a Year in Industry',
    organization: "King's College London",
    description: 'High First so far (80%)',
  },
  {
    period: '2022 – 2024',
    title: 'A Levels',
    organization: 'Woodhouse College',
    description: 'A*AAA in Mathematics, Further Mathematics, Physics and Computer Science',
  },
];

export default function Timeline() {
  return (
    <section>
      <h2>Experience and education</h2>
      <ol className="timeline">
        {entries.map((entry) => (
          <li key={entry.organization}>
            <p className="small">{entry.period}</p>
            <h3>{entry.title}</h3>
            <p>{entry.organization}</p>
            {entry.description && <p className="small">{entry.description}</p>}
            {entry.points && (
              <ul className="small points">
                {entry.points.map((point) => <li key={point}>{point}</li>)}
              </ul>
            )}
            {entry.skills && <p className="small skills">{entry.skills}</p>}
          </li>
        ))}
      </ol>
    </section>
  );
}
