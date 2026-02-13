interface SkewSliderProps {
  value: string;
  onChange: (value: string) => void;
}

export default function SkewSlider({ value, onChange }: SkewSliderProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <input
          type="range"
          min="1"
          max="10"
          step="0.1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1"
        />
        <input
          type="number"
          min="1"
          max="10"
          step="0.1"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-16 bg-zinc-800/60 border border-zinc-700 rounded-lg px-2 py-1.5 text-sm text-zinc-100 text-center focus:outline-none focus:ring-2 focus:ring-amber-500/30"
        />
      </div>
      <div className="flex justify-between text-xs text-zinc-600">
        <span>Even</span>
        <span>Heavy Skew</span>
      </div>
    </div>
  );
}
