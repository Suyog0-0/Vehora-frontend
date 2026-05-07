const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const YEARS = Array.from({ length: 6 }, (_, i) => new Date().getFullYear() - i);

const selectClass =
  'rounded-lg bg-slate-100 border-none px-4 py-2.5 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all';

const PeriodFilter = ({ period, date, setDate, year, setYear, month, setMonth, yearOnly, setYearOnly }) => (
  <div className="bg-white rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)] p-5 mb-6 flex flex-wrap gap-4 items-end">
    <span className="material-symbols-outlined text-indigo-400">filter_list</span>

    {period === 'daily' && (
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Date</label>
        <input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
          className={selectClass}
        />
      </div>
    )}

    {period === 'monthly' && (
      <>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Year</label>
          <select value={year} onChange={e => setYear(Number(e.target.value))} className={selectClass}>
            {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Month</label>
          <select value={month} onChange={e => setMonth(Number(e.target.value))} className={selectClass}>
            {MONTHS.map((m, i) => <option key={i + 1} value={i + 1}>{m}</option>)}
          </select>
        </div>
      </>
    )}

    {period === 'yearly' && (
      <div className="flex flex-col gap-1">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Year</label>
        <select value={yearOnly} onChange={e => setYearOnly(Number(e.target.value))} className={selectClass}>
          {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>
    )}
  </div>
);

export default PeriodFilter;
