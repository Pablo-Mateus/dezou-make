import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getOrderStatus, OrderResponseDTO } from '../services/checkoutApi';
import { useCartStore } from '../../cart/store/useCartStore';
import { api } from '../../../services/api';

interface PixPaymentFormProps {
  order: OrderResponseDTO;
}

export const PixPaymentForm: React.FC<PixPaymentFormProps> = ({ order }) => {
  const navigate = useNavigate();
  const clearCart = useCartStore((state) => state.clearCart);
  const [copied, setCopied] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Polling for payment status
  useEffect(() => {
    pollingRef.current = setInterval(async () => {
      try {
        const status = await getOrderStatus(order.id);
        if (status === 'PAID') {
          setIsPaid(true);

          // Clear cart
          clearCart();

          // Fetch admin WhatsApp and redirect
          try {
            const waRes = await api.get('/public/settings/ADMIN_WHATSAPP');
            const adminWa = waRes.data;

            const message = encodeURIComponent(
              `🛍️ *Novo Pedido - Dezou Make*\n\n` +
              `*ID:* ${order.id}\n` +
              `*Cliente:* ${order.customerName}\n` +
              `*WhatsApp:* ${order.customerEmail}\n\n` +
              `*Endereço de Entrega:*\n` +
              `• ${order.address}, ${order.number}\n` +
              `${order.complement ? `• Complemento: ${order.complement}\n` : ''}` +
              `• Bairro: ${order.neighborhood}\n` +
              `• Cidade: ${order.city}\n` +
              `• CEP: ${order.zip}\n\n` +
              `*Total:* R$ ${order.totalAmount.toFixed(2)}\n` +
              `*Pagamento:* PIX ✅\n\n` +
              `*Status:* Pago`
            );

            // Small delay so the user sees the "paid" animation
            setTimeout(() => {
              navigate('/checkout/success', {
                state: { order, adminWa, message }
              });
            }, 2000);
          } catch {
            // If WhatsApp fetch fails, still navigate
            setTimeout(() => {
              navigate('/checkout/success', {
                state: { order }
              });
            }, 2000);
          }
        }
      } catch (error) {
        console.error('Erro no polling:', error);
      }
    }, 3000);

    return () => {
      if (pollingRef.current) clearInterval(pollingRef.current);
    };
  }, [order.id]);

  // Timer counter
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setSecondsElapsed(prev => prev + 1);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  // Stop polling when paid
  useEffect(() => {
    if (isPaid && pollingRef.current) {
      clearInterval(pollingRef.current);
      pollingRef.current = null;
    }
    if (isPaid && timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, [isPaid]);

  const handleCopy = async () => {
    if (order.pixCopyPaste) {
      try {
        await navigator.clipboard.writeText(order.pixCopyPaste);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      } catch {
        // Fallback for older browsers
        const textarea = document.createElement('textarea');
        textarea.value = order.pixCopyPaste;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Paid state
  if (isPaid) {
    return (
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6 flex flex-col items-center">
        <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center animate-bounce">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h3 className="text-2xl font-bold text-green-600">Pagamento Confirmado!</h3>
        <p className="text-gray-500 text-center text-sm">Redirecionando para o WhatsApp...</p>
        <div className="flex justify-center">
          <svg className="animate-spin h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6 flex flex-col items-center">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-xl font-bold text-gray-900 mb-2 tracking-tight">Pague com PIX</h3>
        <p className="text-gray-500 text-sm">
          Escaneie o QR Code ou copie o código abaixo para realizar o pagamento.
        </p>
      </div>

      {/* Amount */}
      <div className="bg-gray-50 rounded-2xl px-6 py-3 border border-gray-100">
        <p className="text-sm text-gray-500 text-center">Valor a pagar</p>
        <p className="text-2xl font-extrabold text-gray-900 text-center">
          R$ {order.totalAmount.toFixed(2).replace('.', ',')}
        </p>
      </div>

      {/* QR Code */}
      {order.pixQrCodeBase64 && (
        <div className="bg-white p-4 rounded-2xl border-2 border-dashed border-gray-200">
          <img
            src={`data:image/png;base64,${order.pixQrCodeBase64}`}
            alt="QR Code PIX"
            className="w-52 h-52 mx-auto"
          />
        </div>
      )}

      {/* Copy-paste code */}
      {order.pixCopyPaste && (
        <div className="w-full max-w-sm">
          <p className="text-xs text-gray-400 uppercase font-bold tracking-wider mb-2 text-center">
            Código Copia e Cola
          </p>
          <div className="flex items-stretch gap-2">
            <div className="flex-1 bg-gray-50 border border-gray-200 rounded-xl px-3 py-3 text-xs text-gray-600 font-mono overflow-hidden whitespace-nowrap text-ellipsis">
              {order.pixCopyPaste}
            </div>
            <button
              onClick={handleCopy}
              className={`px-4 rounded-xl font-bold text-sm transition-all whitespace-nowrap ${
                copied
                  ? 'bg-green-500 text-white'
                  : 'bg-primary text-white hover:bg-primary-light'
              }`}
            >
              {copied ? '✓ Copiado!' : 'Copiar'}
            </button>
          </div>
        </div>
      )}

      {/* Timer / Waiting status */}
      <div className="flex items-center gap-3 bg-yellow-50 border border-yellow-200 rounded-2xl px-5 py-3 w-full max-w-sm">
        <div className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-yellow-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-yellow-500"></span>
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-yellow-800">Aguardando pagamento...</p>
          <p className="text-xs text-yellow-600">Tempo: {formatTime(secondsElapsed)}</p>
        </div>
      </div>

      {/* Footer info */}
      <div className="text-center text-xs text-gray-400 space-y-1">
        <p>Após o pagamento, você será redirecionado automaticamente.</p>
        <p>O código PIX expira em 30 minutos.</p>
      </div>
    </div>
  );
};
