import React, { useState, useEffect } from 'react';
import { adminApi } from '../../api/adminApi';
import { productApi } from '../../api/productApi';
import { toast } from 'react-toastify';
import { Package, Search, Star, Archive, CheckCircle2 } from 'lucide-react';

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes] = await Promise.all([
        adminApi.getProducts({
          category: categoryFilter || undefined,
          status: statusFilter || undefined,
          search: search || undefined,
          limit: 50
        }),
        productApi.getCategories()
      ]);

      if (prodRes.success) {
        setProducts(prodRes.products || []);
        setTotal(prodRes.total || 0);
      }
      if (catRes.success) setCategories(catRes.categories || []);
    } catch (err) {
      toast.error('Failed to load marketplace products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [categoryFilter, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  const handleStatusToggle = async (productId, currentStatus, title) => {
    const newStatus = currentStatus === 'active' ? 'archived' : 'active';
    if (!window.confirm(`Are you sure you want to change status of '${title}' to ${newStatus}?`)) return;

    try {
      const res = await adminApi.updateProductStatus(productId, { status: newStatus });
      if (res.success) {
        toast.success(`Product status set to ${newStatus}`);
        fetchProducts();
      }
    } catch (err) {
      toast.error('Failed to update product status');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">
            Marketplace Products Catalog Oversight
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Review product listings across all registered vendors, enforce compliance, and archive policy-violating goods.
          </p>
        </div>
        <span className="badge-neutral text-xs">Total Listed: {total}</span>
      </div>

      {/* Filter and Search Bar */}
      <div className="card p-4">
        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              className="input-field pl-9 pr-16 text-xs"
              placeholder="Search by title or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-primary text-white"
            >
              Search
            </button>
          </div>

          <div className="sm:col-span-3">
            <select
              className="select-field text-xs py-1.5"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              className="select-field text-xs py-1.5"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="active">Active</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          <div className="sm:col-span-1">
            <button
              type="button"
              className="btn-secondary w-full text-xs py-1.5"
              onClick={() => { setSearch(''); setCategoryFilter(''); setStatusFilter(''); }}
            >
              Reset
            </button>
          </div>
        </form>
      </div>

      {/* Products Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="text-center py-16">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-3 text-xs text-slate-500">Loading platform products...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="font-bold text-secondary text-base">No Products Match Filters</h3>
            <p className="text-xs text-slate-500 mt-1">Try modifying search or category options.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">SKU</th>
                  <th className="px-4 py-3 font-semibold">Seller</th>
                  <th className="px-4 py-3 font-semibold">Category</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Stock</th>
                  <th className="px-4 py-3 font-semibold">Rating</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold text-right">Action</th>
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
                          className="w-8 h-8 rounded object-cover flex-shrink-0"
                        />
                        <span className="font-semibold text-secondary truncate max-w-[200px]" title={p.title}>
                          {p.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px]">{p.sku}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-secondary">{p.seller?.name || 'Unknown'}</div>
                      <span className="text-[11px] text-slate-400">{p.seller?.email}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="badge-neutral text-[10px]">{p.category?.name || 'General'}</span>
                    </td>
                    <td className="px-4 py-3 font-bold text-secondary">${Number(p.price).toFixed(2)}</td>
                    <td className="px-4 py-3">{p.stock}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-amber-500 font-semibold">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        <span>{p.averageRating ? p.averageRating.toFixed(1) : '0.0'}</span>
                        <span className="text-slate-400 text-[10px]">({p.totalReviews || 0})</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        p.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleStatusToggle(p._id, p.status, p.title)}
                        className={`btn-secondary text-[11px] py-1 px-2.5 inline-flex ${
                          p.status === 'active' ? 'text-red-600 hover:text-red-700' : 'text-emerald-700 hover:text-emerald-800'
                        }`}
                      >
                        {p.status === 'active' ? (
                          <>
                            <Archive className="w-3.5 h-3.5" /> Archive
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" /> Activate
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ManageProducts;
