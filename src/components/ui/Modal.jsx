import { X } from 'lucide-react';

const Modal = ({ title, subtitle, onClose, children, footer }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    {/* Backdrop */}
    <div
      className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm"
      onClick={onClose}
    />

    {/* Modal */}
    <div className="relative w-full max-w-lg bg-white rounded-xl shadow-[0px_32px_64px_-12px_rgba(11,28,48,0.25)] overflow-hidden flex flex-col">

      {/* Header */}
      <div className="flex items-start justify-between px-8 py-6 border-b border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-[#0b1c30]">{title}</h2>
          {subtitle && <p className="text-sm text-slate-400 mt-1">{subtitle}</p>}
        </div>
        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors">
          <X size={20} />
        </button>
      </div>

      {/* Body */}
      <div className="p-8 overflow-y-auto max-h-[70vh]">
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className="px-8 py-5 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          {footer}
        </div>
      )}

    </div>
  </div>
);

export default Modal;