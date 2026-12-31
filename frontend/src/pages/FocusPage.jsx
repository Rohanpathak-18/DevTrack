import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Check, Maximize2, Minimize2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../services/api';
import SectionHeader from '../components/SectionHeader';
import { notifyBadgeUnlocks } from '../components/BadgeGallery';
export default function FocusPage() {
  const [minutes, setMinutes] = useState(25),
    [remaining, setRemaining] = useState(1500),
    [running, setRunning] = useState(false),
    [mode, setMode] = useState('focus'),
    [title, setTitle] = useState('Focused learning'),
    [custom, setCustom] = useState('25'),
    [immersive, setImmersive] = useState(false),
    [saving, setSaving] = useState(false);
  const audio = useRef(null);
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setRemaining((n) => Math.max(0, n - 1)), 1000);
    return () => clearInterval(t);
  }, [running]);
  useEffect(() => {
    if (remaining !== 0 || !running) return;
    setRunning(false);
    if (mode === 'focus')
      api
        .post('/sessions', { title, durationMinutes: minutes, type: 'focus' })
        .then((response) => {
          toast.success('Focus session saved.');
          notifyBadgeUnlocks(response);
        })
        .catch((e) => toast.error(e.message));
    else toast.success('Break finished.');
    audio.current?.play().catch(() => {});
  }, [remaining, running]);
  function reset(n = minutes) {
    setMinutes(n);
    setRemaining(n * 60);
    setRunning(false);
  }
  function choose(m, n) {
    setMode(m);
    reset(n);
  }
  async function saveProgress() {
    const elapsedMinutes = Math.floor((minutes * 60 - remaining) / 60);
    if (mode !== 'focus' || elapsedMinutes < 1 || saving) return;
    setRunning(false);
    setSaving(true);
    try {
      const response = await api.post('/sessions', {
        title: title.trim() || 'Focused learning',
        durationMinutes: elapsedMinutes,
        type: 'focus',
      });
      toast.success(`Saved ${elapsedMinutes} study ${elapsedMinutes === 1 ? 'minute' : 'minutes'}.`);
      notifyBadgeUnlocks(response);
      reset();
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  }
  const elapsedMinutes = Math.floor((minutes * 60 - remaining) / 60);
  const progress = 1 - remaining / (minutes * 60),
    display = `${String(Math.floor(remaining / 60)).padStart(2, '0')}:${String(remaining % 60).padStart(2, '0')}`;
  return (
    <>
      <SectionHeader
        eyebrow="MAKE SOME SPACE"
        title="Focus timer"
        description="One thing at a time. Completed focus sessions are saved automatically."
        action={
          <button className="button button-outline" onClick={() => setImmersive((value) => !value)}>
            {immersive ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
            {immersive ? 'Exit distraction-free' : 'Distraction-free'}
          </button>
        }
      />
      <div className={`focus-layout${immersive ? ' focus-layout-immersive' : ''}`}>
        <section className="focus-panel">
          {immersive && (
            <button className="button button-quiet focus-exit" onClick={() => setImmersive(false)}>
              <Minimize2 size={15} /> Exit distraction-free
            </button>
          )}
          <div className="timer-tabs">
            <button
              className={mode === 'focus' ? 'selected' : ''}
              onClick={() => choose('focus', 25)}
            >
              Focus ? 25 min
            </button>
            <button
              className={mode === 'short' ? 'selected' : ''}
              onClick={() => choose('short', 5)}
            >
              Short break ? 5 min
            </button>
            <button
              className={mode === 'long' ? 'selected' : ''}
              onClick={() => choose('long', 15)}
            >
              Long break ? 15 min
            </button>
          </div>
          <div className="timer-face">
            <svg viewBox="0 0 240 240" className="timer-ring">
              <circle cx="120" cy="120" r="108" />
              <circle
                className="ring-progress"
                cx="120"
                cy="120"
                r="108"
                style={{ strokeDashoffset: 678 * (1 - progress) }}
              />
            </svg>
            <div className="timer-text">
              <strong>{display}</strong>
              <span>
                {running ? 'IN SESSION' : mode === 'focus' ? 'READY TO FOCUS' : 'TAKE A BREATH'}
              </span>
            </div>
          </div>
          <label className="field timer-task">
            What are you working on?
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength="100" />
          </label>
          <div className="timer-actions">
            <button
              className="button button-primary timer-main"
              onClick={() => (remaining === 0 ? reset() : setRunning(!running))}
            >
              {running ? (
                <>
                  <Pause size={17} />
                  Pause
                </>
              ) : (
                <>
                  <Play size={17} /> {remaining === 0 ? 'Start again' : 'Start focus'}
                </>
              )}
            </button>
            <button className="button button-outline" onClick={() => reset()}>
              <RotateCcw size={16} />
              Reset
            </button>
            {mode === 'focus' && (
              <button
                className="button button-outline save-session-button"
                onClick={saveProgress}
                disabled={elapsedMinutes < 1 || saving || remaining === 0}
                title={elapsedMinutes < 1 ? 'Study for at least one minute to save a session' : 'Save this study session'}
              >
                <Save size={15} />
                {saving ? 'Saving…' : 'Save session'}
              </button>
            )}
          </div>
          {mode === 'focus' && elapsedMinutes < 1 && (
            <p className="save-session-hint">Save a session after at least one minute of focus.</p>
          )}
          <div className="custom-timer">
            <span>Custom focus</span>
            <input
              type="number"
              min="1"
              max="180"
              value={custom}
              onChange={(e) => setCustom(e.target.value)}
            />
            <span>minutes</span>
            <button
              className="text-link"
              onClick={() => choose('focus', Math.min(180, Math.max(1, Number(custom) || 25)))}
            >
              Set timer
            </button>
          </div>
        </section>
        <aside className="focus-aside">
          <div className="eyebrow">THE POMODORO RHYTHM</div>
          <h3>Focus, then rest.</h3>
          <p>
            Short breaks help you return with a clearer mind. A longer break gives you time to
            reset.
          </p>
          <div className="focus-steps">
            <div>
              <span>01</span>
              <p>Choose one task</p>
            </div>
            <div>
              <span>02</span>
              <p>Stay with it until the timer ends</p>
            </div>
            <div>
              <span>03</span>
              <p>Take a short break before returning</p>
            </div>
          </div>
          <div className="focus-tip">
            <Check size={15} />
            Completed focus sessions are saved to your history.
          </div>
        </aside>
      </div>
      <audio
        ref={audio}
        src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="
      />
    </>
  );
}
