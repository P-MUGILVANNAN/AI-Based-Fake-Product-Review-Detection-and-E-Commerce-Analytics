import React, { useState, useEffect } from 'react';
import { productApi } from '../../api/productApi';
import useAuth from '../../hooks/useAuth';
import { toast } from 'react-toastify';
import { Package, PlusCircle, Edit, Trash2, X, Star } from 'lucide-react';

const SellerProducts = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    price: '',
    stock: '',
    sku: '',
    imageUrl: ''
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        productApi.getProducts({ seller: user?._id || user?.id, limit: 50 }),
        productApi.getCategories()
      ]);

      if (prodRes.success) setProducts(prodRes.products || []);
      if (catRes.success) setCategories(catRes.categories || []);
    } catch (err) {
      toast.error('Failed to load merchant products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleOpenAdd = () => {
    setEditProduct(null);
    setFormData({
      title: '',
      description: '',
      category: categories[0]?._id || '',
      price: '',
      stock: '',
      sku: 'SKU-' + Math.floor(100000 + Math.random() * 900000),
      imageUrl: ''
    });
    setShowModal(true);
  };

  const handleOpenEdit = (prod) => {
    setEditProduct(prod);
    setFormData({
      title: prod.title,
      description: prod.description,
      category: prod.category?._id || prod.category || '',
      price: prod.price,
      stock: prod.stock,
      sku: prod.sku,
      imageUrl: prod.images?.[0]?.url || ''
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.sku || !formData.category) {
      toast.warn('Please fill all mandatory fields (Title, Category, Price, SKU)');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        category: formData.category,
        price: Number(formData.price),
        stock: Number(formData.stock) || 0,
        sku: formData.sku,
        images: formData.imageUrl ? [{ url: formData.imageUrl, alt: formData.title, isPrimary: true }] : []
      };

      if (editProduct) {
        const res = await productApi.updateProduct(editProduct._id, payload);
        if (res.success) {
          toast.success('Product updated successfully!');
          setShowModal(false);
          loadData();
        }
      } else {
        const res = await productApi.createProduct(payload);
        if (res.success) {
          toast.success('Product listed successfully!');
          setShowModal(false);
          loadData();
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to deactivate/delete '${title}'?`)) return;
    try {
      const res = await productApi.deleteProduct(id);
      if (res.success) {
        toast.success('Product deleted successfully');
        loadData();
      }
    } catch (err) {
      toast.error('Failed to delete product');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">My Products Catalog</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage your product inventory, SKU tracking, and marketplace listings.
          </p>
        </div>
        <button className="btn-primary text-xs" onClick={handleOpenAdd}>
          <PlusCircle className="w-4 h-4" /> Add New Product
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-3 text-xs text-slate-500">Loading catalog...</p>
        </div>
      ) : products.length === 0 ? (
        <div className="card p-12 text-center bg-white">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="font-bold text-secondary text-base">No Products Listed Yet</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Create your first product listing to start collecting authentic verified customer reviews.
          </p>
          <button className="btn-primary text-xs mt-4" onClick={handleOpenAdd}>
            Add Product
          </button>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Reviews</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/50 transition">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100'}
                          alt={p.title}
                          className="w-9 h-9 rounded object-cover flex-shrink-0"
                        />
                        <span className="font-semibold text-secondary truncate max-w-[200px]" title={p.title}>
                          {p.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px]">{p.sku}</td>
                    <td className="px-4 py-3">
                      <span className="badge-neutral text-[10px]">{p.category?.name || 'General'}</span>
                    </td>
                    <td className="px-4 py-3 font-bold text-secondary">${Number(p.price).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded text-[11px] font-semibold ${
                        p.stock > 5 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {p.stock} units
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-amber-500 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                        <span>{p.averageRating ? p.averageRating.toFixed(1) : '0.0'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium">{p.totalReviews || 0}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        p.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          className="p-1 rounded text-slate-400 hover:text-primary transition"
                          onClick={() => handleOpenEdit(p)}
                          title="Edit product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-1 rounded text-slate-400 hover:text-red-600 transition"
                          onClick={() => handleDelete(p._id, p.title)}
                          title="Delete product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="card w-full max-w-2xl p-6 space-y-4 bg-white shadow-2xl animate-in fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-secondary">
                {editProduct ? 'Edit Product Listing' : 'Add New Product Listing'}
              </h3>
              <button
                type="button"
                className="p-1 rounded-lg text-slate-400 hover:text-secondary"
                onClick={() => setShowModal(false)}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Product Title *</label>
                  <input
                    type="text"
                    className="input-field"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                    placeholder="e.g. Ultra Noise-Cancelling Wireless Headphones"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">SKU Code *</label>
                  <input
                    type="text"
                    className="input-field font-mono"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    required
                    disabled={!!editProduct}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    className="select-field text-xs"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Price ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    className="input-field"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Inventory Stock *</label>
                  <input
                    type="number"
                    min="0"
                    className="input-field"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Image URL</label>
                  <input
                    type="url"
                    className="input-field"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description *</label>
                  <textarea
                    className="input-field"
                    rows="3"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    placeholder="Provide product specifications and authentic marketing details..."
                  ></textarea>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  className="btn-secondary text-xs"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary text-xs"
                  disabled={submitting}
                >
                  {submitting ? 'Saving...' : editProduct ? 'Save Changes' : 'Create Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SellerProducts;
