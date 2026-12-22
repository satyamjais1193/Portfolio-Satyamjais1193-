import { Letters } from "@/components/Letters";
import { skillSets } from "@/content/skills";

/**
 * Seven ruled rows of skills, each ending in the projects that use them.
 * Pointing at a skill lights its projects; pointing at or tabbing to a
 * project lights its skills. All of that is CSS, matched on data-in.
 */
export function Skills() {
  return (
    <section id="skills" className="skillset wrap" aria-labelledby="skills-title">
      <h2 id="skills-title"><Letters text="Skills and tools" /></h2>
      <p className="lead" data-rise="">What I build with, and the projects where you can see it at work.</p>
      <div className="sets">
        {skillSets.map((set) => (
          <div key={set.id} className="set glow" data-rise="">
            <div className="about-set">
              <h3 id={`skills-${set.id}`}>{set.name}</h3>
              <p>{set.note}</p>
            </div>
            <div>
              <ul className="names" aria-labelledby={`skills-${set.id}`}>
                {set.skills.map((s) => (
                  <li key={s.name} data-in={s.projects.join(" ")}>{s.name}</li>
                ))}
              </ul>
              {set.projects.length > 0 && (
                <div className="used">
                  <span id={`used-${set.id}`}>Used in</span>
                  <ul aria-labelledby={`used-${set.id}`}>
                    {set.projects.map((p) => (
                      <li key={p.slug}>
                        <a href={`#${p.slug}`} data-to={p.slug}>{p.name}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
