import { X } from 'lucide-react';

// ─── Modal ────────────────────────────────────────────────────────────────────
export { default as Modal } from './Modal';
export { default as DeleteModal } from './DeleteModal';

// ─── PageHeader ───────────────────────────────────────────────────────────────
export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-8 flex items-end justify-between">
    <div>
      <h1 className="text-3xl font-black text-[#0b1c30]">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
    </div>
    {action}
  </div>
);

// ─── Button ───────────────────────────────────────────────────────────────────
export const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  className = '',
  ...rest
}) => {
  const base =
    'inline-flex items-center gap-2 rounded-lg font-semibold transition-all active:scale-[0.98] focus:outline-none disabled:opacity-50';
  const sizes = { sm: 'px-3 py-1.5 text-xs', md: 'px-5 py-2.5 text-sm', lg: 'px-8 py-3 text-sm' };
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-600/20',
    secondary: 'bg-slate-100 text-slate-600 hover:bg-slate-200',
    danger: 'bg-red-50 text-red-600 hover:bg-red-100',
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

// ─── Field ────────────────────────────────────────────────────────────────────
export const Field = ({ label, error, children }) => (
  <div className="space-y-1.5">
    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
      {label}
    </label>
    {children}
    {error && <p className="text-xs text-red-500">{error}</p>}
  </div>
);

// ─── Input ────────────────────────────────────────────────────────────────────
export const Input = ({ error, className = '', ...props }) => (
  <input
    className={`w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${
      error ? 'ring-1 ring-red-400' : ''
    } ${className}`}
    {...props}
  />
);

// ─── Select ───────────────────────────────────────────────────────────────────
export const Select = ({ error, children, ...props }) => (
  <select
    className={`w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm text-[#0b1c30] focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all ${
      error ? 'ring-1 ring-red-400' : ''
    }`}
    {...props}
  >
    {children}
  </select>
);

// ─── Textarea ─────────────────────────────────────────────────────────────────
export const Textarea = ({ error, className = '', rows = 4, ...props }) => (
  <textarea
    rows={rows}
    className={`w-full rounded-lg bg-slate-100 border-none px-4 py-3 text-sm text-[#0b1c30] placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 focus:bg-white transition-all resize-none ${
      error ? 'ring-1 ring-red-400' : ''
    } ${className}`}
    {...props}
  />
);

// ─── Badge ────────────────────────────────────────────────────────────────────
export const Badge = ({ children, color = 'gray' }) => {
  const colors = {
    gray: 'bg-slate-100 text-slate-600',
    green: 'bg-emerald-100 text-emerald-700',
    red: 'bg-red-100 text-red-600',
    violet: 'bg-indigo-100 text-indigo-700',
    yellow: 'bg-amber-100 text-amber-700',
  };
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${colors[color]}`}>
      {children}
    </span>
  );
};

// ─── EmptyState ───────────────────────────────────────────────────────────────
export const EmptyState = ({ message = 'No records found.' }) => (
  <div className="py-16 text-center text-sm text-slate-400">{message}</div>
);

// ─── Spinner ──────────────────────────────────────────────────────────────────
export const Spinner = () => (
  <div className="flex justify-center py-16">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
  </div>
);

// ─── Card ────────────────────────────────────────────────────────────────────
export const Card = ({ children, className = '', ...props }) => (
  <div className={`bg-white rounded-xl border border-slate-100 shadow-sm ${className}`} {...props}>
    {children}
  </div>
);

// ─── ErrorMsg ─────────────────────────────────────────────────────────────────
export const ErrorMsg = ({ message }) => (
  <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
    <span className="material-symbols-outlined text-red-500" style={{ fontSize: '16px' }}>
      error
    </span>
    {message}
  </div>
);