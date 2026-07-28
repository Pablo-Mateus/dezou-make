import { useEffect, useState } from 'react';
import { useSearchParams, Link, useLocation } from 'react-router-dom';
import { api } from '../services/api';
import { useCartStore } from '../features/cart/store/useCartStore';

export const CheckoutSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const clearCart = useCartStore((state) => state.clearCart);
  const [adminWa, setAdminWa] = useState('');
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Data can come from:
  // 1. PIX flow: location.state (passed by PixPaymentForm via navigate)
  // 2. Card flow: URL search params (redirect from Mercado Pago)
  const stateOrder = location.state?.order;
  const preloadedAdminWa = location.state?.adminWa;
  const preloadedMessage = location.state?.message;

  // Card flow params from Mercado Pago redirect
  const orderId = searchParams.get('external_reference');
  const paymentType = searchParams.get('payment_type');
  const paymentStatus = searchParams.get('collection_status') ||
    (location.pathname.includes('/pending') ? 'pending' :
     location.pathname.includes('/failure') ? 'failure' : 'approved');
  const isPending = paymentStatus === 'pending' || paymentStatus === 'in_process';
  const isFailure = paymentStatus === 'rejected' || paymentStatus === 'failure';

  useEffect(() => {
    const init = async () => {
      clearCart();

      // If we have order from PIX flow state, use it
      if (stateOrder) {
        setOrder(stateOrder);
      } else if (orderId) {
        // Card flow: fetch order from backend
        try {
          const orderRes = await api.get(`/pedidos/${orderId}`);
          setOrder(orderRes.data);
        } catch (error) {
          console.error('Erro ao buscar pedido:', error);
        }
      }

      // Fetch admin WhatsApp
      if (preloadedAdminWa) {
        setAdminWa(preloadedAdminWa);
      } else {
        try {
          const waRes = await api.get('/public/settings/ADMIN_WHATSAPP');
          setAdminWa(waRes.data);
        } catch (error) {
          console.error('Erro ao buscar WhatsApp:', error);
        }
      }

      setLoading(false);
    };

    init();
  }, []);

  const getFriendlyPaymentMethod = () => {
    if (stateOrder) return 'PIX ✅'; // PIX flow
    if (!paymentType) return 'Não informado';
    const methods: any = {
      'credit_card': 'Cartão de Crédito',
      'debit_card': 'Cartão de Débito',
      'ticket': 'Boleto',
      'bank_transfer': 'Pix / Transferência',
      'account_money': 'Saldo Mercado Pago'
    };
    return methods[paymentType] || paymentType;
  };

  const handleWhatsAppRedirect = () => {
    if (!order || !adminWa) return;

    if (preloadedMessage) {
      window.open(`https://wa.me/${adminWa}?text=${preloadedMessage}`, '_blank');
      return;
    }

    const itemsSummary = order.items ? order.items.map((item: any) =>
      `• ${item.productName || 'Produto'} (${item.quantity}x) - R$ ${item.price?.toFixed(2) || '0.00'}`
    ).join('\n') : "Itens do pedido registrados no sistema.";

    const message = encodeURIComponent(
      `🛍️ *Novo Pedido - Dezou Make*\n\n` +
      `*ID:* ${order.id}\n` +
      `*Cliente:* ${order.customerName || ''}\n` +
      `*WhatsApp:* ${order.customerEmail}\n\n` +
      `*Endereço de Entrega:*\n` +
      `• ${order.address}, ${order.number}\n` +
      `${order.complement ? `• Complemento: ${order.complement}\n` : ''}` +
      `• Bairro: ${order.neighborhood}\n` +
      `• Cidade: ${order.city}\n` +
      `• CEP: ${order.zip}\n\n` +
      `*Produtos:*\n${itemsSummary}\n\n` +
      `*Total:* R$ ${order.totalAmount.toFixed(2)}\n` +
      `*Pagamento:* ${getFriendlyPaymentMethod()}\n\n` +
      `*Status:* Aguardando Confirmação`
    );

    window.open(`https://wa.me/${adminWa}?text=${message}`, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="animate-pulse text-primary font-bold">Processando seu pedido...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-4 text-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Ops! Não encontramos seu pedido.</h2>
          <Link to="/" className="text-primary hover:underline">Voltar para a vitrine</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-xl text-center border border-gray-100">
        <div className={`w-20 h-20 ${isFailure ? 'bg-red-100 text-red-500' : isPending ? 'bg-yellow-100 text-yellow-500' : 'bg-green-100 text-green-500'} rounded-full flex items-center justify-center mx-auto mb-6`}>
          {isFailure ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          ) : isPending ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
          )}
        </div>

        <h2 className="text-3xl font-extrabold text-gray-900 mb-2">
          {isFailure ? 'Pagamento não aprovado' : isPending ? 'Pagamento Pendente' : 'Pedido Confirmado!'}
        </h2>
        <p className="text-gray-500 mb-6">
          {isFailure
            ? 'Houve um problema com o pagamento. Entre em contato pelo WhatsApp para mais informações.'
            : isPending
            ? 'Seu pagamento está sendo processado. Confirme seu pedido pelo WhatsApp enquanto isso!'
            : 'Seu pagamento foi processado com sucesso.'}
        </p>

        <div className="bg-gray-50 rounded-2xl p-6 text-left border border-gray-100 mb-8 space-y-3">
          <div>
            <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Número do Pedido</p>
            <p className="text-sm font-mono font-bold text-gray-700">{order.id}</p>
          </div>
          <div className="flex justify-between border-t border-gray-100 pt-3">
            <span className="text-sm text-gray-500">Total</span>
            <span className="text-sm font-bold text-gray-900">R$ {order.totalAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-sm text-gray-500">Método</span>
            <span className="text-sm font-bold text-gray-900">{getFriendlyPaymentMethod()}</span>
          </div>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleWhatsAppRedirect}
            className="w-full bg-[#25D366] text-white rounded-2xl py-4 font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg shadow-green-500/20"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            Confirmar via WhatsApp
          </button>

          <Link to="/" className="inline-block w-full text-gray-400 text-sm font-medium hover:text-gray-600 transition-colors">
            Voltar para Vitrine
          </Link>
        </div>
      </div>
    </div>
  );
};
