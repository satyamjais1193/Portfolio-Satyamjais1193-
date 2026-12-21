import { HeroMachine } from "@/components/Machine";
import { ProjectScene, type SceneProps } from "@/components/ProjectScene";
import { codeUrl, projects } from "@/content/projects";

function scene(slug: SceneProps["slug"]): SceneProps {
  const project = projects.find((p) => p.slug === slug)!;
  return {
    slug,
    name: project.name,
    kind: project.kind,
    summary: project.summary,
    stack: project.stack,
    problem: project.hardestProblem ?? null,
    repo: project.repo,
    live: project.live,
    layers: project.layers.map((l) => ({
      id: l.id,
      name: l.name,
      line: l.line,
      url: codeUrl(project, l),
      where: `${l.file.split("/").pop()}, lines ${l.lines[0]} to ${l.lines[1]}`,
      check: !!l.check,
    })),
  };
}

export default function Home() {
  return (
    <>
      <div className="studio proof">
        <header className="wrap">
          <nav className="site-nav" aria-label="Sections">
            <ul>
              <li><a href="#projects">Projects</a></li>
              <li><a href="#about">About</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>
        </header>
        <div className="wrap hero">
          <h1>Satyam Jaiswal</h1>
          <div className="words">
            <p className="claim">I build AI that checks its own work.</p>
            <div className="actions">
              <a className="btn primary" href="#projects">See the projects</a>
              <a className="btn" href="#ask">Ask about me</a>
            </div>
          </div>
          <HeroMachine className="sheet" />
        </div>
      </div>
      <main id="projects">
        <ProjectScene {...scene("tripmate")} />
      </main>
    </>
  );
}
