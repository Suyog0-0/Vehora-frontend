const colors = {
  green: 'bg-emerald-50 text-emerald-600',
  red: 'bg-red-50 text-red-600',
  indigo: 'bg-indigo-50 text-indigo-600',
  amber: 'bg-amber-50 text-amber-600',
};

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-6 flex flex-col gap-4">
    <div className={`w-11 h-11 rounded-lg flex items-center justify-center ${colors[color]}`}>
      <Icon size={20} />
    </div>
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1">{label}</p>
      <p className="text-2xl font-black text-[#0b1c30]">{value}</p>
    </div>
  </div>
);

export default StatCard;
