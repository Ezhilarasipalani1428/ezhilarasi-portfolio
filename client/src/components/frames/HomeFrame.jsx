import { memo } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import Reveal from '../Reveal.jsx';

function HomeFrame({ content, active, go, section }) {
  const { profile, sections } = content;
  const ticker = sections.map((s) => `${s.num} — ${s.label}`).join('  ·  ');

  return (
    <div className="home" style={{ '--accent': section.accent }}>
      <div className="home__top">
        <span>Portfolio — 01 / 08</span>
        <span className="home__status">
          <i />
          Open to internships
        </span>
      </div>

      <Reveal active={active}>
        <h1 className="home__name">Ezhilarasi</h1>
      </Reveal>

      <Reveal active={active} delay={0.06}>
        <svg className="home__squiggle" viewBox="0 0 120 12" fill="none" aria-hidden="true">
          <path
            d="M2 8c8-6 14-6 20 0s12 6 18 0 14-6 20 0 12 6 18 0 14-6 20 0"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </Reveal>

      <div className="home__line" />

      <Reveal active={active} delay={0.1}>
        <p className="home__role">
          Creative developer &amp; <em>Computer Science Engineering</em> student
        </p>
        <p className="home__intro">{profile.intro}</p>
      </Reveal>

      <Reveal active={active} delay={0.16}>
        <div className="home__actions">
          <button type="button" className="btn" onClick={() => go('projects')}>
            Explore portfolio <ArrowRight size={13} strokeWidth={2.2} />
          </button>
          <a
            className="link-inline"
            href={profile.links.github}
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ArrowUpRight size={11} />
          </a>
        </div>
      </Reveal>

      <Reveal active={active} delay={0.22}>
        <div className="home__stats">
          {profile.stats.map((stat) => (
            <div className="stat" key={stat.label}>
              <span className="stat__value">{stat.value}</span>
              <span className="stat__label">
                {stat.label} · {stat.note}
              </span>
            </div>
          ))}
        </div>
        <div className="home__ticker" aria-hidden="true">
          <span>
            {ticker}  ·  {ticker}
          </span>
        </div>
      </Reveal>
    </div>
  );
}

export default memo(HomeFrame);
