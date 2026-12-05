import { Check, X } from 'lucide-react';
import { useState } from 'react';

export const LIST = [
  ['gas', '🔥', 'Gas stove', 'LPG cooking'],
  ['jiko', '🪵', 'Jiko', 'Charcoal cooking'],
  ['electric', '⚡', 'Electric cooker', 'Plate or coil'],
  ['pressure', '🍲', 'Pressure cooker', 'Shortens long boils'],
  ['fridge', '🧊', 'Fridge', 'Needed to keep leftovers']
] as const;

export default function Appliances({ selected, onClose, onSave }: { selected: string[]; onClose: () => void; onSave: (a: string[]) => void }) {
  const [on, setOn] = useState(selected);
  return (
    <div role="dialog" aria-label="Select your appliances" className="fixed inset-0 z-30 mx-auto flex max-w-md flex-col overflow-y-auto bg-cream p-5">
      <div className="flex items-center justify-between"><p className="text-xl font-extrabold">Ba<span className="text-leaf">jet</span></p><button aria-label="Close" onClick={onClose}><X /></button></div>
      <h2 className="mt-3 text-2xl font-extrabold">Select your appliances</h2>
      <p className="text-sm text-stone-500">Your week and fuel estimate follow what you have.</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {LIST.map(([id, emoji, name, hint]) => {
          const active = on.includes(id);
          return (
            <button key={id} aria-pressed={active} onClick={() => setOn(active ? on.filter(x => x !== id) : [...on, id])}
              className={`rounded-2xl border-2 bg-white p-4 text-center shadow-sm ${active ? 'border-leaf' : 'border-transparent'}`}>
              <span className="text-5xl" aria-hidden>{emoji}</span>
              <span className={`mt-2 flex items-center justify-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${active ? 'bg-leaf text-white' : 'bg-stone-100'}`}>{name}{active && <Check size={12} />}</span>
              <span className="mt-1 block text-[11px] text-stone-400">{hint}</span>
            </button>
          );
        })}
      </div>
      <p className="mx-auto my-4 rounded-full bg-white px-4 py-1.5 text-sm shadow">{on.length} of {LIST.length} selected</p>
      <button className="btn mt-auto !py-3 !text-base" onClick={() => onSave(on)}>Next</button>
    </div>
  );
}
