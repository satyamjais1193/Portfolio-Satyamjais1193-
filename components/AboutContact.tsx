import { Ask } from "@/components/Ask";
import { ContactForm } from "@/components/ContactForm";
import { CopyEmail } from "@/components/CopyEmail";
import { CountUp } from "@/components/CountUp";
import { Letters } from "@/components/Letters";
import { aboutLead, badges, coreSubjects, education, scores } from "@/content/about";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { practice, projectQuestions, starters } from "@/content/starters";

// where each section of the notes lives on the page
const PLACES = [
  ...projects.map((p) => ({ name: p.name, href: `#${p.slug}`, slug: p.slug })),
  { name: "Availability", href: "#about" },
  { name: "Skills", href: "#skills" },
  ...["Problem solving", "Achievements"].map((n) => ({ name: n, href: "#achievements" })),
  { name: "Education", href: "#education" },
  { name: "Contact", href: "#contact" },
];

const WIDGETS = projectQuestions.map(({ slug, question }) => ({ slug, question, name: projects.find((p) => p.slug === slug)!.name }));

export function AskSection() {
  return (
    <section id="ask" className="ask wrap" aria-labelledby="ask-title">
      <div className="ask-words">
        <h2 id="ask-title"><Letters text="Ask about me" /></h2>
        <p className="lead" data-rise="">An AI that answers from my notes, names its source and says so when it doesn&apos;t know.</p>
        <p data-rise="">Hiring? Paste the job description. It lists what my projects cover and what they don&apos;t.</p>
      </div>
      <div className="ask-panel" data-rise="">
        <Ask starters={starters} projects={WIDGETS} practice={practice.question} places={PLACES} email={profile.email} />
      </div>
    </section>
  );
}

export function About() {
  return (
    <section id="about" className="about wrap" aria-labelledby="about-title">
      <h2 id="about-title"><Letters text="About" /></h2>
      <p className="story">
        {aboutLead.split(" ").map((w, i, all) => (
          <span key={i} style={{ "--n": i / all.length } as React.CSSProperties}>{w} </span>
        ))}
      </p>
      <p className="lead" data-rise="">{profile.availability} {profile.location}</p>
      <p className="core" data-rise="">Core subjects: {coreSubjects}.</p>
    </section>
  );
}

function Medal({ days, year, big }: { days: number; year: string; big?: boolean }) {
  return (
    <li className={`medal ${big ? "big" : ""}`} data-rise="">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle className="rim" cx="60" cy="60" r="56" />
        <circle className="notch" cx="60" cy="60" r="49" pathLength={days} />
        <circle className="face" cx="60" cy="60" r="41" />
        <text x="60" y="61" textAnchor="middle" dominantBaseline="middle">{days}</text>
      </svg>
      <p>
        <strong>{days} Days Badge</strong>
        <span>{year}</span>
      </p>
    </li>
  );
}

export function Achievements() {
  const [first, ...rest] = badges;
  return (
    <section id="achievements" className="achievements wrap" aria-labelledby="achievements-title">
      <h2 id="achievements-title"><Letters text="Achievements" /></h2>
      <p className="lead" data-rise="">Problem solving, as of December 2026.</p>
      <dl className="scores">
        {scores.map((s) => (
          <div key={s.label} className="glow" data-rise="">
            <dd className="number"><CountUp value={s.value} after={s.after} /></dd>
            <dt>{s.label}</dt>
            <dd>{s.note}</dd>
          </div>
        ))}
      </dl>
      <div className="medals">
        <ul>
          <Medal {...first} big />
        </ul>
        <div>
          <h3 data-rise="">LeetCode badges</h3>
          <ul>
            {rest.map((b) => (
              <Medal key={b.year + b.days} {...b} />
            ))}
          </ul>
          <p data-rise=""><a href={profile.links.leetcode} target="_blank" rel="noreferrer">See them on LeetCode</a></p>
        </div>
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
          <li key={e.level} className="glow" data-rise="">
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
      <div className="contact-words">
      <h2 id="contact-title"><Letters text="Have a role or an idea for me?" /></h2>
      <p className="lead" data-rise="">I&apos;m looking for AI Engineer and SDE roles, and I&apos;m happy to help build AI ideas too. Tell me what you have in mind.</p>
      <p className="email" data-rise="">
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </p>
      <div className="actions" data-rise="">
        <a className="btn primary" href="/resume.pdf" download="Satyam-Jaiswal-resume.pdf">
          Download resume
        </a>
        <CopyEmail email={profile.email} />
      </div>
      <ul data-rise="">
        {links.map(([label, href]) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noreferrer">{label}</a>
          </li>
        ))}
      </ul>
      </div>
      <ContactForm email={profile.email} />
    </footer>
  );
}
