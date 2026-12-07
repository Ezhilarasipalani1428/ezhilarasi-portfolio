import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Reveal from '../Reveal.jsx';

/**
 * The meter next to each group is not a self-assigned proficiency score.
 * It counts how many of the documented projects actually use skills from
 * that group — a number the visitor can verify on the Projects frame.
 */
function groupUsage(group, projects) {
  const used = projects.filter((project) =>
    project.tech.some((tech) =>
      group.skills.some(
        (skill) =>
          tech.toLowerCase().includes(skill.toLowerCase()) ||
          skill.toLowerCase().includes(tech.toLowerCase())
      )
    )
  );
  return used.length;
}

function UsageMeter({ ratio }) {
  const reduce = useReducedMotion();
  return (
    <div className="skills__meter">
      <motion.i
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: Math.max(0.06, ratio) }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        style={{ width: '100%' }}
      />
    </div>
  );
}

function SkillsFrame({ content, active }) {
  const projects = content.projects;

  return (
    <div>
      <section className="sec">
        <p className="eyebrow">04 — Skills</p>
        <Reveal active={active}>
          <h2 className="display" style={{ fontSize: 29 }}>
            The toolkit
          </h2>
          <p className="body-copy" style={{ marginTop: 12 }}>
            Grouped by where I use them. The meter counts documented projects that rely on each group —
            not a self-assigned percentage.
          </p>
        </Reveal>
      </section>

      <section className="sec" style={{ paddingTop: 2 }}>
        {content.skillGroups.map((group, index) => {
          const usage = groupUsage(group, projects);
          return (
            <Reveal active={active} delay={Math.min(index * 0.04, 0.2)} key={group.id}>
              <div className="skills__group">
                <div className="skills__head">
                  <h3 className="skills__name">{group.name}</h3>
                  <span className="skills__count">
                    {group.skills.length} skill{group.skills.length === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="skills__blurb">{group.blurb}</p>
                <div className="tag-row">
                  {group.skills.map((skill) => (
                    <span className="tag" key={skill}>
                      {skill}
                    </span>
                  ))}
                </div>
                <div className="skills__focus">
                  <UsageMeter ratio={usage / Math.max(1, projects.length)} />
                  <span>
                    {usage} of {projects.length} builds
                  </span>
                </div>
              </div>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}

export default memo(SkillsFrame);
