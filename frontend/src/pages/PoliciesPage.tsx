import React from 'react';

export const PoliciesPage: React.FC = () => {
    return (
        <div className="min-h-screen bg-white">
            {/* Header Section */}
            <div className="bg-accent/30 py-20 border-b border-gray-100">
                <div className="mx-auto max-w-4xl px-4 text-center">
                    <h1 className="text-4xl md:text-5xl font-serif text-primary mb-4">Políticas da Loja</h1>
                    <p className="text-gray-500 uppercase tracking-[0.3em] text-xs font-bold">Transparência e Cuidado Dezou Make</p>
                </div>
            </div>

            <main className="mx-auto max-w-4xl px-4 py-20">
                <div className="space-y-24">
                    {/* Exchange & Returns */}
                    <section>
                        <div className="flex flex-col md:flex-row gap-12 items-start">
                            <div className="w-full md:w-1/3">
                                <h2 className="text-2xl font-serif text-secondary uppercase tracking-widest relative inline-block pb-4">
                                    Trocas e Devoluções
                                    <span className="absolute bottom-0 left-0 w-12 h-1 bg-primary"></span>
                                </h2>
                            </div>
                            <div className="w-full md:w-2/3 space-y-6">
                                <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100">
                                    <p className="text-gray-700 leading-relaxed font-medium">
                                        Não realizamos trocas nem devoluções de produtos após a finalização da compra.
                                    </p>
                                    <p className="text-gray-600 leading-relaxed mt-4">
                                        Antes de concluir o pedido, verifique atentamente todas as informações, como descrição do produto, cores, quantidades e valores.
                                    </p>
                                </div>
                                <p className="text-xs text-gray-400 italic">
                                    Ao efetuar a compra, o cliente declara estar ciente e de acordo com esta política.
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Delivery & Pickup */}
                    <section>
                        <div className="flex flex-col md:flex-row gap-12 items-start">
                            <div className="w-full md:w-1/3">
                                <h2 className="text-2xl font-serif text-secondary uppercase tracking-widest relative inline-block pb-4">
                                    Entrega e Retirada
                                    <span className="absolute bottom-0 left-0 w-12 h-1 bg-primary"></span>
                                </h2>
                            </div>
                            <div className="w-full md:w-2/3 space-y-8">
                                <p className="text-gray-600 leading-relaxed">
                                    Após a confirmação da compra, o cliente será direcionado para o WhatsApp para alinhar os detalhes de entrega ou retirada.
                                </p>
                                
                                <div className="grid grid-cols-1 gap-8">
                                    <div className="border-l-4 border-primary pl-6 py-2">
                                        <h3 className="font-bold text-gray-900 uppercase tracking-widest text-sm mb-3">Entrega</h3>
                                        <p className="text-gray-600 text-sm leading-relaxed">
                                            A entrega é realizada por <span className="font-semibold">Uber Entrega</span> ou <span className="font-semibold">99 Entrega</span>, solicitados pelo próprio cliente.
                                        </p>
                                        <p className="text-gray-500 text-xs mt-2 italic">
                                            O valor do frete e a responsabilidade pelo transporte são de inteira responsabilidade do cliente, a partir da saída do produto da loja.
                                        </p>
                                    </div>

                                    <div className="border-l-4 border-secondary pl-6 py-2">
                                        <h3 className="font-bold text-gray-900 uppercase tracking-widest text-sm mb-3">Retirada</h3>
                                        <p className="text-gray-600 text-sm leading-relaxed">
                                            Clientes que optarem pela retirada do pedido deverão obrigatoriamente combinar previamente pelo WhatsApp dia, horário e local disponíveis para retirada.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Payment Methods */}
                    <section>
                        <div className="flex flex-col md:flex-row gap-12 items-start">
                            <div className="w-full md:w-1/3">
                                <h2 className="text-2xl font-serif text-secondary uppercase tracking-widest relative inline-block pb-4">
                                    Formas de Pagamento
                                    <span className="absolute bottom-0 left-0 w-12 h-1 bg-primary"></span>
                                </h2>
                            </div>
                            <div className="w-full md:w-2/3">
                                <div className="flex flex-wrap gap-4">
                                    <div className="bg-gray-50 px-8 py-4 rounded-2xl flex items-center gap-3 border border-gray-100">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="23" y2="10" /></svg>
                                        <span className="text-sm font-bold text-gray-700 uppercase tracking-widest">Cartão de Crédito</span>
                                    </div>
                                    <div className="bg-gray-50 px-8 py-4 rounded-2xl flex items-center gap-3 border border-gray-100">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
                                        <span className="text-sm font-bold text-gray-700 uppercase tracking-widest">PIX</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};
