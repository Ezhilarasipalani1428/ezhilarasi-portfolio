import { memo, useMemo, useState } from 'react';
import Reveal from '../Reveal.jsx';

function AchievementsFrame({ content, active }) {
  const categories = useMemo(() => {
    const set = ['All'];
    content.achievements.forEach((item) => {
      if (!set.includes(item.category)) set.push(item.category);
    });
    return set;
  }, [content.achievements]);

  const [filter, setFilter] = useState('All');
  const visible =
    filter === 'All'
      ? content.achievements
      : content.achievements.filter((item) => item.category === filter);

  return (
    <div>
      <section className="sec">
        <p className="eyebrow">07 — Achievements</p>
        <Reveal active={active}>
          <h2 className="display" style={{ fontSize: 29 }}>
            Receipts
          </h2>
          <p className="body-copy" style={{ marginTop: 12 }}>
            Certifications, academic results and consistent coding practice.
          </p>
        </Reveal>
      </section>

      <section className="sec" style={{ paddingTop: 2 }}>
        <div className="filter-row">
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              className={`filter ${filter === category ? 'is-on' : ''}`}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="ach-grid">
          {visible.map((item, index) => (
            <Reveal active={active} delay={Math.min(index * 0.04, 0.18)} key={item.id}>
              <div className="ach">
                <span className="ach__cat">{item.category}</span>
                <span className="ach__value">{item.value}</span>
                <h3 className="ach__title">{item.title}</h3>
                <p className="ach__detail">{item.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}

export default memo(AchievementsFrame);
