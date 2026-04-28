import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Calendar, Package, DollarSign, Star, TrendingUp, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Button, Badge, Card, Spinner } from '../../components/ui';
import { CustomerHistoryChart } from './CustomerHistoryChart';

const CustomerDashboardPage = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Fetch customer history
  const { data: history, isLoading: historyLoading } = useQuery({
    queryKey: ['customerHistory'],
    queryFn: async () => {
      try {
        const response = await api.get('/customerhistory');
        return response.data.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to fetch history');
      }
    },
  });

  // Fetch service history only
  const { data: serviceHistory, isLoading: serviceLoading } = useQuery({
    queryKey: ['serviceHistory'],
    queryFn: async () => {
      try {
        const response = await api.get('/customerhistory/service');
        return response.data.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to fetch service history');
      }
    },
  });

  // Fetch purchase history only
  const { data: purchaseHistory, isLoading: purchaseLoading } = useQuery({
    queryKey: ['purchaseHistory'],
    queryFn: async () => {
      try {
        const response = await api.get('/customerhistory/purchase');
        return response.data.data;
      } catch (error) {
        throw new Error(error.response?.data?.message || 'Failed to fetch purchase history');
      }
    },
  });

  // Calculate statistics
  const calculateStats = () => {
    if (!history) return null;

    const totalServices = history.serviceHistory?.length || 0;
    const totalPurchases = history.purchaseHistory?.length || 0;
    const totalSpent = history.purchaseHistory?.reduce((sum, item) => sum + (item.totalPrice || 0), 0) || 0;
    const completedServices = history.serviceHistory?.filter(s => s.status === 'Completed').length || 0;

    return {
      totalServices,
      totalPurchases,
      totalSpent,
      completedServices,
      averageServiceCost: totalServices > 0 ? 
        history.serviceHistory.reduce((sum, s) => sum + (s.cost || 0), 0) / totalServices : 0
    };
  };

  const stats = calculateStats();

  if (historyLoading || serviceLoading || purchaseLoading) {
    return <Spinner />;
  }

  return (
    <div>
      <PageHeader
        title="Customer Dashboard"
        subtitle="View your service history and purchase records"
      />

      {/* Tabs */}
      <div className="border-b border-slate-200 mb-6">
        <nav className="flex space-x-8">
          {['overview', 'services', 'purchases'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm capitalize ${
                activeTab === tab
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && stats && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Services</p>
                  <p className="text-2xl font-bold text-[#0b1c30]">{stats.totalServices}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Calendar size={24} className="text-blue-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Completed Services</p>
                  <p className="text-2xl font-bold text-[#0b1c30]">{stats.completedServices}</p>
                  <p className="text-xs text-slate-500">
                    {stats.totalServices > 0 ? 
                      `${Math.round((stats.completedServices / stats.totalServices) * 100)}% completion rate` 
                      : 'No services yet'
                    }
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircle size={24} className="text-green-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Parts Purchased</p>
                  <p className="text-2xl font-bold text-[#0b1c30]">{stats.totalPurchases}</p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Package size={24} className="text-purple-600" />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Spent</p>
                  <p className="text-2xl font-bold text-[#0b1c30]">${stats.totalSpent.toFixed(2)}</p>
                </div>
                <div className="p-3 bg-yellow-100 rounded-lg">
                  <DollarSign size={24} className="text-yellow-600" />
                </div>
              </div>
            </Card>
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Services */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-[#0b1c30] mb-4">Recent Services</h3>
              <div className="space-y-3">
                {history?.serviceHistory?.slice(0, 5).map((service) => (
                  <div key={service.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-[#0b1c30]">{service.serviceType}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(service.serviceDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge color={service.status === 'Completed' ? 'green' : 'yellow'}>
                        {service.status}
                      </Badge>
                      {service.cost && (
                        <p className="text-sm font-medium text-slate-600 mt-1">
                          ${service.cost.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
                {(!history?.serviceHistory || history.serviceHistory.length === 0) && (
                  <p className="text-slate-500 text-center py-4">No service history yet</p>
                )}
              </div>
            </Card>

            {/* Recent Purchases */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold text-[#0b1c30] mb-4">Recent Purchases</h3>
              <div className="space-y-3">
                {history?.purchaseHistory?.slice(0, 5).map((purchase) => (
                  <div key={purchase.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                    <div>
                      <p className="font-medium text-[#0b1c30]">{purchase.partName}</p>
                      <p className="text-xs text-slate-500">
                        {purchase.category} • Qty: {purchase.quantity}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(purchase.purchaseDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-600">
                        ${purchase.totalPrice.toFixed(2)}
                      </p>
                      <p className="text-xs text-slate-400">
                        ${purchase.unitPrice.toFixed(2)} each
                      </p>
                    </div>
                  </div>
                ))}
                {(!history?.purchaseHistory || history.purchaseHistory.length === 0) && (
                  <p className="text-slate-500 text-center py-4">No purchase history yet</p>
                )}
              </div>
            </Card>
          </div>

          {/* History Chart */}
          {history && (
            <CustomerHistoryChart 
              serviceHistory={history.serviceHistory} 
              purchaseHistory={history.purchaseHistory} 
            />
          )}
        </div>
      )}

      {/* Services Tab */}
      {activeTab === 'services' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#0b1c30]">Service History</h3>
            <Badge color="blue">
              {serviceHistory?.length || 0} services
            </Badge>
          </div>
          
          {serviceHistory?.length === 0 ? (
            <Card className="p-8 text-center">
              <Calendar size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">No service history available</p>
            </Card>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <tr>
                    {['Date', 'Service Type', 'Status', 'Cost'].map((h) => (
                      <th key={h} className="px-6 py-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {serviceHistory?.map((service) => (
                    <tr key={service.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-slate-400" />
                          <span>{new Date(service.serviceDate).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-[#0b1c30]">{service.serviceType}</td>
                      <td className="px-6 py-4">
                        <Badge color={service.status === 'Completed' ? 'green' : 'yellow'}>
                          {service.status}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {service.cost ? `$${service.cost.toFixed(2)}` : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Purchases Tab */}
      {activeTab === 'purchases' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#0b1c30]">Purchase History</h3>
            <Badge color="purple">
              {purchaseHistory?.length || 0} purchases
            </Badge>
          </div>
          
          {purchaseHistory?.length === 0 ? (
            <Card className="p-8 text-center">
              <Package size={48} className="mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">No purchase history available</p>
            </Card>
          ) : (
            <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <tr>
                    {['Date', 'Part Name', 'Category', 'Quantity', 'Unit Price', 'Total'].map((h) => (
                      <th key={h} className="px-6 py-4">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {purchaseHistory?.map((purchase) => (
                    <tr key={purchase.id} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-slate-400" />
                          <span>{new Date(purchase.purchaseDate).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-[#0b1c30]">{purchase.partName}</td>
                      <td className="px-6 py-4">
                        <Badge color="gray">{purchase.category}</Badge>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{purchase.quantity}</td>
                      <td className="px-6 py-4 text-slate-600">${purchase.unitPrice.toFixed(2)}</td>
                      <td className="px-6 py-4 font-medium text-slate-600">
                        ${purchase.totalPrice.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomerDashboardPage;
