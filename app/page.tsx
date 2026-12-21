import { About, Contact } from "@/components/AboutContact";
import { HeroMachine } from "@/components/Machine";
import { ProjectScene, type SceneProps } from "@/components/ProjectScene";
import { profile } from "@/content/profile";
import { codeUrl, projects } from "@/content/projects";

const SCENES: [SceneProps["slug"], SceneProps["layout"]][] = [
  ["tripmate", "left"],
  ["tubetutor", "right"],
  ["verity", "top"],
  ["interviewprepai", "left"],
  ["educonnect", "right"],
  ["eventora", "top"],
];

function scene(slug: SceneProps["slug"], layout: SceneProps["layout"]): SceneProps {
  const project = projects.find((p) => p.slug === slug)!;
  return {
    slug,
    layout,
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
      <div className="hero-track">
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
      </div>
      <main id="projects">
        {SCENES.map(([slug, layout]) => (
          <ProjectScene key={slug} {...scene(slug, layout)} />
        ))}
      </main>
      <section id="ask" className="ask wrap" aria-labelledby="ask-title">
        <h2 id="ask-title">Ask about me</h2>
        <p className="lead">
          Have a question? <a href={`mailto:${profile.email}`}>Email me</a>.
        </p>
      </section>
      <About />
      <Contact />
    </>
  );
}
