import Timeline from './Timeline.jsx';

export default function Education() {
  const timelineData = [
    {
      title: 'BSc Computer Science with a Year in Industry',
      organization: "King's College London",
      period: '2024 – 2028',
      description: 'Currently on placement year',
    },
    {
      title: 'A Levels',
      organization: 'Woodhouse College',
      period: '2022 – 2024',
      description: 'A*AAA in Mathematics, Further Mathematics, Physics and Computer Science',
    },
  ];

  return (
    <section className="mt-12" id="education">
      <h2 className="text-2xl font-bold mb-4 tracking-tight">Education</h2>
      <div className="space-y-4">
        {timelineData.map((item) => (
          <div key={item.organization} className="card">
            <Timeline items={[item]} />
          </div>
        ))}
      </div>
    </section>
  );
}