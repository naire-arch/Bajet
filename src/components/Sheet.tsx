import { X } from 'lucide-react';
import type { ReactNode } from 'react';

export default function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40" onClick={onClose}>
      <div role="dialog" aria-label={title} className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-cream p-5" onClick={e => e.stopPropagation()}>
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-lg font-bold">{title}</h2>
          <button aria-label="Close" onClick={onClose}><X /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
