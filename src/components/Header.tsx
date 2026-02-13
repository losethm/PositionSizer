export default function Header() {
  return (
    <div className="border-b border-zinc-800/80 bg-zinc-900/50 backdrop-blur-sm sticky top-0 z-10">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-xs font-bold text-zinc-900">
            PS
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wide text-zinc-100">POSITION SIZER</h1>
            <p className="text-xs text-zinc-500">Calculate. Size. Execute.</p>
          </div>
        </div>
        <div className="text-xs text-zinc-600">v1.0</div>
      </div>
    </div>
  );
}
