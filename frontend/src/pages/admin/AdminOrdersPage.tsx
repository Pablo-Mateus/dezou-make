import { useEffect, useState } from 'react';
import { getAllOrders } from '../../features/admin/services/adminApi';

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("all")

  useEffect(() => {
    let mounted = true;
    getAllOrders()
      .then(data => {
        if (mounted) {
          setOrders(data);
          setLoading(false);
        }
      })
      .catch(err => {
        console.error("Failed fetching orders", err);
        setLoading(false);
      });

    return () => { mounted = false; };
  }, []);

  const filteredOrders = statusFilter === "all"
    ? orders
    : orders.filter(order => order.status.toLowerCase() === statusFilter.toLowerCase());


  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Histórico de Pedidos</h1>
          <p className="text-sm text-gray-500 mt-1">Monitore e acompanhe as vendas efetuadas.</p>
        </div>
      </div>

      <div className="flex items-center mb-6">
        <label htmlFor="opcoes" className="text-lg font-bold pr-4 text-gray-600">Filtrar por:</label>
        <select
          name="opcoes"
          id="opcoes"
          className="border border-gray-300 rounded-lg py-2 px-4 text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Todos os Pedidos</option>
          <option value="pending">Pendente (Pending)</option>
          <option value="paid">Pago (Paid)</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-4 px-4 font-semibold text-gray-600">ID do Pedido</th>
              <th className="py-4 px-4 font-semibold text-gray-600">Cliente (WhatsApp)</th>
              <th className="py-4 px-4 font-semibold text-gray-600">Cliente (Nome)</th>
              <th className="py-4 px-4 font-semibold text-gray-600">Data</th>
              <th className="py-4 px-4 font-semibold text-gray-600">Status</th>
              <th className="py-4 px-4 font-semibold text-gray-600 text-right">Valor Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-gray-500">Carregando pedidos...</td>
              </tr>
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-10 text-gray-500">Nenhum pedido encontrado.</td>
              </tr>
            ) : (
              filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4 text-sm font-mono text-gray-500">{order.id}</td>
                  <td className="py-4 px-4 text-sm font-medium text-gray-900">{order.customerEmail}</td>
                  <td className="py-4 px-4 text-sm font-medium text-gray-900">{order.customerName}</td>
                  <td className="py-4 px-4 text-sm text-gray-500">
                    {order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR') : '-'}
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${order.status === "PENDING" ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"}`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-sm font-bold text-gray-900 text-right">
                    R$ {order.totalAmount.toFixed(2).replace('.', ',')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
