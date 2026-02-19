import { Pencil, Trash2 } from 'lucide-react';
import { resolveIcon } from '../lib/icons';

function IconBadge({ icon }) {
  if (typeof icon === 'string' && icon.startsWith('upload:')) {
    return (
      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 bg-white">
        <img src={icon.replace('upload:', '')} alt="Tool icon" className="h-5 w-5 object-contain" />
      </span>
    );
  }

  const Icon = resolveIcon(icon);
  return (
    <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-100 bg-white text-blue-500">
      <Icon className="h-5 w-5" strokeWidth={1.9} />
    </span>
  );
}

export default function ToolCard({ link, actions, className = '' }) {
  return (
    <article
      className={`grid min-h-[190px] content-start gap-3 rounded-xl border border-blue-100 bg-white p-4 shadow-sm ${className}`}
    >
      <div className="flex items-center gap-3">
        <IconBadge icon={link.icon} />
        <h3 className="text-lg font-semibold tracking-tight text-slate-900">{link.title}</h3>
      </div>

      <div className="border-t border-blue-100" />

      <p className="text-sm leading-relaxed text-slate-600">{link.description || link.category || 'Open this internal tool.'}</p>

      <div className="mt-auto flex justify-end gap-2">
        {actions ? (
          <>
            <button
              type="button"
              onClick={actions.onEdit}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-blue-100 bg-white text-slate-600 transition hover:bg-blue-50"
              title="Edit"
            >
              <Pencil className="h-4 w-4" strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={actions.onDelete}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-blue-100 bg-white text-red-500 transition hover:bg-red-50"
              title="Delete"
            >
              <Trash2 className="h-4 w-4" strokeWidth={2} />
            </button>
          </>
        ) : null}
        <a
          href={link.url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-w-[108px] items-center justify-center rounded-md border border-blue-200 bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700 transition hover:bg-blue-100"
        >
          Open
        </a>
      </div>
    </article>
  );
}
