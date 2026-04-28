import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Card } from '../../components/ui';

// Helper function to group data by month
const groupByMonth = (data, dateField, valueField) => {
  const grouped = {};
  
  data?.forEach(item => {
    const date = new Date(item[dateField]);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (!grouped[monthKey]) {
      grouped[monthKey] = { month: monthKey, count: 0, total: 0 };
    }
    
    grouped[monthKey].count += 1;
    grouped[monthKey].total += item[valueField] || 0;
  });
  
  return Object.values(grouped).sort((a, b) => a.month.localeCompare(b.month));
};

export const CustomerHistoryChart = ({ serviceHistory, purchaseHistory }) => {
  // Prepare chart data
  const chartData = useMemo(() => {
    const serviceData = groupByMonth(serviceHistory, 'serviceDate', 'cost');
    const purchaseData = groupByMonth(purchaseHistory, 'purchaseDate', 'totalPrice');
    
    // Merge service and purchase data
    const allMonths = new Set([
      ...serviceData.map(d => d.month),
      ...purchaseData.map(d => d.month)
    ]);
    
    return Array.from(allMonths).map(month => {
      const service = serviceData.find(d => d.month === month);
      const purchase = purchaseData.find(d => d.month === month);
      
      return {
        month,
        serviceCount: service?.count || 0,
        serviceTotal: service?.total || 0,
        purchaseCount: purchase?.count || 0,
        purchaseTotal: purchase?.total || 0,
        totalSpent: (service?.total || 0) + (purchase?.total || 0)
      };
    }).slice(-6); // Show last 6 months
  }, [serviceHistory, purchaseHistory]);

  // Format month for display
  const formatMonth = (monthStr) => {
    const [year, month] = monthStr.split('-');
    return new Date(year, month - 1).toLocaleDateString('en-US', { 
      month: 'short', 
      year: '2-digit' 
    });
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 border border-slate-200 rounded-lg shadow-lg">
          <p className="font-medium text-[#0b1c30] mb-2">{formatMonth(label)}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.name.includes('Count') ? entry.value : `$${entry.value.toFixed(2)}`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Service Activity Chart */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-[#0b1c30] mb-4">Service Activity</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="month" 
              tickFormatter={formatMonth}
              tick={{ fontSize: 12 }}
              stroke="#64748b"
            />
            <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="serviceCount" 
              fill="#3b82f6" 
              name="Services Count"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Purchase Activity Chart */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold text-[#0b1c30] mb-4">Purchase Activity</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="month" 
              tickFormatter={formatMonth}
              tick={{ fontSize: 12 }}
              stroke="#64748b"
            />
            <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
            <Tooltip content={<CustomTooltip />} />
            <Bar 
              dataKey="purchaseCount" 
              fill="#8b5cf6" 
              name="Purchases Count"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Spending Trend Chart */}
      <Card className="p-6 lg:col-span-2">
        <h3 className="text-lg font-semibold text-[#0b1c30] mb-4">Monthly Spending Trend</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis 
              dataKey="month" 
              tickFormatter={formatMonth}
              tick={{ fontSize: 12 }}
              stroke="#64748b"
            />
            <YAxis tick={{ fontSize: 12 }} stroke="#64748b" />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="serviceTotal" 
              stroke="#3b82f6" 
              strokeWidth={2}
              name="Service Spending"
              dot={{ fill: '#3b82f6', r: 4 }}
            />
            <Line 
              type="monotone" 
              dataKey="purchaseTotal" 
              stroke="#8b5cf6" 
              strokeWidth={2}
              name="Purchase Spending"
              dot={{ fill: '#8b5cf6', r: 4 }}
            />
            <Line 
              type="monotone" 
              dataKey="totalSpent" 
              stroke="#f59e0b" 
              strokeWidth={3}
              name="Total Spending"
              dot={{ fill: '#f59e0b', r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
};
