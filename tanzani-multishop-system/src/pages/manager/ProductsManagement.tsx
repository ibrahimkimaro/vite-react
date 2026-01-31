import React, { useEffect, useState, useMemo } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Package,
    Plus,
    Search,
    Edit2,
    Trash2,
    AlertCircle,
    ChevronRight,
    Check,
    X,
    LayoutGrid,
    List as ListIcon,
    RefreshCw,
    DollarSign,
    FileText,
} from 'lucide-react';
import api from '../../lib/api';
import DashboardLayout from '../../components/dashboard/layout/DashboardLayout';
import LoadingScreen from '../../components/ui/LoadingScreen';
import type { Product, CreateProductData } from '../../types/product.types';

const ProductsManagement: React.FC = () => {
    const { shopId } = useParams<{ shopId: string }>();
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState<Product[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
    const [showAddModal, setShowAddModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [formLoading, setFormLoading] = useState(false);
    const [attributeList, setAttributeList] = useState<{ key: string; value: string }[]>([]);
    const [isManualSKU, setIsManualSKU] = useState(false);

    // Form state
    const [formData, setFormData] = useState<CreateProductData>({
        name: '',
        sku: '',
        price: 0,
        stock: 0,
        cost_price: 0,
        min_stock_level: 5,
        description: '',
        is_active: true
    });

    // Generate SKU automatically
    const generateSKU = (name: string, attrs: { key: string; value: string }[]) => {
        if (isManualSKU) return formData.sku;

        const base = name.trim().slice(0, 3).toUpperCase();
        const suffixes = attrs
            .filter(a => a.key.trim() && a.value.trim())
            .map(a => a.value.trim().toUpperCase().replace(/\s+/g, '').slice(0, 4));

        return [base, ...suffixes].filter(Boolean).join('-');
    };

    // Effect to sync SKU when name or attributes change
    useEffect(() => {
        if (!isManualSKU && (formData.name || attributeList.length > 0)) {
            const newSKU = generateSKU(formData.name, attributeList);
            setFormData(prev => ({ ...prev, sku: newSKU }));
        }
    }, [formData.name, attributeList, isManualSKU]);

    // Handle attribute changes and sync to extra_attributes
    useEffect(() => {
        const extra: Record<string, string> = {};
        attributeList.forEach(attr => {
            if (attr.key.trim()) {
                extra[attr.key.trim()] = attr.value;
            }
        });
        setFormData(prev => ({ ...prev, extra_attributes: extra }));
    }, [attributeList]);

    useEffect(() => {
        fetchProducts();
    }, [shopId]);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const response = await api.get(`/api/shop/product/all/${shopId}/`);
            setProducts(response.data);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setFormLoading(true);
            const response = await api.post(`/api/shop/product/add/${shopId}/`, formData);
            setProducts([...products, response.data]);
            setShowAddModal(false);
            resetForm();
        } catch (error) {
            console.error('Error adding product:', error);
        } finally {
            setFormLoading(false);
        }
    };

    const handleUpdateProduct = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingProduct) return;
        try {
            setFormLoading(true);
            const response = await api.patch(`/api/shop/product/${shopId}/${editingProduct.id}/`, formData);
            setProducts(products.map(p => p.id === editingProduct.id ? response.data : p));
            setEditingProduct(null);
            resetForm();
        } catch (error) {
            console.error('Error updating product:', error);
        } finally {
            setFormLoading(false);
        }
    };

    const handleDeleteProduct = async (productId: string) => {
        if (!window.confirm('Are you sure you want to delete this product?')) return;
        try {
            await api.delete(`/api/shop/product/delete/${shopId}/${productId}/`);
            setProducts(products.filter(p => p.id !== productId));
            if (selectedProduct?.id === productId) setSelectedProduct(null);
        } catch (error) {
            console.error('Error deleting product:', error);
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            sku: '',
            price: 0,
            stock: 0,
            cost_price: 0,
            min_stock_level: 5,
            description: '',
            is_active: true,
            extra_attributes: {}
        });
        setAttributeList([]);
        setIsManualSKU(false);
    };

    const openEditModal = (product: Product) => {
        setEditingProduct(product);
        const attrs = Object.entries(product.extra_attributes || {}).map(([key, value]) => ({
            key,
            value: String(value)
        }));
        setAttributeList(attrs);
        setIsManualSKU(true);

        setFormData({
            name: product.name,
            sku: product.sku,
            price: Number(product.price),
            stock: product.stock,
            cost_price: Number(product.cost_price),
            min_stock_level: product.min_stock_level,
            description: product.description || '',
            is_active: product.is_active,
            extra_attributes: product.extra_attributes || {}
        });
    };

    const filteredProducts = useMemo(() => {
        return products.filter(p =>
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            p.sku.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [products, searchTerm]);

    if (loading) return <LoadingScreen />;

    return (
        <DashboardLayout>
            <div className="space-y-6">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Product Management</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Inventory control and product catalog for your shop</p>
                    </div>
                    <button
                        onClick={() => { resetForm(); setShowAddModal(true); }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                    >
                        <Plus className="w-5 h-5" />
                        Add New Product
                    </button>
                </div>

                {/* Filter & Search Bar */}
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name or SKU..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 outline-none"
                        />
                    </div>
                    <div className="flex items-center gap-2 bg-gray-50 dark:bg-gray-800 p-1 rounded-xl shrink-0">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}
                        >
                            <LayoutGrid className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400' : 'text-gray-400'}`}
                        >
                            <ListIcon className="w-4 h-4" />
                        </button>
                    </div>
                    <button
                        onClick={fetchProducts}
                        className="p-2.5 bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition-all shrink-0"
                    >
                        <RefreshCw className="w-4 h-4" />
                    </button>
                </div>

                {/* Product Area */}
                <AnimatePresence mode="wait">
                    {filteredProducts.length === 0 ? (
                        <motion.div
                            key="empty"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="bg-white dark:bg-gray-900 border border-dashed border-gray-200 dark:border-gray-800 rounded-3xl p-12 text-center"
                        >
                            <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Package className="w-10 h-10 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">No Products Found</h3>
                            <p className="text-gray-500 dark:text-gray-400 max-w-xs mx-auto mt-2">
                                {searchTerm ? "We couldn't find any products matching your search criteria." : "Start by adding your first product to your shop's inventory."}
                            </p>
                            {!searchTerm && (
                                <button
                                    onClick={() => setShowAddModal(true)}
                                    className="mt-6 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium transition-all"
                                >
                                    Add Your First Product
                                </button>
                            )}
                        </motion.div>
                    ) : viewMode === 'grid' ? (
                        <div key="grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredProducts.map((product) => (
                                <ProductCard
                                    key={product.id}
                                    product={product}
                                    onClick={() => setSelectedProduct(product)}
                                    onEdit={() => openEditModal(product)}
                                    onDelete={() => handleDeleteProduct(product.id)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div key="list" className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
                                    <tr>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Product Info</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">SKU</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Stock</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Price</th>
                                        <th className="px-6 py-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                                    {filteredProducts.map((product) => (
                                        <ProductRow
                                            key={product.id}
                                            product={product}
                                            onClick={() => setSelectedProduct(product)}
                                            onEdit={() => openEditModal(product)}
                                            onDelete={() => handleDeleteProduct(product.id)}
                                        />
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </AnimatePresence>

                {/* Add/Edit Modal */}
                <AnimatePresence>
                    {(showAddModal || editingProduct) && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                                onClick={() => { setShowAddModal(false); setEditingProduct(null); }}
                            />
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                                className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-950 rounded-[2.5rem] shadow-2xl border border-gray-200 dark:border-gray-800"
                            >
                                <div className="p-8">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center">
                                                <Package className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                                            </div>
                                            <div>
                                                <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                                                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                                                </h2>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">Enter product details below</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => { setShowAddModal(false); setEditingProduct(null); }}
                                            className="p-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-2xl transition-all"
                                        >
                                            <X className="w-6 h-6 text-gray-400" />
                                        </button>
                                    </div>

                                    <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct} className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Product Name</label>
                                                <input
                                                    required
                                                    type="text"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    className="w-full px-5 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                                                    placeholder="e.g. iPhone 15 Pro"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <div className="flex items-center justify-between ml-1">
                                                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300">SKU</label>
                                                    <button
                                                        type="button"
                                                        onClick={() => setIsManualSKU(!isManualSKU)}
                                                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider transition-all ${isManualSKU ? 'bg-amber-100 text-amber-600' : 'bg-indigo-100 text-indigo-600'}`}
                                                    >
                                                        {isManualSKU ? 'Manual Mode' : 'Auto Generated'}
                                                    </button>
                                                </div>
                                                <input
                                                    required
                                                    type="text"
                                                    value={formData.sku}
                                                    onChange={(e) => {
                                                        setFormData({ ...formData, sku: e.target.value.toUpperCase() });
                                                        setIsManualSKU(true);
                                                    }}
                                                    className={`w-full px-5 py-3.5 border rounded-2xl text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all ${!isManualSKU ? 'bg-indigo-50/30 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800' : 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800'}`}
                                                    placeholder="e.g. PH-IPH15P-BK"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Cost Price</label>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        required
                                                        type="text"
                                                        inputMode="decimal"
                                                        value={formData.cost_price}
                                                        onChange={(e) => {
                                                            const val = e.target.value.replace(/[^\d.]/g, '');
                                                            setFormData({ ...formData, cost_price: Number(val) || 0 });
                                                        }}
                                                        className="w-full pl-10 pr-5 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                        placeholder="0.00"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Selling Price</label>
                                                <div className="relative">
                                                    <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                                    <input
                                                        required
                                                        type="text"
                                                        inputMode="decimal"
                                                        value={formData.price}
                                                        onChange={(e) => {
                                                            const val = e.target.value.replace(/[^\d.]/g, '');
                                                            setFormData({ ...formData, price: Number(val) || 0 });
                                                        }}
                                                        className="w-full pl-10 pr-5 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                        placeholder="0.00"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Stock Level</label>
                                                <input
                                                    required
                                                    type="number"
                                                    value={formData.stock}
                                                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                                                    className="w-full px-5 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Min Stock Alert</label>
                                                <input
                                                    required
                                                    type="number"
                                                    value={formData.min_stock_level}
                                                    onChange={(e) => setFormData({ ...formData, min_stock_level: Number(e.target.value) })}
                                                    className="w-full px-5 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-medium"
                                                />
                                            </div>
                                        </div>

                                        {/* Dynamic Attributes Section */}
                                        <div className="space-y-4">
                                            <div className="flex items-center justify-between">
                                                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Product Variants / Attributes</h3>
                                                <button
                                                    type="button"
                                                    onClick={() => setAttributeList([...attributeList, { key: '', value: '' }])}
                                                    className="text-xs flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                                                >
                                                    <Plus className="w-3 h-3" /> Add Attribute
                                                </button>
                                            </div>

                                            <div className="space-y-3">
                                                {attributeList.map((attr, index) => (
                                                    <motion.div
                                                        initial={{ opacity: 0, x: -10 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        key={index}
                                                        className="flex items-center gap-3"
                                                    >
                                                        <div className="flex-1 grid grid-cols-2 gap-3 p-3 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                                                            <input
                                                                placeholder="Feature (e.g. Color)"
                                                                value={attr.key}
                                                                onChange={(e) => {
                                                                    const newList = [...attributeList];
                                                                    newList[index].key = e.target.value;
                                                                    setAttributeList(newList);
                                                                }}
                                                                className="bg-transparent border-none text-sm font-medium outline-none text-gray-900 dark:text-white"
                                                            />
                                                            <input
                                                                placeholder="Value (e.g. Black)"
                                                                value={attr.value}
                                                                onChange={(e) => {
                                                                    const newList = [...attributeList];
                                                                    newList[index].value = e.target.value;
                                                                    setAttributeList(newList);
                                                                }}
                                                                className="bg-transparent border-none text-sm outline-none text-gray-500 dark:text-gray-400"
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => setAttributeList(attributeList.filter((_, i) => i !== index))}
                                                            className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                                                        >
                                                            <X className="w-4 h-4" />
                                                        </button>
                                                    </motion.div>
                                                ))}
                                                {attributeList.length === 0 && (
                                                    <p className="text-xs text-center py-4 text-gray-400 italic">No attributes added yet. Add "Color", "Size", or "Series" to distinguish variants.</p>
                                                )}
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <label className="text-sm font-bold text-gray-700 dark:text-gray-300 ml-1">Description</label>
                                            <textarea
                                                value={formData.description}
                                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                                rows={3}
                                                className="w-full px-5 py-3.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none font-medium"
                                                placeholder="Product features, color, storage, etc."
                                            />
                                        </div>

                                        <div className="flex gap-4 pt-4">
                                            <button
                                                type="button"
                                                onClick={() => { setShowAddModal(false); setEditingProduct(null); }}
                                                className="flex-1 py-4 px-6 border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 font-bold rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-900 transition-all active:scale-[0.98]"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                disabled={formLoading}
                                                type="submit"
                                                className="flex-3 py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-xl shadow-indigo-500/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                {formLoading ? (
                                                    <RefreshCw className="w-5 h-5 animate-spin" />
                                                ) : (
                                                    <Check className="w-5 h-5" />
                                                )}
                                                {editingProduct ? 'Update Product' : 'Create Product'}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </motion.div>
                        </div>
                    )}
                </AnimatePresence>

                {/* Product Detail Bottom Sheet */}
                <DetailSheet
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    onEdit={(p) => {
                        setSelectedProduct(null);
                        openEditModal(p);
                    }}
                />
            </div>
        </DashboardLayout>
    );
};

const DetailSheet: React.FC<{
    product: Product | null;
    onClose: () => void;
    onEdit: (p: Product) => void;
}> = ({ product, onClose, onEdit }) => {
    if (!product) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center p-0 sm:p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />
            <motion.div
                initial={{ y: "100%" }}
                animate={{ y: 0 }}
                exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="relative w-full max-w-lg bg-white dark:bg-gray-950 rounded-t-[2.5rem] sm:rounded-[2.5rem] shadow-2xl overflow-hidden border-t sm:border border-gray-200 dark:border-gray-800"
            >
                <div className="absolute top-3 left-1/2 -translate-x-1/2 w-12 h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full sm:hidden" />

                <div className="p-8 pt-10 sm:p-8">
                    <div className="flex items-start justify-between mb-8">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl flex items-center justify-center">
                                <Package className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                            </div>
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 dark:text-white leading-tight">{product.name}</h2>
                                <p className="text-sm font-mono text-gray-500 dark:text-gray-400 uppercase tracking-widest">{product.sku}</p>
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-all">
                            <X className="w-6 h-6 text-gray-400" />
                        </button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-3xl border border-gray-100 dark:border-gray-800">
                            <p className="text-[10px] font-bold text-gray-400 uppercase mb-1 tracking-widest">Inventory</p>
                            <p className="text-xl font-black text-gray-900 dark:text-white">{product.stock} Units</p>
                            <p className="text-[10px] text-gray-500 mt-1">Min. Alert: {product.min_stock_level}</p>
                        </div>
                        <div className="p-4 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-3xl border border-indigo-100/50 dark:border-indigo-800/50">
                            <p className="text-[10px] font-bold text-indigo-400 uppercase mb-1 tracking-widest">Pricing</p>
                            <p className="text-xl font-black text-indigo-600 dark:text-indigo-400">{Number(product.price).toLocaleString()}</p>
                            <p className="text-[10px] text-indigo-400/70 mt-1">Cost: {Number(product.cost_price).toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {product.description && (
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-gray-400" /> Description
                                </h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-gray-900/50 p-4 rounded-2xl border border-gray-100 dark:border-gray-800">
                                    {product.description}
                                </p>
                            </div>
                        )}

                        {Object.entries(product.extra_attributes || {}).length > 0 && (
                            <div>
                                <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <LayoutGrid className="w-4 h-4 text-gray-400" /> Specifications
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {Object.entries(product.extra_attributes).map(([key, value]) => (
                                        <div key={key} className="flex flex-col gap-1 p-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{key}</span>
                                            <span className="text-sm font-bold text-gray-900 dark:text-white">{String(value)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="mt-8 pt-8 border-t border-gray-100 dark:border-gray-800 flex gap-4">
                        <button
                            onClick={() => onEdit(product)}
                            className="flex-1 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-xl shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            <Edit2 className="w-5 h-5" /> Edit Product
                        </button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

const ProductCard: React.FC<{ product: Product; onClick: () => void; onEdit: () => void; onDelete: () => void }> = ({ product, onClick, onEdit, onDelete }) => {
    const isLowStock = product.stock <= product.min_stock_level;

    return (
        <motion.div
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            onClick={onClick}
            className="group bg-white dark:bg-gray-900 rounded-[2rem] border border-gray-200 dark:border-gray-800 p-6 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all duration-500 cursor-pointer"
        >
            <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-2xl ${isLowStock ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' : 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400'}`}>
                    <Package className="w-6 h-6" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(); }}
                        className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                        <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <div className="space-y-4">
                <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1">{product.name}</h3>
                    <p className="text-xs font-mono text-gray-400 dark:text-gray-500 uppercase tracking-widest">{product.sku}</p>
                </div>

                {/* Display Attributes as small chips if present */}
                {Object.entries(product.extra_attributes || {}).length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {Object.entries(product.extra_attributes).map(([key, value]) => (
                            <span key={key} className="px-2 py-0.5 bg-gray-100 dark:bg-gray-800 text-[10px] font-medium text-gray-600 dark:text-gray-400 rounded-md border border-gray-200 dark:border-gray-700">
                                {key}: {String(value)}
                            </span>
                        ))}
                    </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                    <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                        <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase mb-1">Stock</p>
                        <div className="flex items-center gap-2">
                            <span className={`text-sm font-bold ${isLowStock ? 'text-amber-600' : 'text-gray-900 dark:text-white'}`}>{product.stock}</span>
                            {isLowStock && <AlertCircle className="w-3.5 h-3.5 text-amber-600 animate-pulse" />}
                        </div>
                    </div>
                    <div className="p-3 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-2xl">
                        <p className="text-[10px] font-bold text-indigo-400 uppercase mb-1">Price</p>
                        <span className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                            {Number(product.price).toLocaleString()}
                        </span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

const ProductRow: React.FC<{ product: Product; onClick: () => void; onEdit: () => void; onDelete: () => void }> = ({ product, onClick, onEdit, onDelete }) => {
    const isLowStock = product.stock <= product.min_stock_level;

    return (
        <tr
            className="group hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer"
            onClick={onClick}
        >
            <td className="px-6 py-4">
                <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isLowStock ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'}`}>
                        <Package className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                        <p className="font-bold text-gray-900 dark:text-white truncate max-w-[200px]">{product.name}</p>
                        {/* Show attributes inline in list view */}
                        {Object.entries(product.extra_attributes || {}).length > 0 ? (
                            <div className="flex gap-2 mt-0.5 overflow-hidden">
                                {Object.entries(product.extra_attributes).slice(0, 2).map(([key, value]) => (
                                    <span key={key} className="text-[10px] text-indigo-500 font-medium whitespace-nowrap">
                                        {key}: {String(value)}
                                    </span>
                                ))}
                                {Object.keys(product.extra_attributes).length > 2 && <span className="text-[10px] text-gray-400">...</span>}
                            </div>
                        ) : (
                            <p className="text-xs text-gray-400 dark:text-gray-500 truncate max-w-[200px]">{product.description || 'No description'}</p>
                        )}
                    </div>
                </div>
            </td>
            <td className="px-6 py-4">
                <span className="text-xs font-mono text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-lg uppercase">
                    {product.sku}
                </span>
            </td>
            <td className="px-6 py-4">
                <div className="flex items-center gap-2">
                    <span className={`font-bold ${isLowStock ? 'text-amber-600' : 'text-gray-900 dark:text-white'}`}>{product.stock}</span>
                    {isLowStock && (
                        <div className="flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-100 dark:bg-amber-900/30 px-2 py-0.5 rounded-full uppercase tracking-widest">
                            <AlertCircle className="w-3 h-3" />
                            Low
                        </div>
                    )}
                </div>
            </td>
            <td className="px-6 py-4 font-bold text-gray-900 dark:text-white">
                {Number(product.price).toLocaleString()}
            </td>
            <td className="px-6 py-4 text-right">
                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={(e) => { e.stopPropagation(); onEdit(); }}
                        className="p-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                        <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                        className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            </td>
        </tr>
    );
};

export default ProductsManagement;
