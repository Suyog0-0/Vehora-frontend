import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Package, AlertTriangle, TrendingUp, RefreshCw, Check } from 'lucide-react';
import api from '../../api/axios';

const NotificationDropdown = ({ isOpen, onClose }) => {
  const queryClient = useQueryClient();
  const [readNotifications, setReadNotifications] = useState(new Set());

  // Fetch low stock notifications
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

  // Show toast notification when notifications are fetched
  const handleNotificationFetch = () => {
    if (notifications && notifications.length > 0 && typeof window !== 'undefined' && window.showToast) {
      window.showToast(`${notifications.length} low stock notifications loaded`, 'info', 2000);
    }
  };

  // Mark notification as read
  const markAsRead = (notificationId) => {
    setReadNotifications(prev => new Set(prev).add(notificationId));
    if (typeof window !== 'undefined' && window.showToast) {
      window.showToast('Notification marked as read', 'success', 2000);
    }
  };

  // Mark all as read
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
        return 'bg-red-100 text-red-800 border-red-200';
      case 'High':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'Critical':
        return <AlertTriangle size={14} className="text-red-600" />;
      case 'High':
        return <TrendingUp size={14} className="text-orange-600" />;
      case 'Medium':
        return <Package size={14} className="text-yellow-600" />;
      default:
        return <Package size={14} className="text-gray-600" />;
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div 
        className="fixed inset-0 z-40" 
        onClick={onClose}
      />
      <div className="fixed left-64 top-16 w-96 max-h-[80vh] bg-white rounded-lg shadow-2xl border border-slate-200 z-50 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center">
              <span className="material-symbols-outlined text-indigo-600" style={{ fontSize: '16px' }}>inventory_2</span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Low Stock Alerts</h3>
              <p className="text-xs text-slate-600">Stock below 10 units</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                refetch();
                handleNotificationFetch();
              }}
              className="p-1.5 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
              disabled={isLoading}
            >
              <RefreshCw size={14} className={isLoading ? 'animate-spin' : ''} />
            </button>
            {notifications && notifications.length > 0 && (
              <button
                onClick={markAllAsRead}
                className="p-1.5 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
                title="Mark all as read"
              >
                <Check size={14} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-y-auto max-h-[60vh]">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
            </div>
          ) : error ? (
            <div className="text-center py-8 px-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <AlertTriangle size={24} className="text-red-600" />
              </div>
              <h4 className="text-sm font-semibold text-slate-900 mb-1">Failed to Load</h4>
              <p className="text-xs text-slate-600 mb-3">Unable to fetch notifications</p>
              <button
                onClick={() => refetch()}
                className="px-3 py-1.5 bg-indigo-600 text-white text-xs rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : notifications && notifications.length > 0 ? (
            <div className="p-2">
              {/* Summary */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-3 mb-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-indigo-900">
                      {notifications.length} parts need restocking
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <span className="text-xs text-slate-600">
                        {notifications.filter(n => n.priority === 'Critical').length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span className="text-xs text-slate-600">
                        {notifications.filter(n => n.priority === 'High').length}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <span className="text-xs text-slate-600">
                        {notifications.filter(n => n.priority === 'Medium').length}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notifications List */}
              <div className="space-y-2">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`bg-white border rounded-lg p-3 hover:shadow-md transition-all ${
                      readNotifications.has(notification.id) 
                        ? 'border-slate-200 opacity-60' 
                        : 'border-indigo-200 bg-indigo-50/30'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex-shrink-0">
                        {getPriorityIcon(notification.priority)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-xs font-semibold text-slate-900 truncate flex-1 min-w-0">
                            {notification.name}
                          </h4>
                          <span className={`px-1.5 py-0.5 rounded-full text-xs font-medium border flex-shrink-0 ${getPriorityColor(notification.priority)}`}>
                            {notification.priority}
                          </span>
                        </div>
                        <div className="text-xs text-slate-600 space-y-0.5">
                          <p className="truncate">Category: {notification.category}</p>
                          <p>
                            Stock: <span className="font-medium text-red-600">{notification.stockQuantity}</span> units
                          </p>
                          <p>
                            Need: <span className="font-medium text-indigo-600">{notification.lowStockLevel}</span> more
                          </p>
                          <p className="truncate">Price: ${notification.price?.toFixed(2) || 'N/A'}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 flex-shrink-0 ml-2">
                        {!readNotifications.has(notification.id) && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded hover:bg-slate-200 transition-colors"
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
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <Package size={24} className="text-green-600" />
              </div>
              <h4 className="text-sm font-semibold text-slate-900 mb-1">All Good</h4>
              <p className="text-xs text-slate-600">No low stock items</p>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default NotificationDropdown;
