import { memo } from 'react';
import Reveal from '../Reveal.jsx';

function ExperienceFrame({ content, active }) {
  return (
    <div>
      <section className="sec">
        <p className="eyebrow">06 — Experience</p>
        <Reveal active={active}>
          <h2 className="display" style={{ fontSize: 29 }}>
            Practical experience
          </h2>
          <p className="note" style={{ marginTop: 14 }}>
            {content.experienceNote}
          </p>
        </Reveal>
      </section>

      <section className="sec" style={{ paddingTop: 2 }}>
        {content.experience.map((item, index) => (
          <Reveal active={active} delay={index * 0.06} key={item.id}>
            <article className="exp">
              <div className="exp__top">
                <h3 className="exp__org">{item.organisation}</h3>
                <span className="exp__period">{item.period}</span>
              </div>
              <p className="exp__role">
                {item.role} · {item.type}
              </p>
              <p className="exp__summary">{item.summary}</p>
              <ul className="exp__points">
                {item.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="sec">
        <p className="eyebrow">What I bring to a team</p>
        <div className="mini-grid">
          <div className="mini">
            <span className="mini__label">Strength</span>
            <div className="mini__item">Reading an unfamiliar codebase and asking the right questions early.</div>
          </div>
          <div className="mini">
            <span className="mini__label">Working style</span>
            <div className="mini__item">
              Small, verifiable steps. Ship something that runs, then improve it.
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(ExperienceFrame);
