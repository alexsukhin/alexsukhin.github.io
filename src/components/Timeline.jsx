const entries = [
  {
    period: 'June 2026 – Present',
    title: 'Software Engineer',
    organization: 'Serac Group',
    description: 'Full-stack software development',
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
          </li>
        ))}
      </ol>
    </section>
  );
}
