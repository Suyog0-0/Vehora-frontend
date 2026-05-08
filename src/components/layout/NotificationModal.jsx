import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { X, Package, AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react';
import api from '../../api/axios';

const NotificationModal = ({ isOpen, onClose }) => {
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
        return <AlertTriangle size={16} className="text-red-600" />;
      case 'High':
        return <TrendingUp size={16} className="text-orange-600" />;
      case 'Medium':
        return <Package size={16} className="text-yellow-600" />;
      default:
        return <Package size={16} className="text-gray-600" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
              <span className="material-symbols-outlined text-indigo-600" style={{ fontSize: '20px' }}>inventory_2</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900">Low Stock Notifications</h2>
              <p className="text-sm text-gray-600">Parts with stock below 10 units</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => refetch()}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
              disabled={isLoading}
            >
              <RefreshCw size={16} className={isLoading ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle size={32} className="text-red-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Failed to Load Notifications</h3>
              <p className="text-gray-600 mb-4">Unable to fetch low stock notifications. Please try again.</p>
              <button
                onClick={() => refetch()}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : notifications && notifications.length > 0 ? (
            <div className="space-y-4">
              {/* Summary */}
              <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold text-indigo-900">Summary</h3>
                    <p className="text-sm text-indigo-700">
                      {notifications.length} parts need restocking
                    </p>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <span className="text-gray-600">Critical: {notifications.filter(n => n.priority === 'Critical').length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                      <span className="text-gray-600">High: {notifications.filter(n => n.priority === 'High').length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="text-gray-600">Medium: {notifications.filter(n => n.priority === 'Medium').length}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notifications List */}
              <div className="space-y-3">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {getPriorityIcon(notification.priority)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-gray-900">{notification.name}</h4>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(notification.priority)}`}>
                              {notification.priority}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600 space-y-1">
                            <p>Category: {notification.category}</p>
                            <p>Current Stock: <span className="font-medium text-red-600">{notification.stockQuantity}</span> units</p>
                            <p>Need to order: <span className="font-medium text-indigo-600">{notification.lowStockLevel}</span> more units</p>
                            <p>Price: ${notification.price?.toFixed(2) || 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <button
                          onClick={() => window.location.href = `/parts?action=restock&id=${notification.id}`}
                          className="px-3 py-1 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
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
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Package size={32} className="text-green-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">All Stock Levels Good</h3>
              <p className="text-gray-600">No parts are currently below the 10-unit threshold.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationModal;
