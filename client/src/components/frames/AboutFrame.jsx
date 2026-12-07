import { memo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import Reveal from '../Reveal.jsx';

function AboutFrame({ content, active }) {
  const { profile } = content;

  return (
    <div>
      <section className="sec">
        <p className="eyebrow">02 — About me</p>
        <Reveal active={active}>
          <p className="about__quote serif">
            I am a computer science student who likes the part where the idea <em>actually works</em>.
          </p>
        </Reveal>

        <Reveal active={active} delay={0.06} className="about__copy">
          <p>
            I am in my Computer Science Engineering degree at Panimalar Engineering College, holding a CGPA
            of 9.4 out of 10.0. My interest sits where software development meets artificial
            intelligence: I like building systems that read real material, reason about it, and return
            something a person can actually use.
          </p>
          <p>
            Most of what I know came from shipping small products end to end — a retrieval pipeline, an
            agent workflow, a support agent — rather than from watching them get built. Alongside that I
            keep a steady algorithm practice: over 100 LeetCode problems solved so far, because clean
            reasoning shows up everywhere else in engineering.
          </p>
        </Reveal>
      </section>

      <section className="sec">
        <p className="eyebrow">How I work</p>
        {profile.principles.map((item, index) => (
          <Reveal active={active} delay={index * 0.05} key={item.title}>
            <div className="principle">
              <span className="principle__num">{String(index + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="principle__title">{item.title}</h3>
                <p className="principle__body">{item.body}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      <section className="sec">
        <p className="eyebrow">Where I am heading</p>
        {profile.goals.map((goal, index) => (
          <Reveal active={active} delay={index * 0.05} key={goal}>
            <p className="goal">
              <ArrowUpRight className="goal__arrow" size={12} />
              <span>{goal}</span>
            </p>
          </Reveal>
        ))}

        <div className="mini-grid">
          <div className="mini">
            <span className="mini__label">Soft skills</span>
            {profile.softSkills.map((skill) => (
              <div className="mini__item" key={skill}>
                {skill}
              </div>
            ))}
          </div>
          <div className="mini">
            <span className="mini__label">Languages</span>
            {profile.languages.map((language) => (
              <div className="mini__item" key={language.name}>
                {language.name}
                <br />
                <span style={{ opacity: 0.6 }}>{language.level}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

export default memo(AboutFrame);
