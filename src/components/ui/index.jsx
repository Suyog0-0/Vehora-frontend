import { X } from 'lucide-react';

export const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
    <div className="w-full max-w-lg rounded-xl bg-white shadow-2xl border border-slate-100">
      <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
        <h2 className="text-lg font-bold text-[#0b1c30]">{title}</h2>
        <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 transition-colors">
          <X size={20} />
        </button>
      </div>
      <div className="px-6 py-5">{children}</div>
    </div>
  </div>
);

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-8 flex items-end justify-between">
    <div>
      <h1 className="text-3xl font-black text-[#0b1c30]">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Button = ({ children, onClick, type = 'button', variant = 'primary', size = 'md', disabled = false, className = '' }) => {
  const base = 'inline-flex items-center gap-2 rounded-lg font-semibold transition-all active:scale-[0.98] focus:outline-none disabled:opacity-50';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-6 py-3 text-sm' };
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/20',
    secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100',
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
};

export const Field = ({ label, error, children }) => (
  <div className="space-y-1.5">
    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</label>
    {children}
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
);

export const Input = ({ error, className = '', ...props }) => (
  <input
    className={`w-full rounded-lg bg-slate-50 border px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-all ${error ? 'border-red-300' : 'border-transparent'} ${className}`}
    {...props}
  />
);

export const Select = ({ error, children, ...props }) => (
  <select
    className={`w-full rounded-lg bg-slate-50 border px-3 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all ${error ? 'border-red-300' : 'border-transparent'}`}
    {...props}>
    {children}
  </select>
);

export const Badge = ({ children, color = 'gray' }) => {
  const colors = {
    gray: 'bg-slate-100 text-slate-600',
    green: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-600',
    violet: 'bg-indigo-100 text-indigo-700',
    yellow: 'bg-amber-100 text-amber-700',
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[color]}`}>{children}</span>
  );
};

export const EmptyState = ({ message = 'No records found.' }) => (
  <div className="py-16 text-center text-sm text-slate-400">{message}</div>
);

export const Spinner = () => (
  <div className="flex justify-center py-16">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
  </div>
);

export const ErrorMsg = ({ message }) => (
  <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
    <span className="material-symbols-outlined text-red-500" style={{ fontSize: '16px' }}>error</span>
    {message}
  </div>
);