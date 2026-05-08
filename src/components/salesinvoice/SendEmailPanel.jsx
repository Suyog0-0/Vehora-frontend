import { useState } from 'react';
import { Mail, MailCheck, X } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../api/axios';

const SendEmailPanel = ({ invoice, onClose }) => {
  const qc = useQueryClient();
  const [toEmail, setToEmail] = useState(invoice.emailSentTo || '');
  const [emailError, setEmailError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const sendMutation = useMutation({
    mutationFn: (email) =>
      api.post(`/salesinvoices/${invoice.id}/send-email`, { toEmail: email || null }),
    onSuccess: (res) => {
      setSuccessMsg(`Invoice sent to ${res.data.sentTo}`);
      qc.invalidateQueries(['salesinvoices']);
    },
    onError: (e) => setEmailError(e.response?.data?.message || 'Failed to send email.'),
  });

  const handleSend = () => {
    setEmailError('');
    setSuccessMsg('');
    if (toEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(toEmail)) {
      setEmailError('Please enter a valid email address.');
      return;
    }
    sendMutation.mutate(toEmail);
  };

  return (
    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 space-y-4">

      {/* Panel Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <Mail size={15} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-[#0b1c30]">Send Invoice by Email</p>
            <p className="text-xs text-slate-400">Defaults to customer's registered email</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-indigo-100 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      {/* Already Sent Status */}
      {invoice.emailSent && (
        <div className="flex items-center gap-2 bg-white border border-indigo-100 rounded-lg px-3 py-2 text-xs text-indigo-700">
          <MailCheck size={13} className="text-indigo-500" />
          <span>
            Last sent to <span className="font-semibold">{invoice.emailSentTo}</span>
            {invoice.emailSentAt && (
              <span className="text-slate-400 ml-1">
                on {new Date(invoice.emailSentAt).toLocaleDateString('en-IN', {
                  day: 'numeric', month: 'short', year: 'numeric',
                })}
              </span>
            )}
          </span>
        </div>
      )}

      {/* Email Input */}
      <div className="space-y-1">
        <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Recipient Email{' '}
          {!toEmail && (
            <span className="text-indigo-400">(uses customer email if blank)</span>
          )}
        </label>
        <input
          type="email"
          value={toEmail}
          onChange={(e) => {
            setToEmail(e.target.value);
            setEmailError('');
            setSuccessMsg('');
          }}
          placeholder="Override email address (optional)…"
          className="w-full bg-white border border-indigo-100 rounded-lg px-4 py-2.5 text-sm text-[#0b1c30] placeholder-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition-all"
        />
        {emailError && (
          <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
            <span className="material-symbols-outlined" style={{ fontSize: '13px' }}>error</span>
            {emailError}
          </p>
        )}
      </div>

      {/* Success Message */}
      {successMsg && (
        <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2 text-xs text-emerald-700 font-semibold">
          <MailCheck size={13} />
          {successMsg}
        </div>
      )}

      {/* Send Button */}
      <button
        onClick={handleSend}
        disabled={sendMutation.isPending}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
      >
        <Mail size={14} />
        {sendMutation.isPending
          ? 'Sending…'
          : invoice.emailSent
          ? 'Resend Invoice Email'
          : 'Send Invoice Email'}
      </button>

    </div>
  );
};

export default SendEmailPanel;