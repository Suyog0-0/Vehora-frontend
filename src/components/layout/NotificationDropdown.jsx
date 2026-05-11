import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Package, AlertTriangle, TrendingUp, RefreshCw, Check } from 'lucide-react';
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

  const handleNotificationFetch = () => {
    if (notifications && notifications.length > 0 && typeof window !== 'undefined' && window.showToast) {
      window.showToast(`${notifications.length} low stock notifications loaded`, 'info', 2000);
    }
  };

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

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical':
        return 'bg-red-900/40 text-red-300 border-red-700';
      case 'High':
        return 'bg-orange-900/40 text-orange-300 border-orange-700';
      case 'Medium':
        return 'bg-yellow-900/40 text-yellow-300 border-yellow-700';
      default:
        return 'bg-slate-700 text-slate-300 border-slate-600';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'Critical':
        return <AlertTriangle size={14} className="text-red-400" />;
      case 'High':
        return <TrendingUp size={14} className="text-orange-400" />;
      case 'Medium':
        return <Package size={14} className="text-yellow-400" />;
      default:
        return <Package size={14} className="text-slate-400" />;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Invisible backdrop — clicking anywhere outside closes the dropdown */}
      <div
        className="fixed inset-0 z-40"
        onClick={onClose}
      />

      {/*
       * Dropdown overlaps the sidebar from the top, matching its exact width (w-64)
       * and spanning the full viewport height (h-screen) so it covers the sidebar entirely.
       * Background and border mirror the sidebar's slate-900 / slate-800 dark theme.
       */}
      <div className="fixed left-0 top-0 w-64 h-screen bg-slate-900 border-r border-slate-800 shadow-2xl z-50 flex flex-col overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900 flex-shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 flex items-center justify-center">
              <span className="material-symbols-outlined text-indigo-400" style={{ fontSize: '16px' }}>inventory_2</span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">Low Stock Alerts</h3>
              <p className="text-xs text-slate-400">Stock below 10 units</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {notifications && notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
                title="Mark all as read"
              >
                <Check size={14} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800/50 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Scrollable content area fills the remaining height */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-500"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8 px-4">
              <div className="w-12 h-12 bg-red-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertTriangle size={24} className="text-red-400" />
              </div>
              <h4 className="text-sm font-semibold text-white mb-1">Failed to Load</h4>
              <p className="text-xs text-slate-400 mb-3">Unable to fetch notifications</p>
              <button
                onClick={() => refetch()}
                className="px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : notifications && notifications.length > 0 ? (
            <div className="p-2">
              {/* Priority summary bar */}
              <div className="bg-indigo-600/10 border border-indigo-500/30 rounded-lg p-3 mb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-indigo-300">
                      {notifications.length} parts need restocking
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span className="text-xs text-slate-400">
                        {notifications.filter(n => n.priority === 'Critical').length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span className="text-xs text-slate-400">
                        {notifications.filter(n => n.priority === 'High').length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-xs text-slate-400">
                        {notifications.filter(n => n.priority === 'Medium').length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Individual notification cards */}
              <div className="space-y-2">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`border rounded-lg p-3 hover:shadow-lg transition-all ${
                      readNotifications.has(notification.id)
                        ? 'bg-slate-800/30 border-slate-700 opacity-50'
                        : 'bg-slate-800/60 border-slate-700 hover:border-indigo-500/50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex-shrink-0">
                        {getPriorityIcon(notification.priority)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col gap-1 mb-1">
                          <h4 className="text-xs font-semibold text-white leading-snug">
                            {notification.name}
                          </h4>
                          <span className={`self-start px-1.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(notification.priority)}`}>
                            {notification.priority}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 space-y-0.5">
                          <p className="truncate">Category: {notification.category}</p>
                          <p>
                            Stock: <span className="font-medium text-red-400">{notification.stockQuantity}</span> units
                          </p>
                          <p>
                            Need: <span className="font-medium text-indigo-400">{notification.lowStockLevel}</span> more
                          </p>
                          <p className="truncate">Price: ${notification.price?.toFixed(2) || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 flex-shrink-0 ml-2">
                        {!readNotifications.has(notification.id) && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="px-2 py-1 bg-slate-700 text-slate-300 text-xs rounded hover:bg-slate-600 transition-colors"
                            title="Mark as read"
                          >
                            <Check size={12} />
                          </button>
                        )}
                        <button
                          onClick={() => window.location.href = `/parts?action=restock&id=${notification.id}`}
                          className="px-2 py-1 bg-indigo-600 text-white text-xs rounded hover:bg-indigo-700 transition-colors whitespace-nowrap"
                        >
                          Restock
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-8 px-4">
              <div className="w-12 h-12 bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-3">
                <Package size={24} className="text-green-400" />
              </div>
              <h4 className="text-sm font-semibold text-white mb-1">All Good</h4>
              <p className="text-xs text-slate-400">No low stock items</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationDropdown;