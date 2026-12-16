const projects = [
  {
    title: 'GreenBrick',
    award: 'Winner, HackLondon 2026',
    description: 'Weighs up the cost and benefit of making a home more energy efficient.',
    skills: 'Python, JavaScript, FastAPI',
    link: 'https://github.com/alexsukhin/GreenBrick-hacklondon26',
  },
  {
    title: 'GreenField',
    award: 'Winner, HackSussex 2026',
    description: 'IoT platform that calculates exactly how much water a crop needs.',
    skills: 'Python, JavaScript, FastAPI, Arduino',
    link: 'https://github.com/alexsukhin/hacksussex2026',
  },
  {
    title: 'JabRef',
    award: 'Open-source, 2025',
    description: 'Added a tabbed Cleanup Entries screen to the open-source reference manager.',
    skills: 'Java, Git',
    link: 'https://github.com/JabRef/jabref/pull/13852',
  },
];

export default function Projects() {
  return (
    <section id="projects">
      <h2>Projects</h2>
      {projects.map((project) => (
        <a key={project.title} className="project" href={project.link} target="_blank" rel="noopener noreferrer">
          <h3>
            {project.title} <span>{project.award}</span>
          </h3>
          <p>{project.description}</p>
          <p className="small">{project.skills}</p>
        </a>
      ))}
    </section>
  );
}
