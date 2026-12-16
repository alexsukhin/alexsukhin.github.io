import { useState } from 'react';
import { projects } from '../data/projects.js';

const FIRST = 6;

export default function Projects() {
  const [all, setAll] = useState(false);
  const shown = all ? projects : projects.slice(0, FIRST);

  return (
    <section id="projects">
      <h2>Projects</h2>
      <div className="projects">
        {shown.map((project) => (
          <article key={project.title} className="project">
            {project.image && <img src={project.image} alt="" loading="lazy" />}
            <p className="small award">{project.award}</p>
            <h3>
              <a href={project.link} target="_blank" rel="noopener noreferrer">{project.title}</a>
            </h3>
            <p>{project.description}</p>
            <div className="project-foot small">
              <span>{project.skills}</span>
              {project.demo && (
                <a href={project.demo} target="_blank" rel="noopener noreferrer">Watch demo</a>
              )}
            </div>
          </article>
        ))}
      </div>
      {shown.length < projects.length && (
        <button type="button" className="more" onClick={() => setAll(true)}>
          Show all {projects.length} projects
        </button>
      )}
    </section>
  );
}
