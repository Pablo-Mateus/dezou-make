import { loadMercadoPago } from '@mercadopago/sdk-js';
import React, { useEffect, useRef, useState, useId } from 'react';

interface MercadoPagoPaymentFormProps {
  totalAmount: number;
  publicKey: string;
  onPaymentSuccess: (order: any) => void;
  orderData: any; // Data from the checkout form
}

export const MercadoPagoPaymentForm: React.FC<MercadoPagoPaymentFormProps> = ({
  totalAmount,
  publicKey,
  onPaymentSuccess,
  orderData
}) => {

  const [isReady, setIsReady] = useState(false);
  const containerId = `payment_brick_container_${useId().replace(/:/g, '')}`;
  const brickController = useRef<any>(null);

  useEffect(() => {
    let mounted = true;

    const initBrick = async () => {
      try {
        await loadMercadoPago();
        if (!mounted) return;

        // Cleanup any existing instance
        if (brickController.current) {
          try {
            await brickController.current.unmount();
          } catch (e) {
            console.warn('Error unmounting previous brick', e);
          }
          brickController.current = null;
        }

        const container = document.getElementById(containerId);
        if (container) {
          container.innerHTML = '';
        }

        // @ts-ignore
        const mp = new window.MercadoPago(publicKey, {
          locale: 'pt-BR'
        });

        const bricksBuilder = mp.bricks();

        brickController.current = await bricksBuilder.create(
          'payment',
          containerId,
          {
            initialization: {
              amount: totalAmount,
              payer: {
                email: orderData.payerEmail || orderData.customerEmail,
              }
            },
            customization: {
              paymentMethods: {
                creditCard: 'all',
                debitCard: 'all',
              },
            },
            callbacks: {
              onReady: () => {
                if (mounted) setIsReady(true);
              },
              onSubmit: async ({ formData }: any) => {
                try {
                  const payload = {
                    ...orderData,
                    paymentMethod: 'CARD',
                    token: formData.token,
                    issuerId: formData.issuer_id,
                    installments: formData.installments,
                    paymentMethodId: formData.payment_method_id,
                    payerEmail: formData.payer.email
                  };

                  const response = await fetch('/api/pedidos', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                  });

                  if (!response.ok) throw new Error('Erro ao processar pedido');

                  const order = await response.json();
                  onPaymentSuccess(order);
                } catch (error) {
                  console.error(error);
                  alert('Erro ao processar o pagamento. Verifique os dados e tente novamente.');
                }
              },
              onError: (error: any) => {
                console.error('Mercado Pago Error:', error);
              },
            }
          }
        );
      } catch (error) {
        console.error('Mercado Pago Init Error:', error);
      }
    };

    initBrick();

    return () => {
      mounted = false;
      const controller = brickController.current;
      if (controller) {
        brickController.current = null;
        try {
          if (typeof controller.unmount === 'function') {
            controller.unmount();
          }
        } catch (e) {
          // Ignore unmount errors on cleanup
        }
      }
    };
  }, [containerId, totalAmount, publicKey]); // Add dependencies to trigger re-init if needed

  return (
    <div className="bg-white rounded-2xl md:rounded-3xl p-3 md:p-8 shadow-sm border border-gray-100 space-y-4 w-full overflow-hidden">
      <div className="text-center mb-2">
        <h3 className="text-lg md:text-xl font-bold text-gray-900 tracking-tight">Pagamento Seguro</h3>
        <p className="text-xs text-gray-500">Cartão de Crédito ou Débito</p>
      </div>

      {!isReady && (
        <div className="flex justify-center items-center py-10 w-full">
          <svg className="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      )}

      <div className={`w-full ${isReady ? 'block' : 'hidden'} mercado-pago-container`} id={containerId}></div>

      <div className="flex items-center justify-center gap-2 opacity-50 grayscale pt-2">
        <img src="https://http2.mlstatic.com/storage/logos-api-admin/6a033c50-7f61-11eb-9f2e-1317d7411648-m.svg" alt="Visa" className="h-4" />
        <img src="https://http2.mlstatic.com/storage/logos-api-admin/0f04c630-3160-11eb-980b-47e937e2315b-m.svg" alt="Mastercard" className="h-4" />
        <img src="https://http2.mlstatic.com/storage/logos-api-admin/6f756620-7f61-11eb-883a-d34360e2d1d2-m.svg" alt="Elo" className="h-4" />
        <img src="https://http2.mlstatic.com/storage/logos-api-admin/aa2b8f70-5c85-11ec-ae75-dfc2baf19f4a-m.svg" alt="Pix" className="h-4" />
      </div>
    </div>
  );
};
