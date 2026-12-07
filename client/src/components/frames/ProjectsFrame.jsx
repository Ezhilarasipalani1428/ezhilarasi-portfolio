import { memo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, Plus } from 'lucide-react';
import Reveal from '../Reveal.jsx';

function ProjectsFrame({ content, active }) {
  const [openId, setOpenId] = useState(content.projects[0]?.id ?? null);
  const reduce = useReducedMotion();

  return (
    <div>
      <section className="sec">
        <p className="eyebrow">05 — Projects</p>
        <Reveal active={active}>
          <h2 className="display" style={{ fontSize: 29 }}>
            Things I have built
          </h2>
          <p className="body-copy" style={{ marginTop: 12 }}>
            Three LLM-powered applications, each built end to end. Open one to read the details.
          </p>
        </Reveal>
      </section>

      <section className="sec" style={{ paddingTop: 2 }}>
        {content.projects.map((project, index) => {
          const isOpen = openId === project.id;
          return (
            <Reveal active={active} delay={Math.min(index * 0.05, 0.2)} key={project.id}>
              <article className={`proj ${isOpen ? 'is-open' : ''}`}>
                <button
                  type="button"
                  className="proj__head"
                  onClick={() => setOpenId(isOpen ? null : project.id)}
                  aria-expanded={isOpen}
                >
                  <span className="proj__idx">{String(index + 1).padStart(2, '0')}</span>
                  <span className="proj__titles">
                    <span className="proj__kicker">{project.kicker}</span>
                    <span className="proj__title">{project.title}</span>
                  </span>
                  <span className="proj__chev">
                    <Plus size={11} />
                  </span>
                </button>

                <p className="proj__summary" style={{ paddingLeft: 22 }}>
                  {project.summary}
                </p>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      key="body"
                      initial={reduce ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={reduce ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div className="proj__body">
                        <p className="proj__desc">{project.description}</p>
                        <ul className="proj__features">
                          {project.features.map((feature) => (
                            <li key={feature}>{feature}</li>
                          ))}
                        </ul>
                        <div className="proj__foot">
                          <div className="tag-row">
                            {project.tech.map((tech) => (
                              <span className="tag" key={tech}>
                                {tech}
                              </span>
                            ))}
                          </div>
                          <div className="proj__links">
                            {project.links?.repo ? (
                              <a
                                className="link-inline"
                                href={project.links.repo}
                                target="_blank"
                                rel="noreferrer"
                              >
                                GitHub <ArrowUpRight size={11} />
                              </a>
                            ) : null}
                            {project.links?.demo ? (
                              <a
                                className="link-inline"
                                href={project.links.demo}
                                target="_blank"
                                rel="noreferrer"
                              >
                                Live demo <ArrowUpRight size={11} />
                              </a>
                            ) : (
                              <span className="proj__pending">No public demo yet</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </article>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}

export default memo(ProjectsFrame);
