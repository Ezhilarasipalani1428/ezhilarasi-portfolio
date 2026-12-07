import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import Orbit from '../components/Orbit.jsx';
import Background from '../components/Background.jsx';
import { CONTENT } from '@shared/content.js';
import { api } from '../lib/api.js';
import { isMuted, toggleMuted } from '../lib/sound.js';

export default function Experience() {
  // Seeded with the local content so the first paint is instant (no loading screen);
  // refreshed from the API so admin edits show up.
  const [content, setContent] = useState(CONTENT);
  const [muted, setMutedState] = useState(() => isMuted());

  useEffect(() => {
    let alive = true;
    api
      .getPortfolio()
      .then((data) => {
        if (!alive || !data) return;
        setContent((prev) => ({
          ...prev,
          profile: data.profile || prev.profile,
          education: data.education?.length ? data.education : prev.education,
          skillGroups: data.skillGroups?.length ? data.skillGroups : prev.skillGroups,
          projects: data.projects?.length ? data.projects : prev.projects,
          experience: data.experience?.length ? data.experience : prev.experience,
          experienceNote: data.experienceNote || prev.experienceNote,
          achievements: data.achievements?.length ? data.achievements : prev.achievements,
        }));
      })
      .catch(() => {
        /* API offline: the bundled content is already on screen */
      });
    return () => {
      alive = false;
    };
  }, []);

  const onToggleMute = () => setMutedState(toggleMuted());

  return (
    <div className="app">
      <div className="app__bg" />
      <Background />
      <div className="app__grain" />

      <header className="topbar">
        <div className="brand">
          <span className="brand__mark">ez</span>
          <span className="brand__name">Ezhilarasi P</span>
          <span className="brand__divider" />
          <span className="brand__role">Creative Developer</span>
        </div>

        <div className="topbar__actions">
          <button
            type="button"
            className={`ghost-btn ghost-btn--icon ${muted ? '' : 'ghost-btn--active'}`}
            onClick={onToggleMute}
            aria-pressed={!muted}
            aria-label={muted ? 'Unmute interface sounds' : 'Mute interface sounds'}
            title={muted ? 'Sound off' : 'Sound on'}
          >
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        </div>
      </header>

      <Orbit content={content} />
    </div>
  );
}
