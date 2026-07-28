import { useNavigate } from 'react-router-dom';
import { useCartStore, selectTotalAmount } from '../store/useCartStore';

export const CartSidebar = ({ isOpen, setOpen }: { isOpen: boolean; setOpen: (b: boolean) => void }) => {
  const items = useCartStore((state) => state.items);
  const removeItem = useCartStore((state) => state.removeItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const totalAmount = useCartStore(selectTotalAmount);
  const navigate = useNavigate();

  const handleCheckoutNavigation = () => {
    setOpen(false);
    navigate('/checkout');
  };

  if (!isOpen) return null;

  return (
    <div className="relative z-50">
      {/* Overlay Escuro */}
      <div
        className="fixed inset-0 bg-black/30 backdrop-blur-sm transition-opacity"
        onClick={() => setOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Seu Carrinho</h2>
          <button onClick={() => setOpen(false)} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-500">
              <svg className="w-16 h-16 mb-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <p className="text-lg">Seu carrinho está vazio.</p>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.product.id} className="flex gap-4 p-4 bg-gray-50 rounded-xl border border-gray-100">
                <img src={item.product.imageUrl || 'https://via.placeholder.com/80'} alt={item.product.name} className="h-20 w-20 rounded-md object-cover" />
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <h3 className="text-sm font-semibold text-gray-900 line-clamp-2">{item.product.name}</h3>
                    <button onClick={() => removeItem(item.product.id, item.variant?.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                    </button>
                  </div>
                  <div className="flex justify-between items-end mt-2">
                    <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-lg p-1">
                      <button onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.variant?.id)} className="w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded">-</button>
                      <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.variant?.id)} className="w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-gray-100 rounded">+</button>
                    </div>
                    <span className="font-bold text-gray-900">
                      R$ {(item.product.price * item.quantity).toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-gray-100 p-6 bg-gray-50">
            <div className="flex justify-between text-base font-bold text-gray-900 mb-4">
              <p>Total Estimado</p>
              <p>R$ {totalAmount.toFixed(2).replace('.', ',')}</p>
            </div>
            <p className="text-sm text-gray-500 mb-6">Frete e impostos calculados no checkout.</p>
            <div className="flex gap-4">
              <button onClick={clearCart} className="flex-1 rounded-xl bg-gray-200 py-3 font-semibold text-gray-700 hover:bg-gray-300 transition-colors">Esvaziar</button>
              <button onClick={handleCheckoutNavigation} className="flex-1 rounded-xl bg-primary py-3 font-semibold text-white hover:bg-primary-light transition-colors shadow-lg shadow-primary/30">Checkout</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
