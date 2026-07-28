import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Product } from '../types/Product';
import { useCartStore } from '../../cart/store/useCartStore';
import { formatCurrency } from '../../../utils/formatCurrency';

interface ProductCardProps {
    product: Product;
}

export const PromotionCard = ({ product }: ProductCardProps) => {
    const addItem = useCartStore((state) => state.addItem);
    const [imageLoaded, setImageLoaded] = useState(false);
    const fallbackImage = 'https://images.unsplash.com/photo-1596462502278-27bf85033e5a?auto=format&fit=crop&q=80&w=600';

    // Cálculo da porcentagem de desconto
    const discountPercentage = product.originalPrice && product.originalPrice > product.price
        ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
        : null;

    return (
        <div className="group relative flex flex-col bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100/50 p-3 h-full">

            {/* Selo de Porcentagem OFF */}
            <div className="absolute top-4 left-4 z-10">
                {discountPercentage && (
                    <div className="bg-red-600 text-white text-[10px] font-bold px-3 py-2 rounded-full shadow-lg animate-bounce">
                        {discountPercentage}% OFF
                    </div>
                )}
            </div>

            <Link
                to={`/produto/${product.id}`}
                className="block aspect-square w-full overflow-hidden bg-gray-50 relative rounded-2xl no-underline"
            >
                {!imageLoaded && (
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
                )}
                <img
                    src={product.imageUrl || fallbackImage}
                    alt={product.name}
                    loading="lazy"
                    onLoad={() => setImageLoaded(true)}
                    className={`h-full w-full object-cover object-center transition-all duration-700 group-hover:scale-105 ${imageLoaded ? 'opacity-100' : 'opacity-0'
                        }`}
                />
            </Link>

            {/* Conteúdo */}
            <div className="flex flex-1 flex-col pt-5 pb-2 px-2 text-center">
                <Link to={`/produto/${product.id}`} className="flex-1 no-underline">
                    <h3 className="text-sm text-gray-800 font-bold tracking-tight mb-2 min-h-[40px] line-clamp-2">
                        {product.name}
                    </h3>

                    <div className="flex flex-col items-center mb-4">
                        {product.originalPrice && (
                            <span className="text-xs text-gray-400 line-through">
                                {formatCurrency(product.originalPrice)}
                            </span>
                        )}
                        <span className="text-lg font-bold text-red-600">
                            {formatCurrency(product.price)}
                        </span>

                        {/* Balão de Economia Real */}
                        {product.originalPrice && (
                            <span className="text-[10px] bg-green-50 text-green-700 font-bold px-2 py-1 rounded-md mt-2 border border-green-100">
                                VOCÊ ECONOMIZA {formatCurrency(product.originalPrice - product.price)}
                            </span>
                        )}
                    </div>
                </Link>

                <button
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        addItem(product);
                    }}
                    className="w-full bg-primary hover:bg-black text-white text-[10px] font-bold py-3 rounded-xl transition-all active:scale-95 uppercase tracking-widest shadow-md hover:shadow-lg"
                >
                    Aproveitar Oferta
                </button>
            </div>
        </div>
    );
};
