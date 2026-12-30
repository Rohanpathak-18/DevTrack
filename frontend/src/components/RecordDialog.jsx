import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';
export default function RecordDialog({ open, onClose, onSave, initial = null, kind = 'Topic' }) {
  const [form, setForm] = useState({}),
    [busy, setBusy] = useState(false);
  useEffect(() => setForm(initial || {}), [initial, open]);
  if (!open) return null;
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const payload =
        kind === 'Roadmap'
          ? {
              ...form,
              items: String(form.stepText ?? (form.items || []).map((x) => x.title).join('\n'))
                .split('\n')
                .map((title, position) => ({
                  title: title.trim(),
                  position,
                  completed: form.items?.[position]?.completed || false,
                }))
                .filter((item) => item.title),
              targetDate: form.targetDate || undefined,
            }
          : form;
      await onSave(payload);
      onClose();
    } catch (error) {
      toast.error(error.message || 'Unable to save this item.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="dialog" onSubmit={submit}>
        <div className="dialog-head">
          <div>
            <div className="eyebrow">YOUR WORKSPACE</div>
            <h2>{initial ? `Edit ${kind.toLowerCase()}` : `New ${kind.toLowerCase()}`}</h2>
          </div>
          <button type="button" className="icon-button" onClick={onClose}>
            <X size={18} />
          </button>
        </div>
        <label className="field">
          Title
          <input
            required
            maxLength="120"
            value={form.title || ''}
            onChange={(e) => set('title', e.target.value)}
            placeholder={`Name your ${kind.toLowerCase()}`}
          />
        </label>
        {kind === 'Roadmap' && (
          <label className="field">
            Steps (one per line)
            <textarea
              rows={5}
              value={form.stepText ?? (form.items || []).map((x) => x.title).join('\n')}
              onChange={(e) => set('stepText', e.target.value)}
              placeholder="Database fundamentals\nSQL basics\nIndexes"
            />
          </label>
        )}
        {['Topic', 'Roadmap'].includes(kind) && (
          <label className="field">
            Description
            <textarea
              rows="3"
              value={form.description || ''}
              onChange={(e) => set('description', e.target.value)}
              placeholder="A little context (optional)"
            />
          </label>
        )}
        {kind === 'Topic' && (
          <>
            <label className="field">
              Status
              <select
                value={form.status || 'not-started'}
                onChange={(e) => set('status', e.target.value)}
              >
                <option value="not-started">Not started</option>
                <option value="in-progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <div className="form-grid">
              <label className="field">
                Priority
                <select
                  value={form.priority || 'medium'}
                  onChange={(e) => set('priority', e.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </label>
              <label className="field">
                Estimated minutes
                <input
                  type="number"
                  min="1"
                  value={form.estimatedMinutes || 30}
                  onChange={(e) => set('estimatedMinutes', Number(e.target.value))}
                />
              </label>
            </div>
          </>
        )}
        {kind === 'Roadmap' && (
          <label className="field">
            Target date
            <input
              type="date"
              value={form.targetDate ? String(form.targetDate).slice(0, 10) : ''}
              onChange={(e) => set('targetDate', e.target.value)}
            />
          </label>
        )}
        {kind === 'Planner task' && (
          <div className="form-grid">
            <label className="field">
              Date
              <input
                required
                type="date"
                value={
                  form.date ? String(form.date).slice(0, 10) : new Date().toISOString().slice(0, 10)
                }
                onChange={(e) => set('date', e.target.value)}
              />
            </label>
            <label className="field">
              Duration (min)
              <input
                type="number"
                min="1"
                value={form.durationMinutes || 25}
                onChange={(e) => set('durationMinutes', Number(e.target.value))}
              />
            </label>
          </div>
        )}
        {kind === 'Note' && (
          <label className="field">
            Note
            <textarea
              rows="8"
              value={form.content || ''}
              onChange={(e) => set('content', e.target.value)}
              placeholder="Start writing?"
            />
          </label>
        )}
        {kind === 'Revision' && (
          <label className="field">
            Next revision
            <input
              required
              type="date"
              value={
                form.dueDate
                  ? String(form.dueDate).slice(0, 10)
                  : new Date().toISOString().slice(0, 10)
              }
              onChange={(e) => set('dueDate', e.target.value)}
            />
          </label>
        )}
        <div className="dialog-actions">
          <button type="button" className="button button-quiet" onClick={onClose}>
            Cancel
          </button>
          <button disabled={busy} className="button button-primary">
            {busy ? 'Saving?' : 'Save'}
          </button>
        </div>
      </form>
    </div>
  );
}
