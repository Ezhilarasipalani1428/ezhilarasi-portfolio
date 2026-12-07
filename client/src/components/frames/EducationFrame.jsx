import { memo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import Reveal from '../Reveal.jsx';

/** CGPA shown as a calm, honest bar (9.4 of 10.0) — no invented percentages. */
function GpaBar({ value, max = 10 }) {
  const reduce = useReducedMotion();
  const ratio = Math.min(1, Math.max(0, value / max));
  return (
    <div>
      <div className="gpa-bar">
        <motion.i
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={{ scaleX: ratio }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          style={{ width: '100%' }}
        />
      </div>
      <div className="gpa-scale">
        <span>0.0</span>
        <span>10.0</span>
      </div>
    </div>
  );
}

function EducationFrame({ content, active }) {
  return (
    <div>
      <section className="sec">
        <p className="eyebrow">03 — Education</p>
        <Reveal active={active}>
          <h2 className="display" style={{ fontSize: 30 }}>
            Academic record
          </h2>
          <p className="body-copy" style={{ marginTop: 12 }}>
            Documented, verifiable numbers. No rounding up.
          </p>
        </Reveal>
      </section>

      <section className="sec" style={{ paddingTop: 4 }}>
        {content.education.map((item, index) => (
          <Reveal active={active} delay={index * 0.06} key={item.id}>
            <article className={`edu ${index === 0 ? 'edu--first' : ''}`}>
              <div className="edu__head">
                <span className="edu__period">{item.period}</span>
                <span className="edu__period">{item.scoreLabel}</span>
              </div>
              <h3 className="edu__school">{item.institution}</h3>
              <p className="edu__degree">{item.degree}</p>

              <div className="edu__score">
                <b>{item.score}</b>
                <span>{item.scoreLabel}</span>
              </div>

              {index === 0 ? <GpaBar value={9.4} /> : null}

              <ul className="edu__list" style={{ marginTop: 12 }}>
                {item.highlights.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </section>

      <section className="sec">
        <p className="eyebrow">Coursework</p>
        <div className="tag-row">
          {['Data Structures & Algorithms', 'Object-Oriented Programming', 'Databases', 'Computer Science Core'].map(
            (topic) => (
              <span className="tag" key={topic}>
                {topic}
              </span>
            )
          )}
        </div>
      </section>
    </div>
  );
}

export default memo(EducationFrame);
