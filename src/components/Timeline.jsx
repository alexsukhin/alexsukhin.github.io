const entries = [
  {
    period: 'June 2026 – Present',
    title: 'Software Engineer',
    organization: 'Serac Technologies',
    points: [
      'Built data collection pipelines and open-data integrations for an API that automates property searches for conveyancers across 250 councils, and improved its accuracy',
      'Delivered map-based search, AI keyword search, CSV export and Stripe payment checks for a planning data platform',
      'Built monitoring for AWS pipelines covering 440 councils, cutting false alarms, speeding up dashboards up to 17×, and feeding AI coding agents that fix issues automatically',
    ],
    skills: 'TypeScript, Next.js, AWS Lambda, SQS, EventBridge, PostgreSQL, Puppeteer, Terraform',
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
