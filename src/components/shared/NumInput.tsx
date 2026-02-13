interface NumInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  step?: string;
  min?: string;
  prefix?: string;
  error?: string;
}

export default function NumInput({ value, onChange, placeholder, step, min, prefix, error }: NumInputProps) {
  return (
    <div className="relative">
      {prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 text-sm pointer-events-none">
          {prefix}
        </span>
      )}
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        step={step || 'any'}
        min={min}
        className={`w-full bg-zinc-800/60 border rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-2 transition-all ${
          prefix ? 'pl-7' : ''
        } ${
          error
            ? 'border-red-500/60 focus:ring-red-500/30'
            : 'border-zinc-700 focus:ring-amber-500/30 focus:border-amber-500/50'
        }`}
      />
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}
