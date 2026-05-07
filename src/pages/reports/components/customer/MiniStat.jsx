const colors = {
  indigo: 'bg-indigo-50 text-indigo-600',
  green:  'bg-emerald-50 text-emerald-600',
  red:    'bg-red-50 text-red-600',
  amber:  'bg-amber-50 text-amber-600',
};

const MiniStat = ({ label, value, color }) => (
  <div className={`rounded-xl px-5 py-4 ${colors[color]}`}>
    <p className="text-xs font-semibold uppercase tracking-wider opacity-70 mb-1">{label}</p>
    <p className="text-xl font-black">{value}</p>
  </div>
);

export default MiniStat;
