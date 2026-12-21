import { CopyEmail } from "@/components/CopyEmail";
import { Letters } from "@/components/Letters";
import { coreSubjects, education, problemSolving, skillGroups } from "@/content/about";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";

const name = (slug: string) => projects.find((p) => p.slug === slug)!.name;

export function About() {
  return (
    <section id="about" className="about wrap" aria-labelledby="about-title">
      <header>
        <h2 id="about-title"><Letters text="About" /></h2>
        <p className="lead">{profile.availability}</p>
        <p>{profile.location}</p>
      </header>
      <dl className="skills">
        {skillGroups.map((g) => (
          <div key={g.use}>
            <dt>{g.use}</dt>
            <dd>{g.skills}</dd>
            <dd className="shown-in">
              {g.proof.map((slug) => (
                <a key={slug} href={`#${slug}`}>{name(slug)}</a>
              ))}
            </dd>
          </div>
        ))}
      </dl>
      <div className="solving">
        <h3>Problem solving, as of {problemSolving.asOf}</h3>
        <p>{problemSolving.leetcode}</p>
        <p>{problemSolving.geeksforgeeks}</p>
        <p>{problemSolving.jee}</p>
        <p className="core">Also: {coreSubjects}.</p>
      </div>
    </section>
  );
}

export function Education() {
  return (
    <section id="education" className="education wrap" aria-labelledby="education-title">
      <h2 id="education-title"><Letters text="Education" /></h2>
      <ol>
        {education.map((e) => (
          <li key={e.level}>
            <p className="years">{e.years}</p>
            <div>
              <h3>{e.level}</h3>
              <p>{e.place}</p>
              {e.note && <p>{e.note}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function Contact() {
  const links = [
    ["GitHub", profile.links.github],
    ["LinkedIn", profile.links.linkedin],
    ["LeetCode", profile.links.leetcode],
    ["Codolio", profile.links.codolio],
  ];
  return (
    <footer id="contact" className="contact wrap" aria-labelledby="contact-title">
      <h2 id="contact-title"><Letters text="Hire me" /></h2>
      <p className="email">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </p>
      <div className="actions">
        <a className="btn primary" href="/resume.pdf" download="Satyam-Jaiswal-resume.pdf">
          Download resume
        </a>
        <CopyEmail email={profile.email} />
      </div>
      <ul>
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noreferrer">{label}</a>
          </li>
        ))}
      </ul>
    </footer>
  );
}
