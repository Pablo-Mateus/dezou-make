import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useProduct, useInfiniteProducts } from '../features/catalog/services/catalogApi';
import { useCartStore } from '../features/cart/store/useCartStore';
import { ProductCard } from '../features/catalog/components/ProductCard';
import { ProductVariant } from '../features/catalog/types/Product';
import { useEffect } from 'react';

export const ProductDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: product, isLoading, isError } = useProduct(id!);
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);

  const [quantity, setQuantity] = useState(1);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    if (product?.variants && product.variants.length > 0 && !selectedVariant) {
      setSelectedVariant(product.variants[0]);
    }
  }, [product, selectedVariant]);

  // Related products (first 4 from catalog, excluding current)
  const { data: relatedData } = useInfiniteProducts('');
  const relatedProducts = (relatedData?.pages.flatMap(p => p.content) ?? [])
    .filter(p => p.id !== id)
    .slice(0, 4);

  const fallbackImage = 'https://images.unsplash.com/photo-1596462502278-27bf85033e5a?auto=format&fit=crop&q=80&w=800';

  const cartItem = cartItems.find(item => item.product.id === id);
  const currentCartQty = cartItem?.quantity ?? 0;

  const handleAddToCart = () => {
    if (!product) return;

    // Add to cart with the selected variant (mandatory if variants exist)
    for (let i = 0; i < quantity; i++) {
      addItem(product, selectedVariant || undefined);
    }

    setToast(`${quantity}x ${product.name} ${selectedVariant ? `(${selectedVariant.colorName})` : ''} adicionado ao carrinho!`);
    setTimeout(() => setToast(null), 2500);
    setQuantity(1);
  };

  const effectiveStock = selectedVariant ? selectedVariant.stock : (product?.stockQuantity ?? 0);
  const maxQty = effectiveStock - currentCartQty;

  // --- LOADING STATE ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="aspect-square bg-gray-200 rounded-3xl" />
            <div className="space-y-6 py-4">
              <div className="bg-gray-200 h-4 w-24 rounded" />
              <div className="bg-gray-200 h-10 w-3/4 rounded" />
              <div className="bg-gray-200 h-8 w-32 rounded" />
              <div className="bg-gray-200 h-24 w-full rounded" />
              <div className="bg-gray-200 h-14 w-48 rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- ERROR STATE ---
  if (isError || !product) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-red-50 mb-6">
            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
              <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Produto não encontrado</h2>
          <p className="text-gray-500 mb-8">O produto que você procura não existe ou foi removido.</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary-light transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5" /><path d="M12 19l-7-7 7-7" />
            </svg>
            Voltar ao catálogo
          </Link>
        </div>
      </div>
    );
  }

  const inStock = effectiveStock > 0;

  // --- SUCCESS STATE ---
  return (
    <div className="min-h-screen bg-white">
      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-[100] px-6 py-3 rounded-xl shadow-2xl text-sm font-medium text-white bg-green-600 animate-in fade-in slide-in-from-top-2">
          ✓ {toast}
        </div>
      )}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
          <Link to="/" className="hover:text-primary transition-colors">Início</Link>
          <span>/</span>
          <Link to="/" className="hover:text-primary transition-colors">Catálogo</Link>
          <span>/</span>
          <span className="text-gray-700 font-medium truncate max-w-[200px]">{product.name}</span>
        </nav>

        {/* Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Image Section */}
          <div className="relative">
            <div className="aspect-square w-full overflow-hidden rounded-3xl bg-gray-50 border border-gray-100 shadow-sm relative">
              {!imageLoaded && (
                <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
              )}
              <img
                src={product.imageUrl || fallbackImage}
                alt={product.name}
                onLoad={() => setImageLoaded(true)}
                className={`h-full w-full object-cover transition-opacity duration-500 ${imageLoaded ? 'opacity-100' : 'opacity-0'
                  }`}
              />
            </div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col py-2">
            {/* Stock Badge */}
            <div className="flex items-center gap-3 mb-4">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${inStock
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
                }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${inStock ? 'bg-green-500' : 'bg-red-500'}`} />
                {inStock ? `${effectiveStock} em estoque` : 'Esgotado'}
              </span>
            </div>

            {/* Name */}
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900 mb-4">
              {product.name}
            </h1>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <p className="text-3xl font-bold text-primary">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL',
                }).format(product.price)}
              </p>
            </div>

            {/* Description */}
            <div className="mb-8">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Descrição</h3>
              <p className="text-gray-600 leading-relaxed text-base">
                {product.description || 'Sem descrição disponível para este produto.'}
              </p>
            </div>

            {/* Color Palette Grid */}
            {product.variants && product.variants.length > 0 && (
              <div className="mb-10">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    {selectedVariant?.colorName && (
                      <span className="bg-gray-100 px-3 py-1 rounded-lg text-primary">{selectedVariant.colorName}</span>
                    )}
                  </h3>
                  {product.variants.length > 8 && (
                    <button
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="text-primary text-sm font-bold flex items-center gap-1 hover:underline"
                    >
                      {isExpanded ? 'Ver menos' : `Ver todas (${product.variants.length})`}
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className={`transition-transform ${isExpanded ? 'rotate-180' : ''}`}><polyline points="6 9 12 15 18 9" /></svg>
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
                  {(isExpanded ? product.variants : product.variants.slice(0, 8)).map((variant) => (
                    <button
                      key={variant.id}
                      onClick={() => setSelectedVariant(variant)}
                      className={`
                        group relative aspect-square rounded-xl transition-all duration-300
                        ${selectedVariant?.id === variant.id ? 'ring-2 ring-primary ring-offset-2 scale-105' : 'hover:scale-105'}
                        ${variant.stock === 0 ? 'cursor-not-allowed' : 'cursor-pointer'}
                      `}
                      title={variant.colorName}
                    >
                      <div
                        className={`w-full h-full rounded-xl shadow-inner border border-black/5 ${variant.stock === 0 ? 'opacity-40 grayscale-[0.5]' : ''}`}
                        style={{ backgroundColor: variant.colorHex }}
                      />
                      {variant.stock === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" className="drop-shadow-md">
                            <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                          </svg>
                        </div>
                      )}
                      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                        <span className="bg-gray-900 text-white text-[10px] px-2 py-1 rounded shadow-lg">
                          {variant.colorName} {variant.stock === 0 ? '(Esgotado)' : ''}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector + Add to Cart */}
            {inStock ? (
              <div className="space-y-4">
                {/* Quantity */}
                <div>
                  <label className="block text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Quantidade
                  </label>
                  <div className="inline-flex items-center border border-gray-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      className="w-12 h-12 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors active:bg-gray-100"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    </button>
                    <span className="w-14 h-12 flex items-center justify-center text-lg font-bold text-gray-900 border-x border-gray-200">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(q => Math.min(maxQty, q + 1))}
                      disabled={quantity >= maxQty}
                      className="w-12 h-12 flex items-center justify-center text-gray-600 hover:bg-gray-50 transition-colors active:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    </button>
                  </div>
                  {currentCartQty > 0 && (
                    <p className="mt-2 text-xs text-gray-400">
                      Você já tem {currentCartQty} no carrinho
                    </p>
                  )}
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={handleAddToCart}
                  disabled={quantity < 1 || maxQty <= 0}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-primary text-white px-10 py-4 rounded-2xl font-bold text-lg hover:bg-primary-light active:scale-[0.98] transition-all shadow-xl shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" /><path d="M3 6h18" /><path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  Adicionar ao Carrinho
                </button>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center">
                <p className="text-red-700 font-semibold">Produto temporariamente esgotado</p>
                <p className="text-red-400 text-sm mt-1">Volte em breve para verificar a disponibilidade.</p>
              </div>
            )}

            {/* Details Table */}
            <div className="mt-10 border-t border-gray-100 pt-8">
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Detalhes</h3>
              <dl className="space-y-3">
                <div className="flex justify-between py-2 border-b border-gray-50">
                  <dt className="text-sm text-gray-500">Código</dt>
                  <dd className="text-sm font-mono text-gray-700">{product.id.substring(0, 8).toUpperCase()}</dd>
                </div>
                <div className="flex justify-between py-2 border-b border-gray-50">
                  <dt className="text-sm text-gray-500">Disponibilidade</dt>
                  <dd className="text-sm font-medium text-gray-700">{inStock ? 'Pronta entrega' : 'Indisponível'}</dd>
                </div>
                <div className="flex justify-between py-2">
                  <dt className="text-sm text-gray-500">Frete</dt>
                  <dd className="text-sm font-medium text-green-600">A combinar pelo whatsapp</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-20 border-t border-gray-100 pt-12">
            <h2 className="text-2xl font-bold tracking-tight text-gray-900 mb-8">
              Você também pode gostar
            </h2>
            <div className="grid grid-cols-1 gap-y-10 gap-x-6 sm:grid-cols-2 lg:grid-cols-4 xl:gap-x-8">
              {relatedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
