import { Check, Circle, Clock3, Pencil, Trash2 } from 'lucide-react';
export default function RecordList({ items = [], onDelete, onEdit, onToggle }) {
  return (
    <div className="record-list">
      {items.map((x) => {
        const done = x.status === 'completed' || x.completed || x.completedAt;
        return (
          <div className="record-row" key={x._id}>
            <button
              className={`check-button ${done ? 'checked' : ''}`}
              onClick={() => onToggle?.(x)}
            >
              <span>{done ? <Check size={15} /> : <Circle size={15} />}</span>
            </button>
            <div className="record-main">
              <strong>{x.title}</strong>
              <span>{x.category || x.description || x.date?.slice?.(0, 10) || ''}</span>
            </div>
            {x.status && (
              <span className={`record-status record-status-${x.status}`}>
                {x.status.replace('-', ' ')}
              </span>
            )}
            {x.priority && <span className={`priority priority-${x.priority}`}>{x.priority}</span>}
            {x.durationMinutes && (
              <span className="record-meta">
                <Clock3 size={14} />
                {x.durationMinutes} min
              </span>
            )}
            {onEdit && (
              <button className="icon-button" onClick={() => onEdit(x)}>
                <Pencil size={15} />
              </button>
            )}
            {onDelete && (
              <button className="icon-button danger-icon" onClick={() => onDelete(x)}>
                <Trash2 size={15} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
