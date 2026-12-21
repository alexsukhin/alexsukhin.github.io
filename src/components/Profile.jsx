import Jellyfish from './Jellyfish.jsx';
import photo from '../assets/alex.jpg';

export default function Profile() {
  return (
    <section className="hero" id="about">
      <div className="hero-text">
        <div className="name">
          <img src={photo} alt="Alexander Sukhin" width="336" height="336" />
          <h1>Alexander Sukhin</h1>
        </div>
        <p className="role">Computer Science student and software engineer</p>
        <p>
          I'm studying at King's College London, currently on my placement year at Serac Technologies. I build
          full-stack web apps and contribute to open-source.
        </p>
        <div className="links">
          <a href="/Alexander-Sukhin-CV.pdf" target="_blank" rel="noopener noreferrer">CV</a>
          <a href="https://github.com/alexsukhin" target="_blank" rel="noopener noreferrer">GitHub</a>
          <a href="https://www.linkedin.com/in/alexander-s-55630822a/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a href="mailto:alex.sukhin@gmail.com">alex.sukhin@gmail.com</a>
        </div>
      </div>
      <Jellyfish />
    </section>
  );
}
