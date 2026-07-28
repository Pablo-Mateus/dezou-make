import { usePromotions } from '../features/catalog/services/catalogApi';
import { PromotionCard } from '../features/catalog/components/PromotionCard';

export const PromotionPage = () => {
  // 1. Busca as promoções do Backend
  const { data, isLoading, isError } = usePromotions();

  // 2. Transforma os dados em uma lista de produtos
  const promoProducts = data?.content ?? [];

  return (
    <div className="min-h-screen bg-white pb-20">
      {/* Cabeçalho da Página */}
      <div className="bg-red-50 py-16 border-b border-red-100 mb-12">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-serif text-secondary uppercase tracking-tighter mb-4">
            Ofertas Imperdíveis
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Seus produtos favoritos com os melhores preços da semana. Aproveite enquanto durar o estoque!
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="animate-pulse bg-gray-50 rounded-3xl h-[450px]"></div>
            ))}
          </div>
        ) : isError ? (
          <div className="text-center py-20">
            <h3 className="text-red-600">Erro ao carregar promoções.</h3>
          </div>
        ) : promoProducts.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-3xl">
            <h3 className="text-gray-900 font-serif text-xl">Nenhuma promoção ativa no momento.</h3>
            <p className="text-gray-500 mt-2">Fique de olho! Novas ofertas aparecem toda semana.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-12">
            {promoProducts.map((product) => (
              <PromotionCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
