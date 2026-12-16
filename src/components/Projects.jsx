import { useState } from 'react';
import ProjectMedia from './ProjectMedia.jsx';
import { projects } from '../data/projects.js';

const FIRST = 6;

export default function Projects() {
  const [all, setAll] = useState(false);
  const shown = all ? projects : projects.slice(0, FIRST);

  return (
    <section id="projects">
      <h2>Projects</h2>
      <ol className="projects">
        {shown.map((project) => (
          <li key={project.id}>
            <p className="small">
              {project.date}
              {project.team && <span> · {project.team}</span>}
            </p>
            <article className="project">
              <ProjectMedia project={project} />
              <div className="project-text">
                <p className="small award">{project.award}</p>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <p className="small skills">{project.skills}</p>
                <div className="project-links">
                  {project.demo && (
                    <a className="try" href={project.demo} target="_blank" rel="noopener noreferrer" aria-label={`Try ${project.title}`}>
                      Try it
                    </a>
                  )}
                  <a href={project.code} target="_blank" rel="noopener noreferrer" aria-label={`Code for ${project.title}`}>
                    See the code
                  </a>
                  {project.note && <span className="small">{project.note}</span>}
                </div>
              </div>
            </article>
          </li>
        ))}
      </ol>
      {shown.length < projects.length && (
        <button type="button" className="more" onClick={() => setAll(true)}>
          Show all {projects.length} projects
        </button>
      )}
    </section>
  );
}
