import { useEffect } from 'react';
import Navigation from './components/Navigation.jsx';
import Profile from './components/Profile.jsx';
import Timeline from './components/Timeline.jsx';
import Projects from './components/Projects.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
  // The browser looks for #projects before React has drawn it, so go there once it exists.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <div className="page">
      <Navigation />
      <main>
        <Profile />
        <div className="columns">
          <Timeline />
          <Projects />
        </div>
      </main>
      <Footer />
    </div>
  );
}
