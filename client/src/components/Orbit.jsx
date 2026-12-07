import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import HomeFrame from './frames/HomeFrame.jsx';
import AboutFrame from './frames/AboutFrame.jsx';
import EducationFrame from './frames/EducationFrame.jsx';
import SkillsFrame from './frames/SkillsFrame.jsx';
import ProjectsFrame from './frames/ProjectsFrame.jsx';
import ExperienceFrame from './frames/ExperienceFrame.jsx';
import AchievementsFrame from './frames/AchievementsFrame.jsx';
import ContactFrame from './frames/ContactFrame.jsx';
import * as sound from '../lib/sound.js';

const RENDERERS = {
  home: HomeFrame,
  about: AboutFrame,
  education: EducationFrame,
  skills: SkillsFrame,
  projects: ProjectsFrame,
  experience: ExperienceFrame,
  achievements: AchievementsFrame,
  contact: ContactFrame,
};

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** shortest signed distance between two angles, in degrees */
const normAngle = (deg) => (((deg % 360) + 540) % 360) - 180;

export default function Orbit({ content }) {
  const sections = content.sections;
  const total = sections.length;
  const STEP = 360 / total;
  const reduce = useReducedMotion();

  const stageRef = useRef(null);
  const ringRef = useRef(null);
  const frameRefs = useRef([]);
  const dimRefs = useRef([]);
  const geoRef = useRef({ radius: 900, frameW: 560, frameH: 700 });

  const rot = useRef(0);
  const target = useRef(0);
  const vel = useRef(0);
  const dragging = useRef(false);
  const reported = useRef(0);

  const [index, setIndex] = useState(0);
  const [draggingUI, setDraggingUI] = useState(false);
  const [size, setSize] = useState({ w: 0, h: 0 });

  /* ---------------------------------------------------------------- sizing */

  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;

    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const geo = useMemo(() => {
    if (!size.w || !size.h) return null;
    const compact = size.w < 780;
    const frameW = compact ? Math.min(size.w * 0.84, 380) : Math.min(560, size.w * 0.42);
    const frameH = Math.min(compact ? frameW * 1.5 : frameW * 1.42, size.h * 0.88);
    const radius = frameW * (compact ? 1.42 : 1.25);
    return { frameW, frameH, radius, compact };
  }, [size]);

  useEffect(() => {
    if (geo) geoRef.current = geo;
  }, [geo]);

  /* ---------------------------------------------------------- style engine */

  const paint = useCallback(() => {
    const { radius } = geoRef.current;
    const ring = ringRef.current;
    if (ring) ring.style.transform = `translateZ(${-radius}px) rotateY(${rot.current}deg)`;
  }, []);

  useEffect(() => {
    let raf;
    let last = performance.now();

    const tick = (now) => {
      const dt = Math.min(3, (now - last) / 16.6667) || 1;
      last = now;

      if (!dragging.current) {
        if (reduce) {
          rot.current = target.current;
          vel.current = 0;
        } else {
          const diff = target.current - rot.current;
          vel.current += diff * 0.085 * dt;
          vel.current *= Math.pow(0.845, dt);
          rot.current += vel.current * dt;
          if (Math.abs(diff) < 0.02 && Math.abs(vel.current) < 0.02) {
            rot.current = target.current;
            vel.current = 0;
          }
        }
      }

      paint();

      const { radius } = geoRef.current;
      for (let i = 0; i < total; i += 1) {
        const node = frameRefs.current[i];
        if (!node) continue;
        const angle = i * STEP + rot.current;
        const signed = normAngle(angle);
        const proximity = clamp01(1 - Math.abs(signed) / STEP);
        const extraZ = 120 * proximity;
        const scale = 1 + 0.055 * proximity;
        node.style.transform = `rotateY(${i * STEP}deg) translateZ(${radius + extraZ}px) scale(${scale})`;
        node.style.pointerEvents = Math.abs(signed) < 108 ? 'auto' : 'none';
        node.style.zIndex = String(Math.round(proximity * 10));
        const dim = dimRefs.current[i];
        if (dim) dim.style.opacity = String((0.26 * (1 - proximity)).toFixed(3));
      }

      // the active index follows whatever has settled closest to the front
      if (!dragging.current && Math.abs(target.current - rot.current) < 1) {
        const nearest = ((-Math.round(rot.current / STEP) % total) + total) % total;
        if (nearest !== reported.current) {
          reported.current = nearest;
          setIndex(nearest);
        }
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paint, reduce, total, STEP]);

  /* ------------------------------------------------------------ navigation */

  const settle = useCallback(
    (extra = 0) => {
      target.current = Math.round((rot.current + extra) / STEP) * STEP;
    },
    [STEP]
  );

  const goIndex = useCallback(
    (next) => {
      const wrapped = ((next % total) + total) % total;
      const desired = -wrapped * STEP;
      const delta = normAngle(desired - target.current);
      target.current += delta;
      vel.current = 0;
      sound.playClick();
      setIndex(wrapped);
      reported.current = wrapped;
    },
    [STEP, total]
  );

  const step = useCallback(
    (direction, silent = false) => {
      target.current -= direction * STEP;
      vel.current = 0;
      const wrapped = ((-Math.round(target.current / STEP) % total) + total) % total;
      setIndex(wrapped);
      reported.current = wrapped;
      if (!silent) sound.playClick();
    },
    [STEP, total]
  );

  const go = useCallback(
    (id) => {
      const found = sections.findIndex((section) => section.id === id);
      if (found >= 0) goIndex(found);
    },
    [goIndex, sections]
  );

  /* --------------------------------------------------------- drag + swipe */

  const press = useRef({
    active: false,
    fromSurface: false,
    engaged: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    moved: false,
    lastT: 0,
  });

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const targetEl = event.target;
    const onSurface = Boolean(targetEl.closest?.('[data-scroll-surface]'));
    const onHandle = Boolean(targetEl.closest?.('[data-drag-handle]'));

    press.current = {
      active: true,
      fromSurface: onSurface && !onHandle,
      engaged: false,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      moved: false,
      lastT: performance.now(),
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    const state = press.current;
    if (!state.active) return;

    const dxTotal = event.clientX - state.startX;
    const dyTotal = event.clientY - state.startY;

    if (!state.engaged) {
      const horizontal = Math.abs(dxTotal) > Math.abs(dyTotal) * 1.5;
      const threshold = state.fromSurface ? 16 : 5;
      if (Math.abs(dxTotal) > threshold && (!state.fromSurface || horizontal)) {
        state.engaged = true;
        state.moved = true;
        dragging.current = true;
        setDraggingUI(true);
        state.lastX = event.clientX;
        vel.current = 0;
      } else {
        return;
      }
    } else {
      const dx = event.clientX - state.lastX;
      state.lastX = event.clientX;
      const rotated = dx * 0.32;
      rot.current += rotated;
      target.current = rot.current;
      vel.current = vel.current * 0.55 + rotated * 0.45;
      if (Math.abs(dx) > 0) state.moved = true;
    }
  };

  const endPress = () => {
    const state = press.current;
    if (!state.active) return;
    state.active = false;

    if (state.engaged) {
      dragging.current = false;
      setDraggingUI(false);
      const momentum = vel.current * 9;
      settle(momentum);
      if (Math.abs(vel.current) > 1.2) sound.playWhoosh(Math.min(2, Math.abs(vel.current) / 3));
      else sound.playTick();
      // let click handlers know a drag just happened
      setTimeout(() => {
        press.current.moved = false;
      }, 40);
    }
  };

  /* ---------------------------------------------------- keyboard + wheel */

  useEffect(() => {
    const onKey = (event) => {
      const el = document.activeElement;
      const typing =
        el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
      if (typing) return;

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        step(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        step(-1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goIndex(0);
      } else if (/^[1-8]$/.test(event.key)) {
        event.preventDefault();
        goIndex(Number(event.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goIndex, step]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return undefined;
    let timer;

    const onWheel = (event) => {
      if (event.target.closest?.('[data-scroll-surface]')) return;
      event.preventDefault();
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      rot.current += delta * 0.16;
      target.current = rot.current;
      vel.current = 0;
      clearTimeout(timer);
      timer = setTimeout(() => settle(), 140);
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      clearTimeout(timer);
    };
  }, [settle]);

  /* ------------------------------------------------------------------ ui */

  const frameProps = (section) => ({
    content,
    section,
    active: false,
    go,
  });

  return (
    <>
      <div
        className={`stage ${draggingUI ? 'is-dragging' : ''}`}
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPress}
        onPointerCancel={endPress}
        role="group"
        aria-label="Circular portfolio navigation. Drag, scroll or use the arrow keys to rotate."
      >
        <div className="ring" ref={ringRef}>
          {sections.map((section, i) => {
            const Renderer = RENDERERS[section.id];
            const isActive = i === index;
            const props = { ...frameProps(section), active: isActive };
            return (
              <div
                key={section.id}
                className={`frame ${isActive ? 'frame--active' : ''} ${section.ink ? 'frame--ink' : ''}`}
                style={
                  geo
                    ? {
                        width: geo.frameW,
                        height: geo.frameH,
                        marginLeft: -geo.frameW / 2,
                        marginTop: -geo.frameH / 2,
                      }
                    : { width: 0, height: 0, opacity: 0, marginLeft: 0, marginTop: 0 }
                }
                ref={(node) => {
                  frameRefs.current[i] = node;
                  if (node) node.inert = !isActive;
                }}
                onClick={() => {
                  if (press.current.moved) return;
                  if (i === index) return;
                  goIndex(i);
                }}
                aria-hidden={!isActive}
              >
                <div className="frame__shell">
                  <div className="win__bar" data-drag-handle>
                    <span className="win__brand">
                      <b>ezhilarasi</b>.p
                    </span>
                    <span className="win__nav" aria-hidden="true">
                      {sections.map((dot, dotIndex) => (
                        <span
                          key={dot.id}
                          className={`win__dot ${dotIndex === i ? 'is-on' : ''}`}
                        />
                      ))}
                    </span>
                    <span className="win__tag">
                      {section.num}/{String(total).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="win__scroll" data-scroll-surface>
                    {Renderer ? <Renderer {...props} /> : null}
                  </div>
                </div>
                <div
                  className="frame__dim"
                  ref={(node) => {
                    dimRefs.current[i] = node;
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>

      <div className="dock">
        <div className="dock__group">
          <button
            type="button"
            className="dock__btn"
            onClick={() => step(-1)}
            aria-label="Previous section"
          >
            <ChevronLeft size={14} />
            <span>Prev</span>
          </button>

          <div className="dock__map">
            {sections.map((section, i) => (
              <button
                type="button"
                key={section.id}
                className={`dot ${i === index ? 'is-on' : ''}`}
                onClick={() => goIndex(i)}
                aria-label={`Go to ${section.label}`}
                aria-current={i === index ? 'true' : undefined}
                title={`${section.num} · ${section.label}`}
              >
                {section.num}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="dock__btn"
            onClick={() => step(1)}
            aria-label="Next section"
          >
            <span>Next</span>
            <ChevronRight size={14} />
          </button>

          <span className="dock__label" aria-live="polite">
            {sections[index].num} · {sections[index].label}
          </span>
        </div>

        <span className="dock__hint">Drag · Scroll · ← →</span>
      </div>
    </>
  );
}
