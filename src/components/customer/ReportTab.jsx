const ReportTab = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all ${
      active
        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
    }`}
  >
    <Icon size={15} />
    {label}
  </button>
);

export default ReportTab;
