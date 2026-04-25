import { Modal, Button } from './index';

const DeleteModal = ({ title, description, onClose, onConfirm, isPending }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
    <div className="bg-white w-full max-w-md rounded-xl shadow-2xl flex flex-col items-center text-center p-8 relative">
      
      {/* Icon */}
      <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-5">
        <span className="material-symbols-outlined text-red-500 text-3xl">delete_forever</span>
      </div>

      {/* Text */}
      <h2 className="text-xl font-bold text-[#0b1c30] mb-2">{title}</h2>
      <p className="text-sm text-slate-500 mb-8 leading-relaxed">{description}</p>

      {/* Buttons */}
      <div className="flex gap-3 w-full">
        <button
          onClick={onClose}
          className="flex-1 py-2.5 px-4 rounded-lg border border-slate-200 text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-all"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          disabled={isPending}
          className="flex-1 py-2.5 px-4 rounded-lg bg-red-500 text-white text-sm font-semibold hover:bg-red-600 disabled:opacity-50 transition-all"
        >
          {isPending ? 'Deleting…' : 'Delete'}
        </button>
      </div>

      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
      >
        <span className="material-symbols-outlined text-xl">close</span>
      </button>
    </div>
  </div>
);

export default DeleteModal;