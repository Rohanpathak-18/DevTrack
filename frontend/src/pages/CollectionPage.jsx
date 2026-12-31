import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  ListFilter,
  ArrowUpRight,
  CheckCircle2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { addDays, addWeeks, format, isSameDay, startOfWeek } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../services/api';
import SectionHeader from '../components/SectionHeader';
import RecordDialog from '../components/RecordDialog';
import RecordList from '../components/RecordList';
import EmptyState from '../components/EmptyState';
import { notifyBadgeUnlocks } from '../components/BadgeGallery';
const cfgs = {
  learning: {
    title: 'My learning',
    desc: 'Keep the topics you care about moving forward.',
    kind: 'Topic',
    endpoint: 'progress',
    empty: 'Your learning list is empty',
    fields: [
      'title',
      'description',
      'category',
      'status',
      'priority',
      'estimatedMinutes',
      'dueDate',
    ],
    create: { status: 'not-started' },
  },
  roadmaps: {
    title: 'My roadmaps',
    desc: 'Turn a bigger goal into a sequence of manageable steps.',
    kind: 'Roadmap',
    endpoint: 'roadmaps',
    empty: 'No roadmaps yet',
    fields: ['title', 'description', 'targetDate', 'items'],
  },
  planner: {
    title: 'Study planner',
    desc: 'Make room for focused learning in the week ahead.',
    kind: 'Planner task',
    endpoint: 'plans',
    empty: 'Nothing planned yet',
    fields: ['title', 'date', 'startTime', 'durationMinutes', 'priority', 'completed'],
  },
  notes: {
    title: 'My notes',
    desc: 'A home for the useful things you want to remember.',
    kind: 'Note',
    endpoint: 'notes',
    empty: 'No notes yet',
    fields: ['title', 'content', 'category', 'favorite'],
  },
  revisions: {
    title: 'Revision center',
    desc: 'Return to ideas before they fade from memory.',
    kind: 'Revision',
    endpoint: 'revisions',
    empty: 'Nothing due for review',
    fields: ['title', 'dueDate', 'intervalDays', 'completedAt'],
  },
};
export default function CollectionPage({ type }) {
  const c = cfgs[type];
  const [items, setItems] = useState([]),
    [open, setOpen] = useState(false),
    [edit, setEdit] = useState(null),
    [search, setSearch] = useState(''),
    [filter, setFilter] = useState('all'),
    [sort, setSort] = useState('recent'),
    [loading, setLoading] = useState(true);
  async function load() {
    try {
      setItems((await api.get(`/${c.endpoint}`)).data);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    setLoading(true);
    load();
  }, [type]);
  const visible = useMemo(
    () =>
      items
        .filter((x) =>
          `${x.title} ${x.description || ''} ${x.category || ''} ${x.content || ''}`
            .toLowerCase()
            .includes(search.toLowerCase()),
        )
        .filter(
          (x) =>
            filter === 'all' ||
            (type === 'learning'
              ? x.status === filter
              : type === 'planner'
                ? String(x.completed) === filter
                : type === 'notes'
                  ? String(!!x.favorite) === filter
                  : true),
        )
        .sort((a, b) => {
          if (sort === 'title') return a.title.localeCompare(b.title);
          if (sort === 'date') {
            const dateA = new Date(a.date || a.dueDate || a.targetDate || a.updatedAt || 0);
            const dateB = new Date(b.date || b.dueDate || b.targetDate || b.updatedAt || 0);
            return dateA - dateB;
          }
          return 0;
        }),
    [items, search, filter, type, sort],
  );
  async function save(f) {
    const p = {
      ...c.create,
      ...Object.fromEntries(c.fields.filter((k) => f[k] !== undefined).map((k) => [k, f[k]])),
    };
    if (edit) await api.patch(`/${c.endpoint}/${edit._id}`, p);
    else await api.post(`/${c.endpoint}`, p);
    toast.success(edit ? 'Changes saved.' : 'Added to your workspace.');
    setEdit(null);
    await load();
  }
  async function remove(x) {
    if (!confirm(`Delete "${x.title}"?`)) return;
    try {
      await api.delete(`/${c.endpoint}/${x._id}`);
      toast.success('Deleted.');
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }
  async function toggle(x) {
    try {
      let response;
      if (type === 'learning')
        response = await api.patch(`/progress/${x._id}`, {
          status: x.status === 'completed' ? 'in-progress' : 'completed',
          completedAt: x.status === 'completed' ? null : new Date(),
        });
      if (type === 'planner')
        response = await api.patch(`/plans/${x._id}`, { completed: !x.completed });
      if (type === 'revisions')
        response = await api.patch(`/revisions/${x._id}`, {
          completedAt: x.completedAt ? null : new Date(),
          dueDate: new Date(Date.now() + (x.intervalDays || 7) * 86400000),
        });
      notifyBadgeUnlocks(response);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }
  return (
    <>
      <SectionHeader
        eyebrow="YOUR WORKSPACE"
        title={c.title}
        description={c.desc}
        action={
          <button
            className="button button-primary"
            onClick={() => {
              setEdit(null);
              setOpen(true);
            }}
          >
            <Plus size={16} /> Add {c.kind.toLowerCase()}
          </button>
        }
      />
      <div className="collection-toolbar">
        <label className="search-input">
          <Search size={16} />
          <input
            placeholder={`Search ${c.title.toLowerCase()}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label className="filter-select">
          <ListFilter size={15} />
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="all">All items</option>
            {type === 'learning' && (
              <>
                <option value="not-started">Not started</option>
                <option value="in-progress">In progress</option>
                <option value="completed">Completed</option>
              </>
            )}
            {type === 'planner' && (
              <>
                <option value="false">Pending</option>
                <option value="true">Completed</option>
              </>
            )}
            {type === 'notes' && <option value="true">Favorites</option>}
          </select>
        </label>
        <label className="filter-select sort-select">
          <select aria-label="Sort items" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="recent">Recently updated</option>
            <option value="title">Title A to Z</option>
            <option value="date">Date, earliest first</option>
          </select>
        </label>
        <span className="result-count">{visible.length} items</span>
      </div>
      {loading ? (
        <div className="page-loading">
          <span className="spinner" />
          Loading {c.title.toLowerCase()}
        </div>
      ) : visible.length ? (
        <div className="collection-body">
          {type === 'roadmaps' ? (
            visible.map((x) => (
              <Roadmap
                key={x._id}
                item={x}
                edit={() => {
                  setEdit(x);
                  setOpen(true);
                }}
                remove={() => remove(x)}
                toggleStep={async (index) => {
                  const items = x.items.map((step, i) =>
                    i === index ? { ...step, completed: !step.completed } : step,
                  );
                  try {
                    await api.patch(`/roadmaps/${x._id}`, { items });
                    load();
                  } catch (error) {
                    toast.error(error.message);
                  }
                }}
              />
            ))
          ) : type === 'planner' ? (
            <PlannerWeek
              items={visible}
              onToggle={toggle}
              onEdit={(x) => {
                setEdit(x);
                setOpen(true);
              }}
              onDelete={remove}
            />
          ) : type === 'notes' ? (
            <div className="notes-grid">
              {visible.map((x) => (
                <article className="note-card" key={x._id}>
                  <div className="eyebrow">{x.category || 'PERSONAL NOTE'}</div>
                  <h3>{x.title}</h3>
                  <p>{x.content || 'No note content yet.'}</p>
                  <div className="note-actions">
                    <button
                      className="text-link"
                      onClick={() => {
                        setEdit(x);
                        setOpen(true);
                      }}
                    >
                      Edit note
                    </button>
                    <button className="icon-button danger-icon" onClick={() => remove(x)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <RecordList
              items={visible}
              onDelete={remove}
              onEdit={
                type === 'learning' || type === 'planner' || type === 'revisions'
                  ? (x) => {
                      setEdit(x);
                      setOpen(true);
                    }
                  : undefined
              }
              onToggle={['learning', 'planner', 'revisions'].includes(type) ? toggle : undefined}
            />
          )}
          <button
            className="button button-quiet section-footer-link"
            onClick={() => {
              setEdit(null);
              setOpen(true);
            }}
          >
            <Plus size={15} /> Add another
          </button>
        </div>
      ) : (
        <EmptyState
          title={search ? 'No matching items' : c.empty}
          description={
            search
              ? 'Try a different search or filter.'
              : type === 'learning'
                ? 'Add a topic or explore the learning hub.'
                : 'Create your first item to get started.'
          }
          action={
            !search && (
              <button className="button button-primary" onClick={() => setOpen(true)}>
                <Plus size={15} /> Add {c.kind.toLowerCase()}
              </button>
            )
          }
        />
      )}
      <RecordDialog
        open={open}
        onClose={() => {
          setOpen(false);
          setEdit(null);
        }}
        onSave={save}
        kind={c.kind}
        initial={edit}
      />
    </>
  );
}
function PlannerWeek({ items, onToggle, onEdit, onDelete }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const weekStart = startOfWeek(addWeeks(new Date(), weekOffset), { weekStartsOn: 1 });
  const days = Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  const weekItems = items.filter((item) => item.date && days.some((day) => isSameDay(new Date(item.date), day)));
  const otherItems = items.filter((item) => !item.date || !days.some((day) => isSameDay(new Date(item.date), day)));

  return (
    <div className="planner-view">
      <div className="planner-week-heading">
        <div className="planner-week-label">
          <CalendarDays size={16} />
          <strong>
            {format(days[0], 'MMM d')} to {format(days[6], 'MMM d, yyyy')}
          </strong>
        </div>
        <div className="planner-week-controls">
          <button className="icon-button" aria-label="Previous week" onClick={() => setWeekOffset((n) => n - 1)}>
            <ChevronLeft size={17} />
          </button>
          <button className="button button-quiet button-small" onClick={() => setWeekOffset(0)}>
            This week
          </button>
          <button className="icon-button" aria-label="Next week" onClick={() => setWeekOffset((n) => n + 1)}>
            <ChevronRight size={17} />
          </button>
        </div>
      </div>
      <div className="planner-week-grid">
        {days.map((day) => {
          const dayItems = items.filter((item) => item.date && isSameDay(new Date(item.date), day));
          return (
            <section className={`planner-day${isSameDay(day, new Date()) ? ' planner-day-today' : ''}`} key={day.toISOString()}>
              <div className="planner-day-heading">
                <span>{format(day, 'EEE')}</span>
                <strong>{format(day, 'd')}</strong>
              </div>
              {dayItems.length ? (
                <div className="planner-day-items">
                  {dayItems.map((item) => (
                    <article className={`planner-task${item.completed ? ' planner-task-done' : ''}`} key={item._id}>
                      <div className="planner-task-time">{item.startTime || 'Study session'}</div>
                      <strong>{item.title}</strong>
                      {item.durationMinutes && <span>{item.durationMinutes} min</span>}
                      <div className="planner-task-actions">
                        <button className="button button-quiet button-small" onClick={() => onToggle(item)}>
                          {item.completed ? 'Completed' : 'Mark done'}
                        </button>
                        <button className="icon-button" aria-label={`Edit ${item.title}`} onClick={() => onEdit(item)}>
                          <span className="planner-action-edit">Edit</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <span className="planner-day-empty">No plans</span>
              )}
            </section>
          );
        })}
      </div>
      {otherItems.length > 0 && (
        <section className="planner-other-dates">
          <div className="section-title-row">
            <div>
              <div className="eyebrow">OTHER DATES</div>
              <h2>More planned sessions</h2>
            </div>
            <span className="result-count">{otherItems.length} items</span>
          </div>
          <RecordList items={otherItems} onToggle={onToggle} onEdit={onEdit} onDelete={onDelete} />
        </section>
      )}
      {!weekItems.length && !otherItems.length && (
        <p className="planner-empty-note">No sessions are planned for this week yet.</p>
      )}
    </div>
  );
}
function Roadmap({ item, edit, remove, toggleStep }) {
  const n = item.items?.length || 0,
    d = item.items?.filter((x) => x.completed).length || 0;
  return (
    <article className="roadmap-card">
      <div className="roadmap-head">
        <div className="roadmap-copy">
          <h3>{item.title}</h3>
          <p>{item.description || 'A personal learning path.'}</p>
        </div>
        <button className="button button-quiet button-small" onClick={edit}>
          Edit
        </button>
        <button className="button button-quiet button-small danger-icon" onClick={remove}>
          Delete
        </button>
      </div>
      <div className="progress-caption">
        <span>
          {d} of {n} steps complete
        </span>
        <strong>{n ? Math.round((d / n) * 100) : 0}%</strong>
      </div>
      <div className="progress-track">
        <span style={{ width: `${n ? (d / n) * 100 : 0}%` }} />
      </div>
      <div className="roadmap-timeline">
        {item.items?.map((x, i) => (
          <button
            className={`roadmap-step ${x.completed ? 'step-complete' : ''}`}
            key={i}
            onClick={() => toggleStep(i)}
          >
            <span className="roadmap-step-marker">
              {x.completed ? <CheckCircle2 size={16} /> : i + 1}
            </span>
            <span>{x.title}</span>
          </button>
        ))}
      </div>
      <button className="text-link roadmap-add" onClick={edit}>
        Manage steps <ArrowUpRight size={14} />
      </button>
    </article>
  );
}
