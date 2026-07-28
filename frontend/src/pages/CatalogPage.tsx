import { useState, useRef, useCallback } from 'react';
import { useInfiniteProducts, useFeaturedProducts } from '../features/catalog/services/catalogApi';
import { ProductCard } from '../features/catalog/components/ProductCard';
import { useDebounce } from '../utils/useDebounce';
import { Product } from '../features/catalog/types/Product';
import { HeroSection } from '../features/catalog/components/HeroSection';
import { BenefitsSection } from '../features/catalog/components/BenefitsSection';
import { PromoBanner } from '../features/catalog/components/PromoBanner';
import { InstagramFeed } from '../features/catalog/components/InstagramFeed';

export const CatalogPage = () => {
  const [searchTerm] = useState('');

  const [sortParam] = useState('relevancia');
  const debouncedSearch = useDebounce(searchTerm, 400);

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
  } = searchTerm ? useInfiniteProducts(debouncedSearch) : useFeaturedProducts() as any;

  const scrollRef = useRef<HTMLDivElement>(null);
  // 2. Crie a função para rolar
  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 400; // Distância de cada clique
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const observerRef = useRef<IntersectionObserver | null>(null);
  const lastCardRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isFetchingNextPage) return;
      if (observerRef.current) observerRef.current.disconnect();

      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      }, { threshold: 0.1 });

      if (node) observerRef.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage]
  );

  // Substitua a linha 42 por esta lógica "inteligente":
  const allProducts: Product[] = searchTerm
    ? (data as any)?.pages?.flatMap((page: any) => page.content) ?? [] // Se for busca (Infinite)
    : (data as any)?.content ?? []; // Se for destaque (Query simples)

  const sortedProducts = [...allProducts].sort((a, b) => {
    if (sortParam === 'menor-preco') return a.price - b.price;
    if (sortParam === 'maior-preco') return b.price - a.price;
    return 0;
  });

  return (
    <div className="min-h-screen bg-white">
      {/* Search Header (Only if searching) */}
      {searchTerm && (
        <div className="bg-accent/50 py-10 border-b border-gray-100">
          <div className="mx-auto max-w-7xl px-4 text-center">
            <h2 className="text-3xl font-serif text-primary">Resultados para "{searchTerm}"</h2>
          </div>
        </div>
      )}

      {/* Landing Page Content (Hidden when searching to focus on results) */}
      {!searchTerm && <HeroSection />}
      {!searchTerm && <BenefitsSection />}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        {/* Section Title */}
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-serif text-secondary uppercase tracking-widest relative inline-block pb-4">
            Produtos em Destaque
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary"></span>
          </h2>
        </div>


        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="animate-pulse bg-gray-50 rounded-3xl h-[450px]"></div>
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-20 bg-red-50 rounded-3xl">
            <h3 className="text-lg font-serif text-red-600">Erro ao carregar produtos</h3>
            <p className="mt-2 text-sm text-gray-500">Tente novamente em alguns instantes.</p>
          </div>
        ) : sortedProducts.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-3xl">
            <h3 className="text-lg font-serif text-gray-900">Nenhum produto encontrado</h3>
            <p className="mt-2 text-sm text-gray-500">Tente buscar por outros termos.</p>
          </div>
        ) : (
          <>
            <div className="relative group">
              {/* Seta Esquerda */}
              <button
                onClick={() => scroll('left')}
                className="absolute left-[-20px] top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-xl border border-gray-100 hidden md:flex items-center justify-center hover:bg-primary hover:text-white transition-all active:scale-90"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
              </button>
              {/* O seu contêiner de produtos (adicione a ref={scrollRef}) */}
              <div
                ref={scrollRef} // <--- NÃO ESQUEÇA DISSO
                className="flex overflow-x-auto pb-6 gap-6 snap-x snap-mandatory no-scrollbar"
              >
                {sortedProducts.map((product, index) => {
                  const isLast = index === sortedProducts.length - 1;
                  return (
                    <div
                      key={product.id}
                      ref={isLast ? lastCardRef : undefined} // <--- ADICIONE ISSO
                      className="min-w-[280px] md:min-w-[320px] snap-start"
                    >
                      <ProductCard product={product} />
                    </div>
                  );
                })}
              </div>
              {/* Seta Direita */}
              <button
                onClick={() => scroll('right')}
                className="absolute right-[-20px] top-1/2 -translate-y-1/2 z-10 bg-white p-3 rounded-full shadow-xl border border-gray-100 hidden md:flex items-center justify-center hover:bg-primary hover:text-white transition-all active:scale-90"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
              </button>
            </div>

            {isFetchingNextPage && (
              <div className="flex justify-center items-center py-16 gap-3">
                <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
              </div>
            )}
          </>
        )}
      </main>

      {!searchTerm && <PromoBanner />}
      {!searchTerm && <InstagramFeed />}
    </div>
  );
};
