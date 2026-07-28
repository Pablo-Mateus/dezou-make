import { useState, useRef, useCallback } from 'react';
import { useInfiniteProducts } from '../features/catalog/services/catalogApi';
import { ProductCard } from '../features/catalog/components/ProductCard';
import { useDebounce } from '../utils/useDebounce';
import { Product } from '../features/catalog/types/Product';


export const ProductsPage = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [sortParam, setSortParam] = useState('relevancia');
    const debouncedSearch = useDebounce(searchTerm, 400);

    const {
        data,
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading,
        isError,
    } = useInfiniteProducts(debouncedSearch, selectedCategory);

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

    const allProducts: Product[] = data?.pages.flatMap((page) => page.content) ?? [];

    const sortedProducts = [...allProducts].sort((a, b) => {
        if (sortParam === 'menor-preco') return a.price - b.price;
        if (sortParam === 'maior-preco') return b.price - a.price;
        return 0;
    });

    const categories = [
        { id: '', label: 'Todos' },
        { id: 'OLHOS', label: 'Olhos' },
        { id: 'BOCA', label: 'Boca' },
        { id: 'ROSTO', label: 'Rosto' },
        { id: 'SKINCARE', label: 'Skin Care' },
    ];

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



            <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
                {/* Section Title */}
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-4xl font-serif text-secondary uppercase tracking-widest relative inline-block pb-4">
                        Nossos Produtos
                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-primary"></span>
                    </h2>
                </div>

                {/* Categories Filter */}
                <div className="flex flex-wrap justify-center gap-4 mb-12">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`px-6 py-2 rounded-full text-xs font-bold uppercase tracking-widest transition-all
                                ${selectedCategory === cat.id
                                    ? 'bg-primary text-white shadow-lg shadow-primary/20 scale-105'
                                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'}`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* Filters & Search Bar */}
                <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6">
                    <div className="w-full md:max-w-md relative">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="O que você está procurando hoje?"
                            className="w-full h-12 pl-10 pr-4 rounded-full border border-gray-200 bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                        />
                        <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                    </div>

                    <div className="flex items-center space-x-3">
                        <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Ordenar por:</span>
                        <select
                            value={sortParam}
                            onChange={(e) => setSortParam(e.target.value)}
                            className="text-xs font-bold text-gray-700 border-none bg-transparent cursor-pointer focus:ring-0 uppercase tracking-widest"
                        >
                            <option value="relevancia">Relevância</option>
                            <option value="menor-preco">Menor Preço</option>
                            <option value="maior-preco">Maior Preço</option>
                        </select>
                    </div>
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
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-8 md:gap-x-6 md:gap-y-12">
                            {sortedProducts.map((product, index) => {
                                const isLast = index === sortedProducts.length - 1;
                                return (
                                    <div key={product.id} ref={isLast ? lastCardRef : undefined}>
                                        <ProductCard product={product} />
                                    </div>
                                );
                            })}
                        </div>

                        {isFetchingNextPage && (
                            <div className="flex justify-center items-center py-16 gap-3">
                                <div className="w-6 h-6 border-2 border-primary/30 border-t-primary rounded-full animate-spin"></div>
                            </div>
                        )}
                    </>
                )}
            </main>


        </div>
    );
};
