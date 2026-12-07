import { memo, useState } from 'react';
import { ArrowUpRight, Check, Loader2, Send } from 'lucide-react';
import Reveal from '../Reveal.jsx';
import { api } from '../../lib/api.js';
import { playConfirm, playError } from '../../lib/sound.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function ContactFrame({ content, active }) {
  const { profile } = content;
  const [values, setValues] = useState({ name: '', email: '', message: '' });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle'); // idle | sending | sent | error
  const [serverError, setServerError] = useState('');

  const update = (field) => (event) => {
    setValues((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (values.name.trim().length < 2) next.name = 'Please add your name.';
    if (!EMAIL_RE.test(values.email.trim())) next.email = 'A valid email is needed to reply.';
    if (values.message.trim().length < 12) next.message = 'A little more detail, please (12+ characters).';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    if (state === 'sending') return;
    if (!validate()) {
      playError();
      return;
    }
    setState('sending');
    setServerError('');
    try {
      await api.sendMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        message: values.message.trim(),
      });
      setState('sent');
      playConfirm();
      setValues({ name: '', email: '', message: '' });
    } catch (error) {
      setState('error');
      setServerError(error.message || 'Message could not be saved.');
      playError();
    }
  };

  return (
    <div className="contact">
      <div className="home__top">
        <span>08 — Contact</span>
        <span>Open to opportunities</span>
      </div>

      <Reveal active={active}>
        <h2 className="contact__title">
          Let’s build
          <br />
          <em>something.</em>
        </h2>
        <p className="contact__copy">{profile.currentlyOpen}</p>
        <a className="contact__mail" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
      </Reveal>

      {state === 'sent' ? (
        <Reveal active={active}>
          <div className="contact__thanks">
            <b>
              <Check size={13} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Message received.
            </b>
            Thanks for reaching out — I read every message and will reply to the address you left.
            <div style={{ marginTop: 12 }}>
              <button type="button" className="link-inline" onClick={() => setState('idle')}>
                Send another
              </button>
            </div>
          </div>
        </Reveal>
      ) : (
        <Reveal active={active} delay={0.06}>
          <form onSubmit={submit} noValidate>
            <label className="field">
              <span className="field__label">Name</span>
              <input
                type="text"
                value={values.name}
                onChange={update('name')}
                placeholder="Your name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name ? <span className="field__error">{errors.name}</span> : null}
            </label>

            <label className="field">
              <span className="field__label">Email</span>
              <input
                type="email"
                value={values.email}
                onChange={update('email')}
                placeholder="you@company.com"
                autoComplete="email"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email ? <span className="field__error">{errors.email}</span> : null}
            </label>

            <label className="field">
              <span className="field__label">Message</span>
              <textarea
                rows={3}
                value={values.message}
                onChange={update('message')}
                placeholder="A role, a project, a question — anything."
                aria-invalid={Boolean(errors.message)}
              />
              {errors.message ? <span className="field__error">{errors.message}</span> : null}
            </label>

            <button type="submit" className="btn" disabled={state === 'sending'} style={{ width: '100%' }}>
              {state === 'sending' ? (
                <>
                  <Loader2 size={13} className="spin" /> Sending
                </>
              ) : (
                <>
                  Send message <Send size={12} />
                </>
              )}
            </button>

            {state === 'error' ? (
              <p className="form-status form-status--err">{serverError}</p>
            ) : (
              <p className="form-status" style={{ opacity: 0.55 }}>
                Stored securely — never shared.
              </p>
            )}
          </form>
        </Reveal>
      )}

      <Reveal active={active} delay={0.12}>
        <div className="contact__links">
          <a className="contact__link" href={profile.links.linkedin} target="_blank" rel="noreferrer">
            LinkedIn <ArrowUpRight size={12} />
          </a>
          <a className="contact__link" href={profile.links.github} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight size={12} />
          </a>
          <a className="contact__link" href={profile.links.leetcode} target="_blank" rel="noreferrer">
            LeetCode <ArrowUpRight size={12} />
          </a>
        </div>

        <div className="contact__foot">
          <span className="proj__pending">Updated 2026</span>
        </div>
      </Reveal>
    </div>
  );
}

export default memo(ContactFrame);
