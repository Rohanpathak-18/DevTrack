import { Sparkles } from 'lucide-react';
export default function EmptyState({
  title = 'Nothing here yet',
  description = 'Create your first item to get started.',
  action,
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Sparkles size={18} />
      </div>
      <strong>{title}</strong>
      <p>{description}</p>
      {action}
    </div>
  );
}
