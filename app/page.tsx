import { About, Contact, Education } from "@/components/AboutContact";
import { Letters } from "@/components/Letters";
import { Orbit } from "@/components/Orbit";
import { ProjectScene, type SceneProps } from "@/components/ProjectScene";
import { SectionRail } from "@/components/SectionRail";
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

const SECTIONS = [
  { id: "top", name: "Satyam" },
  ...SCENES.map(([slug]) => ({ id: slug as string, name: projects.find((p) => p.slug === slug)!.name })),
  { id: "ask", name: "Ask me" },
  { id: "about", name: "About" },
  { id: "education", name: "Education" },
  { id: "contact", name: "Hire me" },
];

const MACHINES = SECTIONS.slice(1, 1 + SCENES.length).map(({ id, name }) => ({ slug: id, name }));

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
      tech: l.tech,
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
      <SectionRail sections={SECTIONS} />
      <header className="hero" id="top">
        <Orbit machines={MACHINES} />
        <div className="words">
          <h1><Letters text={profile.name} /></h1>
          <p className="claim"><Letters text="I build AI that checks its own work." /></p>
          <p className="lead">Final-year AI and ML student at VIT Bhopal, looking for an AI Engineer role.</p>
          <div className="actions">
            <a className="btn primary" href="#projects">See the projects</a>
            <a className="btn" href="#ask">Ask about me</a>
          </div>
          <a className="resume" href="/resume.pdf" download="Satyam-Jaiswal-resume.pdf">Download resume</a>
        </div>
      </header>
      <main id="projects">
        {SCENES.map(([slug, layout]) => (
          <ProjectScene key={slug} {...scene(slug, layout)} />
        ))}
      </main>
      <section id="ask" className="ask wrap" aria-labelledby="ask-title">
        <h2 id="ask-title"><Letters text="Ask about me" /></h2>
        <p className="lead">
          Have a question? <a href={`mailto:${profile.email}`}>Email me</a>.
        </p>
      </section>
      <About />
      <Education />
      <Contact />
    </>
  );
}
