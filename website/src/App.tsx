import Header, { SITE_NAME } from './components/Header';
import Work from './pages/Work';
import ProjectPage from './pages/ProjectPage';
import About from './pages/About';
import { useAbout, useProjects } from './lib/content';
import { useRoute } from './lib/route';

export default function App() {
  const route = useRoute();
  const about = useAbout();
  const projects = useProjects();
  const key = route.tab === 'work' ? `work/${route.project ?? ''}` : route.tab;

  return (
    <div className="sheet">
      <Header route={route} about={about} />
      <main className="main" key={key}>
        {route.tab === 'work' && !route.project && <Work {...projects} />}
        {route.tab === 'work' && route.project && <ProjectPage slug={route.project} {...projects} />}
        {route.tab === 'about' && <About about={about} />}
      </main>
      <footer className="footer">
        <span>© {new Date().getFullYear()} {SITE_NAME}</span>
        {projects.demo && <span className="demo-badge" title="Placeholder content until Firebase is connected">demo content</span>}
      </footer>
    </div>
  );
}
