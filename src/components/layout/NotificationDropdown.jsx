import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Package, AlertTriangle, TrendingUp, RefreshCw, Check, CheckCheck } from 'lucide-react';
import api from '../../api/axios';

const NotificationDropdown = ({ isOpen, onClose }) => {
  const [readNotifications, setReadNotifications] = useState(new Set());

  const { data: notifications, isLoading, error, refetch } = useQuery({
    queryKey: ['lowStockNotifications'],
    queryFn: async () => {
      try {
        const response = await api.get('/notification/low-stock');
        if (response.data?.success && Array.isArray(response.data?.data)) {
          return response.data.data;
        }
        return [];
      } catch (error) {
        console.error('Failed to fetch notifications:', error);
        return [];
      }
    },
    enabled: isOpen,
  });

  const markAsRead = (notificationId) => {
    setReadNotifications(prev => new Set(prev).add(notificationId));
    if (typeof window !== 'undefined' && window.showToast) {
      window.showToast('Notification marked as read', 'success', 2000);
    }
  };

  const markAllAsRead = () => {
    const allIds = notifications?.map(n => n.id) || [];
    setReadNotifications(new Set(allIds));
    if (typeof window !== 'undefined' && window.showToast) {
      window.showToast('All notifications marked as read', 'success', 2000);
    }
  };

  // Returns Tailwind classes for the priority badge based on severity
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-900/40 text-red-300 border-red-700/60';
      case 'High':
        return 'bg-orange-900/40 text-orange-300 border-orange-700/60';
      case 'Medium':
        return 'bg-yellow-900/40 text-yellow-300 border-yellow-700/60';
      default:
        return 'bg-slate-700/60 text-slate-300 border-slate-600/60';
    }
  };

  // Returns the matching lucide icon for each priority level
  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'Critical':
        return <AlertTriangle size={13} className="text-red-400" />;
      case 'High':
        return <TrendingUp size={13} className="text-orange-400" />;
      case 'Medium':
        return <Package size={13} className="text-yellow-400" />;
      default:
        return <Package size={13} className="text-slate-400" />;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Closes the dropdown when clicking outside */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      <div
        className="fixed z-50 flex flex-col overflow-hidden"
        style={{
          left: '56px',
          width: '200px',
          top: '60px',
          bottom: '168px',
          borderRadius: '10px',
          background: 'linear-gradient(160deg, #1e2640 0%, #161d30 55%, #111827 100%)',
          border: '1px solid rgba(99,102,241,0.25)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.65), inset 0 1px 0 rgba(99,102,241,0.1)',
        }}
      >
        {/* Top indigo accent line */}
        <div style={{
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, #6366f1 40%, #818cf8 60%, transparent 100%)',
          borderRadius: '10px 10px 0 0',
          flexShrink: 0,
        }} />

        {/* Header — title, mark-all-read, and close */}
        <div
          className="flex items-center justify-between px-2.5 py-2 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(99,102,241,0.12)' }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)', boxShadow: '0 2px 6px rgba(99,102,241,0.4)' }}
            >
              <span className="material-symbols-outlined text-white" style={{ fontSize: '12px' }}>inventory_2</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-white leading-none truncate">Low Stock Alerts</h3>
              <p style={{ color: 'rgba(148,163,184,0.6)', fontSize: '9px', marginTop: '1px' }}>Stock below 10 units</p>
            </div>
          </div>
          <div className="flex items-center gap-0.5 flex-shrink-0">
            {notifications && notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                title="Mark all as read"
                className="p-1 rounded transition-colors"
                style={{ color: 'rgba(148,163,184,0.55)' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.15)'; e.currentTarget.style.color = '#a5b4fc'; }}
                onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'rgba(148,163,184,0.55)'; }}
              >
                <Check size={11} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded transition-colors"
              style={{ color: 'rgba(148,163,184,0.55)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; e.currentTarget.style.color = '#f87171'; }}
              onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'rgba(148,163,184,0.55)'; }}
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* Main scrollable area */}
        <div
          className="flex-1 overflow-y-auto"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(99,102,241,0.3) transparent' }}
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <div
                className="animate-spin rounded-full h-5 w-5"
                style={{ border: '2px solid rgba(99,102,241,0.15)', borderTopColor: '#6366f1' }}
              />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full px-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center mb-2" style={{ background: 'rgba(239,68,68,0.1)' }}>
                <AlertTriangle size={16} className="text-red-400" />
              </div>
              <h4 className="text-xs font-semibold text-white mb-1">Failed to Load</h4>
              <p className="mb-2 text-center" style={{ color: 'rgba(148,163,184,0.65)', fontSize: '10px' }}>Unable to fetch notifications</p>
              <button
                onClick={() => refetch()}
                className="px-2.5 py-1 text-white rounded-lg"
                style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)', fontSize: '10px' }}
              >
                Retry
              </button>
            </div>
          ) : notifications && notifications.length > 0 ? (
            <div className="p-1.5 flex flex-col min-h-full">
              {/* Summary row — total count + per-priority dot breakdown */}
              <div
                className="rounded-lg p-2 mb-1.5"
                style={{
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.13), rgba(79,70,229,0.07))',
                  border: '1px solid rgba(99,102,241,0.2)',
                }}
              >
                <div className="flex items-center justify-between">
                  <p className="font-semibold" style={{ color: '#a5b4fc', fontSize: '10px' }}>
                    {notifications.length} need restocking
                  </p>
                  <div className="flex gap-1.5">
                    {[
                      { color: '#ef4444', priority: 'Critical' },
                      { color: '#f97316', priority: 'High' },
                      { color: '#eab308', priority: 'Medium' },
                    ].map(({ color, priority }) => (
                      <div key={priority} className="flex items-center gap-0.5">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
                        <span style={{ color: 'rgba(148,163,184,0.75)', fontSize: '10px' }}>
                          {notifications.filter(n => n.priority === priority).length}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Notification cards */}
              <div className="space-y-1.5">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="rounded-lg p-2 transition-all duration-200"
                    style={{
                      background: readNotifications.has(notification.id)
                        ? 'rgba(22,28,46,0.4)'
                        : 'linear-gradient(135deg, rgba(30,38,58,0.95), rgba(20,27,44,0.98))',
                      border: '1px solid rgba(99,102,241,0.12)',
                      opacity: readNotifications.has(notification.id) ? 0.45 : 1,
                    }}
                  >
                    <div className="flex items-start gap-1.5">
                      {/* Colored icon reflecting priority severity */}
                      <div
                        className="mt-0.5 w-4 h-4 rounded flex items-center justify-center flex-shrink-0"
                        style={{
                          background:
                            notification.priority === 'Critical' ? 'rgba(239,68,68,0.13)' :
                            notification.priority === 'High'     ? 'rgba(249,115,22,0.13)' :
                                                                   'rgba(234,179,8,0.13)',
                        }}
                      >
                        {getPriorityIcon(notification.priority)}
                      </div>

                      {/* Product name, priority badge, and stock details */}
                      <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-white truncate leading-snug" style={{ fontSize: '11px' }}>
                          {notification.name}
                        </h4>
                        <span
                          className={`inline-block mt-0.5 px-1 py-px rounded-full border font-semibold ${getPriorityColor(notification.priority)}`}
                          style={{ fontSize: '9px' }}
                        >
                          {notification.priority}
                        </span>
                        <div className="mt-1 space-y-px" style={{ fontSize: '10px', color: 'rgba(148,163,184,0.7)' }}>
                          <p className="truncate">Cat: {notification.category}</p>
                          <p>Stock: <span className="font-semibold text-red-400">{notification.stockQuantity}</span></p>
                          <p>Need: <span className="font-semibold" style={{ color: '#a5b4fc' }}>{notification.lowStockLevel}</span> more</p>
                          <p>Price: ${notification.price?.toFixed(2) || 'N/A'}</p>
                        </div>
                      </div>

                      {/* Per-card actions: mark as read + restock shortcut */}
                      <div className="flex flex-col gap-1 flex-shrink-0">
                        {!readNotifications.has(notification.id) && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            title="Mark as read"
                            className="p-0.5 rounded transition-colors"
                            style={{ background: 'rgba(99,102,241,0.1)', color: 'rgba(165,180,252,0.7)' }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.22)'; e.currentTarget.style.color = '#a5b4fc'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.1)'; e.currentTarget.style.color = 'rgba(165,180,252,0.7)'; }}
                          >
                            <Check size={10} />
                          </button>
                        )}
                        <button
                          onClick={() => window.location.href = `/parts?action=restock&id=${notification.id}`}
                          className="px-1.5 py-0.5 text-white rounded transition-colors whitespace-nowrap"
                          style={{
                            background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
                            fontSize: '9px',
                            boxShadow: '0 2px 6px rgba(99,102,241,0.3)',
                          }}
                          onMouseEnter={e => e.currentTarget.style.background = 'linear-gradient(135deg,#4338ca,#4f46e5)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'linear-gradient(135deg,#4f46e5,#6366f1)'}
                        >
                          Restock
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Stretches to fill whatever space is left below the last card */}
              <div
                className="flex flex-col items-center justify-center flex-1 mt-1"
                style={{ borderTop: '1px solid rgba(99,102,241,0.08)' }}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center mb-1.5"
                  style={{ background: 'rgba(99,102,241,0.12)' }}
                >
                  <CheckCheck size={14} style={{ color: 'rgba(165,180,252,0.55)' }} />
                </div>
                <p style={{ color: 'rgba(148,163,184,0.55)', fontSize: '11px' }}>
                  No more alerts
                </p>
              </div>
            </div>
          ) : (
            // No low-stock items at all — centered empty state
            <div className="flex flex-col items-center justify-center h-full px-3 text-center">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center mb-2"
                style={{ background: 'rgba(34,197,94,0.1)' }}
              >
                <Package size={18} className="text-green-400" />
              </div>
              <h4 className="text-xs font-semibold text-white mb-1">All Good</h4>
              <p style={{ color: 'rgba(148,163,184,0.65)', fontSize: '10px' }}>No low stock items</p>
            </div>
          )}
        </div>

        {/* Bottom indigo accent line */}
        <div style={{
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.18), transparent)',
          flexShrink: 0,
        }} />
      </div>
    </>
  );
};

export default NotificationDropdown;