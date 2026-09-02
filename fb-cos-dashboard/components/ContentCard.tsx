import { ContentEntry, CONTENT_TYPE_COLORS, STATUS_COLORS } from '@/lib/types';
import { Calendar, Clock, Image as ImageIcon } from 'lucide-react';

interface Props {
  entry: ContentEntry;
  actions?: React.ReactNode;
  compact?: boolean;
}

export default function ContentCard({ entry, actions, compact = false }: Props) {
  const typeColor = CONTENT_TYPE_COLORS[entry.content_type] ?? 'bg-gray-100 text-gray-600';
  const statusColor = STATUS_COLORS[entry.status] ?? 'bg-gray-100 text-gray-600';

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-xs hover:shadow-md transition-shadow">
      {/* Header row */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex flex-wrap gap-1.5">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-sm border ${typeColor}`}>
            {entry.content_type}
          </span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-sm ${statusColor}`}>
            {entry.status}
          </span>
        </div>
        <div className="flex items-center gap-3 text-xs text-gray-400 shrink-0">
          <span className="flex items-center gap-1">
            <Calendar size={12} />
            {entry.scheduled_date}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} />
            {entry.posting_time}
          </span>
        </div>
      </div>

      {/* Title */}
      {entry.title && (
        <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-1">{entry.title}</h3>
      )}

      {/* Hook preview */}
      {entry.hook && (
        <p className="text-gray-600 text-xs line-clamp-2 mb-2">{entry.hook}</p>
      )}

      {!compact && (
        <>
          {/* Caption preview */}
          {entry.caption && (
            <p className="text-gray-500 text-xs line-clamp-3 mb-3 border-l-2 border-gray-200 pl-2">
              {entry.caption}
            </p>
          )}

          {/* Image indicator */}
          {entry.image_url && (
            <div className="flex items-center gap-1 text-xs text-emerald-600 mb-2">
              <ImageIcon size={12} />
              Image uploaded
            </div>
          )}
          {!entry.image_url && (
            <div className="flex items-center gap-1 text-xs text-amber-500 mb-2">
              <ImageIcon size={12} />
              No image yet
            </div>
          )}
        </>
      )}

      {/* Actions */}
      {actions && <div className="mt-3 pt-3 border-t border-gray-100">{actions}</div>}
    </div>
  );
}
