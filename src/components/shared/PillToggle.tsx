interface PillOption {
  value: string;
  label: string;
}

interface PillToggleProps {
  options: PillOption[];
  value: string;
  onChange: (value: string) => void;
  colors?: Record<string, string>;
}

export default function PillToggle({ options, value, onChange, colors }: PillToggleProps) {
  return (
    <div className="flex rounded-lg overflow-hidden border border-zinc-700">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={`px-4 py-2 text-sm font-semibold transition-all duration-150 flex-1 ${
            value === opt.value
              ? colors?.[opt.value] || 'bg-zinc-100 text-zinc-900'
              : 'bg-zinc-800/50 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
