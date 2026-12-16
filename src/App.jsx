import Navigation from './components/Navigation.jsx';
import Profile from './components/Profile.jsx';
import Timeline from './components/Timeline.jsx';
import Projects from './components/Projects.jsx';
import Footer from './components/Footer.jsx';

export default function App() {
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
