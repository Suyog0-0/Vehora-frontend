import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Package, AlertTriangle, TrendingUp, Check, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const NotificationDropdown = ({ isOpen, onClose, onReadCountChange }) => {
  const [readNotifications, setReadNotifications] = useState(new Set());
  const navigate = useNavigate();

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
    setReadNotifications(prev => {
      // Only count this as a new read if it wasn't already marked
      if (!prev.has(notificationId)) {
        const updated = new Set(prev).add(notificationId);
        // Increment the bell badge by exactly 1 for this one item
        onReadCountChange?.(updated.size);
        return updated;
      }
      return prev;
    });
    if (typeof window !== 'undefined' && window.showToast) {
      window.showToast('Notification marked as read', 'success', 2000);
    }
  };

  const markAllAsRead = () => {
    const allIds = notifications?.map(n => n.id) || [];
    const updated = new Set(allIds);
    setReadNotifications(updated);
    // Send the full read count so Sidebar can zero out the badge
    onReadCountChange?.(updated.size);
    if (typeof window !== 'undefined' && window.showToast) {
      window.showToast('All notifications marked as read', 'success', 2000);
    }
  };

  // Navigate to parts page — PartsPage reads ?action=restock&id= and opens the restock modal
  const handleRestock = (notification) => {
    onClose();
    navigate(`/parts?action=restock&id=${notification.id}`);
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-900/40 text-red-300 border-red-700/60';
      case 'High':     return 'bg-orange-900/40 text-orange-300 border-orange-700/60';
      case 'Medium':   return 'bg-yellow-900/40 text-yellow-300 border-yellow-700/60';
      default:         return 'bg-slate-700/60 text-slate-300 border-slate-600/60';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'Critical': return <AlertTriangle size={13} className="text-red-400" />;
      case 'High':     return <TrendingUp size={13} className="text-orange-400" />;
      default:         return <Package size={13} className="text-yellow-400" />;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />

      <div
        className="fixed z-50 flex flex-col overflow-hidden"
        style={{
          left: '56px',
          width: '210px',
          top: '60px',
          bottom: '240px',
          borderRadius: '10px',
          background: 'linear-gradient(160deg, rgba(30,38,64,0.80) 0%, rgba(22,29,48,0.76) 55%, rgba(17,24,39,0.72) 100%)',
          border: '1px solid rgba(99,102,241,0.18)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.40), inset 0 1px 0 rgba(99,102,241,0.07)',
          backdropFilter: 'blur(14px)',
        }}
      >
        {/* Top accent */}
        <div style={{
          height: '2px',
          background: 'linear-gradient(90deg, transparent 0%, #6366f1 40%, #818cf8 60%, transparent 100%)',
          borderRadius: '10px 10px 0 0',
          flexShrink: 0,
        }} />

        {/* Header */}
        <div
          className="flex items-center justify-between px-2.5 py-2 flex-shrink-0"
          style={{ borderBottom: '1px solid rgba(99,102,241,0.09)' }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <div
              className="w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #4f46e5, #6366f1)', boxShadow: '0 2px 6px rgba(99,102,241,0.30)' }}
            >
              <span className="material-symbols-outlined text-white" style={{ fontSize: '12px' }}>inventory_2</span>
            </div>
            <div className="min-w-0">
              <h3 className="text-xs font-bold text-white leading-none truncate">Low Stock Alerts</h3>
              <p style={{ color: 'rgba(148,163,184,0.50)', fontSize: '9px', marginTop: '1px' }}>Stock below 10 units</p>
            </div>
          </div>
          <div className="flex items-center gap-0.5 flex-shrink-0">
            {notifications && notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                title="Mark all as read"
                className="p-1 rounded transition-colors"
                style={{ color: 'rgba(148,163,184,0.50)' }}
                onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.15)'; e.currentTarget.style.color = '#a5b4fc'; }}
                onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'rgba(148,163,184,0.50)'; }}
              >
                <Check size={11} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1 rounded transition-colors"
              style={{ color: 'rgba(148,163,184,0.50)' }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.12)'; e.currentTarget.style.color = '#f87171'; }}
              onMouseLeave={e => { e.currentTarget.style.background = ''; e.currentTarget.style.color = 'rgba(148,163,184,0.50)'; }}
            >
              <X size={12} />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div
          className="flex-1 overflow-y-auto"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(99,102,241,0.22) transparent' }}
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
              {/* Summary */}
              <div
                className="rounded-lg p-2 mb-1.5"
                style={{
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.09), rgba(79,70,229,0.04))',
                  border: '1px solid rgba(99,102,241,0.13)',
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
                    ].map(({ color, priority }) => {
                      const count = notifications.filter(n => n.priority === priority).length;
                      if (count === 0) return null;
                      return (
                        <div key={priority} className="flex items-center gap-0.5">
                          <div className="w-1.5 h-1.5 rounded-full" style={{ background: color, boxShadow: `0 0 4px ${color}` }} />
                          <span style={{ color: 'rgba(148,163,184,0.75)', fontSize: '10px' }}>{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Cards */}
              <div className="space-y-1.5">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="rounded-lg p-2 transition-all duration-200"
                    style={{
                      background: readNotifications.has(notification.id)
                        ? 'rgba(22,28,46,0.28)'
                        : 'linear-gradient(135deg, rgba(30,38,58,0.70), rgba(20,27,44,0.72))',
                      border: '1px solid rgba(99,102,241,0.09)',
                      opacity: readNotifications.has(notification.id) ? 0.45 : 1,
                    }}
                  >
                    <div className="flex items-start gap-1.5">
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
                          <p>Price: Rs.{notification.price?.toFixed(2) || 'N/A'}</p>
                        </div>
                      </div>

                      <div className="flex flex-col gap-1 flex-shrink-0">
                        {!readNotifications.has(notification.id) && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            title="Mark as read"
                            className="px-2 py-1 rounded transition-colors flex items-center gap-1 whitespace-nowrap"
                            style={{ background: 'rgba(99,102,241,0.20)', color: '#a5b4fc', fontSize: '9px', fontWeight: '500' }}
                            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.35)'; e.currentTarget.style.color = '#c7d2fe'; }}
                            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(99,102,241,0.20)'; e.currentTarget.style.color = '#a5b4fc'; }}
                          >
                            <Check size={11} />
                            <span>Read</span>
                          </button>
                        )}
                        {/* Opens the restock modal of that specific part on the parts page */}
                        <button
                          onClick={() => handleRestock(notification)}
                          title="Open restock modal"
                          className="px-1.5 py-0.5 text-white rounded transition-colors whitespace-nowrap"
                          style={{
                            background: 'linear-gradient(135deg, #4f46e5, #6366f1)',
                            fontSize: '9px',
                            boxShadow: '0 2px 6px rgba(99,102,241,0.22)',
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

              <div
                className="flex flex-col items-center justify-center flex-1 mt-1"
                style={{ borderTop: '1px solid rgba(99,102,241,0.07)' }}
              >
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center mb-1.5"
                  style={{ background: 'rgba(99,102,241,0.09)' }}
                >
                  <CheckCheck size={14} style={{ color: 'rgba(165,180,252,0.45)' }} />
                </div>
                <p style={{ color: 'rgba(148,163,184,0.48)', fontSize: '11px' }}>No more alerts</p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full px-3 text-center">
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center mb-2"
                style={{ background: 'rgba(34,197,94,0.10)' }}
              >
                <Package size={18} className="text-green-400" />
              </div>
              <h4 className="text-xs font-semibold text-white mb-1">All Good</h4>
              <p style={{ color: 'rgba(148,163,184,0.65)', fontSize: '10px' }}>No low stock items</p>
            </div>
          )}
        </div>

        {/* Bottom accent */}
        <div style={{
          height: '1px',
          background: 'linear-gradient(90deg, transparent, rgba(99,102,241,0.14), transparent)',
          flexShrink: 0,
        }} />
      </div>
    </>
  );
};

export default NotificationDropdown;