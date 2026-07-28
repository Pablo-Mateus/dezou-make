import { useState, FormEvent, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore, selectTotalAmount } from '../features/cart/store/useCartStore';
import { createOrder, OrderCreateDTO, OrderResponseDTO } from '../features/checkout/services/checkoutApi';
import { PixPaymentForm } from '../features/checkout/components/PixPaymentForm';
import { MercadoPagoPaymentForm } from '../features/checkout/components/MercadoPagoPaymentForm';

const getMercadoPagoPublicKey = () => {
  // @ts-ignore - window.__ENV__ is injected at runtime by docker-entrypoint.sh
  return window.__ENV__?.VITE_MERCADOPAGO_PUBLIC_KEY || import.meta.env.VITE_MERCADOPAGO_PUBLIC_KEY || '';
};


export const CheckoutPage = () => {
  const items = useCartStore((state) => state.items);
  const totalAmount = useCartStore(selectTotalAmount);

  // UX Local States
  const [loading, setLoading] = useState(false);
  const [successOrder, setSuccessOrder] = useState<OrderResponseDTO | null>(null);
  const [loadingAdress, setLoadingAddress] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'CARD'>('PIX');
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    whatsapp: '',
    zip: '',
    address: '',
    number: '',
    complement: '',
    neighborhood: '',
    city: ''
  });

  const formatWhatsApp = (value: string) => {
    const v = value.replace(/\D/g, '');
    if (v.length <= 10) {
      return v.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3').trim();
    }
    return v.replace(/(\d{2})(\d{5})(\d{0,4})/, '($1) $2-$3').trim();
  };

  const formatZip = (value: string) => {
    const v = value.replace(/\D/g, '');
    return v.replace(/(\d{5})(\d{0,3})/, '$1-$2').trim();
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let { name, value } = e.target;
    if (name === 'whatsapp') {
      value = formatWhatsApp(value);
    }
    if (name === 'zip') {
      value = formatZip(value);
    }
    setFormData(prev => ({ ...prev, [name]: value }));

  };


  useEffect(() => {
    const cep = formData.zip.replace(/\D/g, '');

    if (cep.length === 8) {
      const fetchAddress = async () => {
        setLoadingAddress(true);
        try {
          const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
          const data = await response.json();

          if (!data.erro) {
            setFormData(prev => ({
              ...prev,
              address: data.logradouro,
              neighborhood: data.bairro,
              city: data.localidade,
            }));

          } else {
            alert("CEP não encontrado.");
          }
        } catch (error) {
          console.error("Erro ao buscar CEP:", error);
        } finally {
          setLoadingAddress(false);
        }
      };

      fetchAddress();
    }
  }, [formData.zip]);


  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    try {
      setLoading(true);

      // 1. Map Zustand items to Backend DTO exactly as expected
      const payload: OrderCreateDTO = {
        customerEmail: formData.whatsapp,
        customerName: formData.name,
        payerEmail: formData.email,
        paymentMethod: paymentMethod,
        zip: formData.zip,
        address: formData.address,
        number: formData.number,
        complement: formData.complement,
        neighborhood: formData.neighborhood,
        city: formData.city,
        items: items.map(item => ({
          productId: item.product.id,
          variantId: item.variant?.id,
          quantity: item.quantity
        }))
      };

      // 2. Fire Request
      const response = await createOrder(payload);
      // 3. Success Feedback
      setSuccessOrder(response);

    } catch (error) {
      console.error("Erro no checkout:", error);
      alert("Houve um erro de conexão ao finalizar seu pedido. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };




  // PIX flow: show QR code with polling
  if (successOrder && successOrder.pixQrCode) {
    return (
      <div className="min-h-screen bg-surface py-12 flex items-center justify-center">
        <div className="max-w-lg w-full mx-auto px-4">
          <PixPaymentForm order={successOrder} />
        </div>
      </div>
    );
  }

  // SUCCESS REDIRECTION (Card or already paid PIX)
  useEffect(() => {
    if (successOrder && !successOrder.pixQrCode) {
      // For card payments, we redirect to the success page which handles the WhatsApp logic
      // We can also clear the cart here
      useCartStore.getState().clearCart();
      
      // Navigate to success page (which exists at /checkout/success)
      // We need to fetch settings first or just send the order
      window.location.href = `/checkout/success?orderId=${successOrder.id}`;
    }
  }, [successOrder]);

  if (items.length === 0 && !successOrder) {
    return (
      <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-4">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Seu carrinho está vazio.</h2>
        <Link to="/" className="text-primary hover:underline font-medium">Voltar e escolher produtos</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">

          {/* Esquerda: Formulário de Pagamento */}
          <div className="lg:col-span-7">
            <h1 className="text-3xl font-extrabold text-gray-900 mb-8">Finalizar Pedido</h1>

            <form onSubmit={handleCheckout} className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 space-y-6">

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4 tracking-tight">Informações Pessoais</h3>
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                    <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border bg-gray-50" placeholder="Ana Maria..." />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                    <input required type="email" name="email" value={formData.email} onChange={handleChange} className="w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border bg-gray-50" placeholder="seuemail@exemplo.com" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">WhatsApp</label>
                    <input required type="tel" name="whatsapp" value={formData.whatsapp} onChange={handleChange} maxLength={15} className="w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border bg-gray-50" placeholder="(11) 99999-9999" />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 tracking-tight">Endereço de Entrega</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CEP</label>
                    <input maxLength={9} required type="text" name="zip" value={formData.zip} onChange={handleChange} className="w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border bg-gray-50" placeholder="00000-000" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
                    <input
                      required
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      disabled={loadingAdress}
                      className={`w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border ${loadingAdress ? 'bg-gray-200 animate-pulse' : 'bg-gray-50'}`}
                      placeholder={loadingAdress ? "Buscando..." : "Rua das Flores"}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">N°</label>
                    <input
                      required
                      type="text"
                      name="number"
                      value={formData.number}
                      onChange={handleChange}
                      className="w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border bg-gray-50"
                      placeholder="123"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Complemento</label>
                    <input
                      type="text"
                      name="complement"
                      value={formData.complement}
                      onChange={handleChange}
                      className="w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border bg-gray-50"
                      placeholder="Apto 101, Bloco A"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bairro</label>
                    <input
                      required
                      type="text"
                      name="neighborhood"
                      value={formData.neighborhood}
                      onChange={handleChange}
                      disabled={loadingAdress}
                      className={`w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border ${loadingAdress ? 'bg-gray-200 animate-pulse' : 'bg-gray-50'}`}
                      placeholder={loadingAdress ? "Buscando..." : "Centro"}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Cidade</label>
                    <input
                      required
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      disabled={loadingAdress}
                      className={`w-full rounded-xl border-gray-300 shadow-sm focus:border-primary focus:ring-primary h-12 px-4 border ${loadingAdress ? 'bg-gray-200 animate-pulse' : 'bg-gray-50'}`}
                      placeholder={loadingAdress ? "Buscando..." : "São Paulo"}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <h3 className="text-lg font-bold text-gray-900 mb-4 tracking-tight">Forma de Pagamento</h3>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('PIX')}
                    className={`flex items-center justify-center gap-2 rounded-xl border-2 py-4 px-4 text-sm font-bold transition-all ${paymentMethod === 'PIX'
                      ? 'border-primary bg-primary/5 text-primary shadow-sm'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m9 10 2 2 4-4" /></svg>
                    PIX
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('CARD')}
                    className={`flex items-center justify-center gap-2 rounded-xl border-2 py-4 px-4 text-sm font-bold transition-all ${paymentMethod === 'CARD'
                      ? 'border-primary bg-primary/5 text-primary shadow-sm'
                      : 'border-gray-200 text-gray-500 hover:border-gray-300'
                      }`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
                    Cartão
                  </button>
                </div>
              </div>

              <div className="pt-8">
                {paymentMethod === 'PIX' ? (
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex justify-center items-center rounded-xl bg-primary py-4 px-4 text-sm font-bold text-white shadow-lg shadow-primary/30 hover:bg-primary-light transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : null}
                    {loading ? 'Processando...' : 'Pagar com PIX'}
                  </button>
                ) : (
                  <div className="mt-4">
                    {/* Only show brick if form is mostly filled to avoid premature tokenization */}
                    {formData.name && formData.whatsapp && formData.zip ? (
                      <MercadoPagoPaymentForm
                        totalAmount={totalAmount}
                        publicKey={getMercadoPagoPublicKey()}
                        onPaymentSuccess={(order) => setSuccessOrder(order)}
                        orderData={{
                          customerName: formData.name,
                          customerEmail: formData.whatsapp,
                          payerEmail: formData.email,
                          zip: formData.zip,
                          address: formData.address,
                          number: formData.number,
                          complement: formData.complement,
                          neighborhood: formData.neighborhood,
                          city: formData.city,
                          items: items.map(item => ({
                            productId: item.product.id,
                            variantId: item.variant?.id,
                            quantity: item.quantity
                          }))
                        }}
                      />
                    ) : (
                      <div className="bg-gray-50 rounded-xl p-6 text-center text-sm text-gray-500 border-2 border-dashed border-gray-200">
                        Preencha seus dados acima para liberar o pagamento com cartão.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Direita: Resumo do Pedido */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 sticky top-24">
              <h3 className="text-lg font-bold text-gray-900 mb-6 tracking-tight">Resumo do Pedido</h3>

              <div className="flow-root">
                <ul className="-my-6 divide-y divide-gray-100">
                  {items.map((item) => (
                    <li key={item.product.id} className="flex py-6">
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-md border border-gray-100">
                        <img src={item.product.imageUrl || 'https://via.placeholder.com/80'} alt={item.product.name} className="h-full w-full object-cover object-center" />
                      </div>
                      <div className="ml-4 flex flex-1 flex-col">
                        <div>
                          <div className="flex justify-between text-sm font-medium text-gray-900">
                            <h3>{item.product.name}</h3>
                            <p className="ml-4 font-bold">R$ {item.product.price.toFixed(2).replace('.', ',')}</p>
                          </div>
                          {item.variant && (
                            <p className="mt-1 text-xs text-gray-500">Cor: {item.variant.colorName}</p>
                          )}
                        </div>
                        <div className="flex flex-1 items-end justify-between text-sm">
                          <p className="text-gray-500">Qtd {item.quantity}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-gray-100 pt-6 mt-6">
                <div className="flex justify-between text-base font-medium text-gray-900 mb-4">
                  <p>Subtotal</p>
                  <p>R$ {totalAmount.toFixed(2).replace('.', ',')}</p>
                </div>
                <div className="flex justify-between text-base font-medium text-gray-900 mb-4">
                  <p>Frete</p>
                  <p className="text-green-500 font-bold">A combinar pelo WhatsApp</p>
                </div>
                <div className="flex justify-between text-xl font-bold text-gray-900 pt-4 border-t border-gray-100">
                  <p>Total</p>
                  <p>R$ {totalAmount.toFixed(2).replace('.', ',')}</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
};
