import { About, Achievements, AskSection, Contact, Education } from "@/components/AboutContact";
import { Letters } from "@/components/Letters";
import { Orbit } from "@/components/Orbit";
import { ProjectScene, type SceneProps } from "@/components/ProjectScene";
import { Motion } from "@/components/Motion";
import { Skills } from "@/components/Skills";
import { SectionRail } from "@/components/SectionRail";
import { profile } from "@/content/profile";
import { codeUrl, projects } from "@/content/projects";

const SCENES: [SceneProps["slug"], SceneProps["layout"]][] = [
  ["tripmate", "left"],
  ["tubetutor", "right"],
  ["verity", "left"],
  ["interviewprepai", "left"],
  ["educonnect", "right"],
  ["eventora", "left"],
];

const SECTIONS = [
  { id: "top", name: "Satyam" },
  ...SCENES.map(([slug]) => ({ id: slug as string, name: projects.find((p) => p.slug === slug)!.name })),
  { id: "skills", name: "Skills" },
  { id: "achievements", name: "Achievements" },
  { id: "education", name: "Education" },
  { id: "about", name: "About" },
  { id: "ask", name: "Ask me" },
  { id: "contact", name: "Hire me" },
];

const MACHINES = SECTIONS.slice(1, 1 + SCENES.length).map(({ id, name }) => ({
  slug: id,
  name,
  stack: projects.find((p) => p.slug === id)!.stack,
}));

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
      <Motion />
      <SectionRail sections={SECTIONS} />
      <header className="hero" id="top">
        <Orbit machines={MACHINES} />
        <div className="words">
          <h1><Letters text={profile.name} /></h1>
          <p className="claim"><Letters text={`I build ${profile.claim}.`} /></p>
          <p className="lead">Final-year AI and ML student at VIT Bhopal, open to AI Engineer roles.</p>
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
      <Skills />
      <Achievements />
      <Education />
      <About />
      <AskSection />
      <Contact />
    </>
  );
}
