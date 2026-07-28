import { useEffect, useState, FormEvent } from 'react';
import { getCatalogProducts } from '../../features/catalog/services/catalogApi';
import { createProduct, deleteProduct, updateProduct } from '../../features/admin/services/adminApi';
import { Product } from '../../features/catalog/types/Product';

export const AdminProductsPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', price: '', stockQuantity: '', imageUrl: '', active: true, originalPrice: '', isNew: false, isBestSeller: false, isFeatured: false, category: 'OLHOS' });
  const [variants, setVariants] = useState([{ colorName: '', colorHex: '#000000', stock: 0 }]);

  const addVariant = () => {
    setVariants([...variants, { colorName: '', colorHex: '#000000', stock: 0 }]);
  };

  const removeVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const updateVariant = (index: number, field: string, value: string | number) => {
    const newVars = [...variants];
    (newVars[index] as any)[field] = value;
    setVariants(newVars);
  };

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({ name: '', description: '', price: '', stockQuantity: '', imageUrl: '', active: true, originalPrice: '', isNew: false, isBestSeller: false, isFeatured: false, category: 'OLHOS' });
    setVariants([{ colorName: '', colorHex: '#000000', stock: 0 }]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stockQuantity: product.stockQuantity.toString(),
      imageUrl: product.imageUrl || '',
      active: product.active === false ? false : true,
      originalPrice: product.originalPrice?.toString() || '',
      isNew: !!product.isNew,
      isBestSeller: !!product.isBestSeller,
      isFeatured: !!product.isFeatured,
      category: product.category || 'OLHOS'
    });
    setVariants(product.variants && product.variants.length > 0
      ? product.variants.map(v => ({ id: v.id, colorName: v.colorName, colorHex: v.colorHex, stock: v.stock }))
      : [{ colorName: '', colorHex: '#000000', stock: 0 }]
    );
    setIsModalOpen(true);
  };

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const data = await getCatalogProducts();
      setProducts(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Optimistic delete with rollback
  const handleDelete = async (id: string) => {
    if (!window.confirm('Tem certeza que deseja apagar?')) return;

    // Save current state for rollback
    const previousProducts = [...products];

    // Optimistic: remove immediately from UI
    setProducts(prev => prev.filter(p => p.id !== id));
    showToast('Produto removido com sucesso', 'success');

    try {
      await deleteProduct(id);
    } catch (err) {
      // Rollback on failure
      setProducts(previousProducts);
      showToast('Erro ao apagar produto. Revertendo...', 'error');
    }
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        stockQuantity: variants.reduce((acc, v) => acc + (v.stock || 0), 0),
        imageUrl: formData.imageUrl,
        active: formData.active,
        variants: variants.filter(v => v.colorName.trim() !== ''),
        originalPrice: formData.originalPrice ? parseFloat(formData.originalPrice) : undefined,
        isNew: formData.isNew,
        isBestSeller: formData.isBestSeller,
        isFeatured: formData.isFeatured,
        category: formData.category,
      };

      if (editingId) {
        await updateProduct(editingId, payload);
        showToast('Produto atualizado com sucesso!', 'success');
      } else {
        await createProduct(payload);
        showToast('Produto criado com sucesso!', 'success');
      }

      setIsModalOpen(false);
      fetchProducts();
    } catch (err) {
      showToast(editingId ? 'Erro ao atualizar produto' : 'Erro ao criar produto', 'error');
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 relative">
      {/* Toast Notification */}
      {toast && (
        <div className={`fixed top-6 right-6 z-[100] px-6 py-3 rounded-xl shadow-2xl text-sm font-medium text-white transition-all animate-in fade-in slide-in-from-top-2 ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'
          }`}>
          {toast.message}
        </div>
      )}

      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Catálogo e Estoque</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie produtos e visualize volumes de estoque.</p>
        </div>
        <button onClick={handleOpenCreate} className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-black transition-colors flex items-center gap-2 shadow-lg shadow-gray-900/20">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
          Adicionar
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-4 px-4 font-semibold text-gray-600">Produto</th>
              <th className="py-4 px-4 font-semibold text-gray-600">Preço Base</th>
              <th className="py-4 px-4 font-semibold text-gray-600">Estoque Absoluto</th>
              <th className="py-4 px-4 font-semibold text-gray-600 text-right">Ação</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={4} className="text-center py-10 text-gray-500">Recarregando matriz...</td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan={4} className="text-center py-10 text-gray-500">Nenhum produto em catálogo.</td></tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-4">
                      <img src={product.imageUrl || 'https://via.placeholder.com/40'} alt="" className="h-10 w-10 rounded-lg object-cover border border-gray-200" loading="lazy" />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-gray-900">{product.name}</p>
                          {product.active === false && (
                            <span className="bg-gray-100 text-gray-500 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Inativo</span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 w-48 truncate">{product.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm font-medium text-gray-900">
                    R$ {product.price.toFixed(2).replace('.', ',')}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${product.stockQuantity > 5 ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span className="text-sm font-medium text-gray-700">{product.stockQuantity} un.</span>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleOpenEdit(product)} className="text-primary hover:bg-primary/10 p-2 rounded-lg transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-lg shadow-2xl animate-in fade-in slide-in-from-bottom-4 overflow-y-auto max-h-[90vh]">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">{editingId ? 'Editar Produto' : 'Novo Produto'}</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 mb-4">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Produto Ativo na Vitrine</h3>
                  <p className="text-xs text-gray-500">Se desativado, ele não aparecerá para os clientes.</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" checked={formData.active} onChange={(e) => setFormData({ ...formData, active: e.target.checked })} className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                </label>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição</label>
                <input required type="text" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço Numérico</label>
                  <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({ ...formData, price: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Total Estoque (Calculado)</label>
                  <input readOnly type="number" value={variants.reduce((acc, v) => acc + (v.stock || 0), 0)} className="w-full h-10 px-3 rounded-lg border border-gray-300 bg-gray-50 cursor-not-allowed" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 font-bold">Categoria</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary bg-white font-medium"
                >
                  <option value="OLHOS">Olhos</option>
                  <option value="BOCA">Boca</option>
                  <option value="ROSTO">Rosto</option>
                  <option value="SKINCARE">Skin Care</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">URL Imagem Foto (opcional)</label>
                <input type="text" value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} className="w-full h-10 px-3 rounded-lg border border-gray-300 focus:ring-primary focus:border-primary" />
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Paleta de Cores (Opcional)</h3>
                  <button type="button" onClick={addVariant} className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg font-bold transition-colors flex items-center gap-1">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    Adicionar Cor
                  </button>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Preço Original (Riscado)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.originalPrice}
                    onChange={e => setFormData({ ...formData, originalPrice: e.target.value })}
                    className="w-full h-10 px-3 rounded-lg border border-gray-300"
                    placeholder="Ex: 99.90"
                  />
                </div>
                {/* Checkboxes para os Selos */}
                <div className="grid grid-cols-3 gap-4 py-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.isNew} onChange={e => setFormData({ ...formData, isNew: e.target.checked })} />
                    <span className="text-xs font-bold uppercase tracking-wider">Novo</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.isBestSeller} onChange={e => setFormData({ ...formData, isBestSeller: e.target.checked })} />
                    <span className="text-xs font-bold uppercase tracking-wider">Mais Vendido</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={formData.isFeatured} onChange={e => setFormData({ ...formData, isFeatured: e.target.checked })} />
                    <span className="text-xs font-bold uppercase tracking-wider">Destaque Home</span>
                  </label>
                </div>

                <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {variants.map((v, index) => (
                    <div key={index} className="flex items-center gap-3 bg-gray-50 p-3 rounded-xl border border-gray-100">
                      <div className="flex-1">
                        <input
                          required
                          type="text"
                          placeholder="Nome (ex: L20)"
                          value={v.colorName}
                          onChange={(e) => updateVariant(index, 'colorName', e.target.value)}
                          className="w-full text-xs font-medium bg-transparent border-none focus:ring-0 p-0"
                        />
                      </div>
                      <div className="w-8 h-8 rounded-lg overflow-hidden border border-gray-200 relative shrink-0">
                        <input
                          type="color"
                          value={v.colorHex}
                          onChange={(e) => updateVariant(index, 'colorHex', e.target.value)}
                          className="absolute inset-0 w-full h-full cursor-pointer scale-150"
                        />
                      </div>
                      <div className="w-20">
                        <input
                          type="number"
                          placeholder="Estoque"
                          value={v.stock}
                          onChange={(e) => updateVariant(index, 'stock', parseInt(e.target.value) || 0)}
                          className="w-full text-xs text-center font-bold bg-transparent border-none focus:ring-0 p-0"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeVariant(index)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4 mt-6 border-t border-gray-100">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-gray-600 font-medium hover:bg-gray-100 rounded-xl transition-colors">Cancelar</button>
                <button type="submit" className="flex-1 py-3 bg-gray-900 text-white font-bold rounded-xl hover:bg-black transition-colors shadow-lg shadow-gray-900/20">Salvar Cadastro</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
