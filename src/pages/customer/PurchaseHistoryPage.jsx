import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Receipt, Package, Calendar, DollarSign, Eye } from 'lucide-react';
import api from '../../api/axios';
import { PageHeader, Badge, Spinner, Modal } from '../../components/ui';

const PurchaseHistoryPage = () => {
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const { data: purchases, isLoading, error } = useQuery({
    queryKey: ['customerPurchaseHistory'],
    queryFn: async () => {
      const response = await api.get('/customerpurchasehistory');
      return response.data.data;
    },
  });

  const handleViewDetails = async (invoiceId) => {
    try {
      const response = await api.get(`/customerpurchasehistory/${invoiceId}`);
      setSelectedPurchase(response.data.data);
      setShowDetailModal(true);
    } catch (error) {
      console.error('Failed to fetch purchase details:', error);
    }
  };

  if (isLoading) return <Spinner />;
  
  if (error) {
    return (
      <div className="bg-white p-8 rounded-xl border border-slate-100 text-center">
        <Receipt size={48} className="mx-auto text-slate-300 mb-4" />
        <p className="text-slate-500">Failed to load purchase history</p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title="Purchase History"
        subtitle="View your purchase records and invoice details"
      />

      {!purchases || purchases.length === 0 ? (
        <div className="bg-white p-8 rounded-xl border border-slate-100 text-center">
          <Receipt size={48} className="mx-auto text-slate-300 mb-4" />
          <p className="text-slate-500">No purchase history available</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Purchases</p>
                  <p className="text-2xl font-bold text-[#0b1c30]">{purchases.length}</p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <Package size={24} className="text-blue-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Total Spent</p>
                  <p className="text-2xl font-bold text-[#0b1c30]">
                    Rs. {purchases.reduce((sum, p) => sum + p.totalAmount, 0).toFixed(2)}
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <DollarSign size={24} className="text-green-600" />
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600">Paid Invoices</p>
                  <p className="text-2xl font-bold text-[#0b1c30]">
                    {purchases.filter(p => p.isPaid).length}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <Receipt size={24} className="text-purple-600" />
                </div>
              </div>
            </div>
          </div>

          {/* Purchase History Table */}
          <div className="overflow-hidden rounded-xl border border-slate-100 bg-white shadow-[0px_20px_30px_rgba(19,27,46,0.05)]">
            <div className="px-6 py-4 border-b border-slate-100">
              <h3 className="text-lg font-semibold text-[#0b1c30]">Purchase Records</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4">Invoice ID</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Items</th>
                    <th className="px-6 py-4">Total Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {purchases.map((purchase) => (
                    <tr key={purchase.invoiceId} className="hover:bg-indigo-50/30 transition-colors">
                      <td className="px-6 py-4 font-medium text-[#0b1c30]">#{purchase.invoiceId}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Calendar size={16} className="text-slate-400" />
                          {new Date(purchase.invoiceDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          {purchase.items.slice(0, 2).map((item, index) => (
                            <div key={index} className="text-xs text-slate-600">
                              {item.partName} x{item.quantity}
                            </div>
                          ))}
                          {purchase.items.length > 2 && (
                            <div className="text-xs text-slate-400">
                              +{purchase.items.length - 2} more items
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-600">
                        Rs. {purchase.totalAmount.toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <Badge color={purchase.isPaid ? 'green' : 'yellow'}>
                          {purchase.isPaid ? 'Paid' : 'Pending'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleViewDetails(purchase.invoiceId)}
                          className="flex items-center gap-1 text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                        >
                          <Eye size={16} />
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Purchase Detail Modal */}
      {showDetailModal && selectedPurchase && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title={`Invoice #${selectedPurchase.invoiceId} Details`}
          size="lg"
        >
          <div className="space-y-6">
            {/* Invoice Header */}
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-sm font-medium text-slate-600">Customer Information</p>
                <p className="font-semibold text-[#0b1c30]">{selectedPurchase.customerName}</p>
                <p className="text-sm text-slate-500">{selectedPurchase.customerPhone}</p>
                <p className="text-sm text-slate-500">{selectedPurchase.vehicleNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium text-slate-600">Invoice Details</p>
                <p className="text-sm text-slate-500">Date: {new Date(selectedPurchase.invoiceDate).toLocaleDateString()}</p>
                <p className="text-sm text-slate-500">Created by: {selectedPurchase.createdBy}</p>
                <Badge color={selectedPurchase.isPaid ? 'green' : 'yellow'} className="mt-2">
                  {selectedPurchase.isPaid ? 'Paid' : 'Pending'}
                </Badge>
              </div>
            </div>

            {/* Items Table */}
            <div>
              <h4 className="font-semibold text-[#0b1c30] mb-4">Purchased Items</h4>
              <div className="overflow-hidden rounded-lg border border-slate-100">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <tr>
                      <th className="px-4 py-3">Part Name</th>
                      <th className="px-4 py-3">Category</th>
                      <th className="px-4 py-3">Quantity</th>
                      <th className="px-4 py-3">Unit Price</th>
                      <th className="px-4 py-3">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedPurchase.items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-4 py-3 font-medium">{item.partName}</td>
                        <td className="px-4 py-3">
                          <Badge color="gray">{item.category}</Badge>
                        </td>
                        <td className="px-4 py-3">{item.quantity}</td>
                        <td className="px-4 py-3">Rs. {item.unitPrice.toFixed(2)}</td>
                        <td className="px-4 py-3 font-medium">Rs. {item.totalPrice.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Summary */}
            <div className="space-y-2 pt-4 border-t border-slate-200">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Subtotal:</span>
                <span className="font-medium">Rs. {selectedPurchase.subTotal.toFixed(2)}</span>
              </div>
              {selectedPurchase.discountAmount > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Discount:</span>
                  <span className="font-medium text-green-600">-Rs. {selectedPurchase.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-slate-100">
                <span>Total Amount:</span>
                <span className="text-[#0b1c30]">Rs. {selectedPurchase.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {selectedPurchase.notes && (
              <div className="pt-4 border-t border-slate-200">
                <p className="text-sm font-medium text-slate-600 mb-2">Notes:</p>
                <p className="text-sm text-slate-600">{selectedPurchase.notes}</p>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default PurchaseHistoryPage;
