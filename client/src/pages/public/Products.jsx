import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { productApi } from '../../api/productApi';
import { toast } from 'react-toastify';
import { Search, Filter, Star, ShieldCheck, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '-createdAt');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1', 10));

  // Load Categories on mount
  useEffect(() => {
    productApi
      .getCategories()
      .then((res) => {
        if (res.success) setCategories(res.categories || []);
      })
      .catch((err) => console.error('Categories load error:', err));
  }, []);

  // Fetch Products on filter changes
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const params = {
          page,
          limit: 9,
          sort,
          ...(search && { search }),
          ...(category && { category }),
          ...(minRating && { minRating })
        };
        const res = await productApi.getProducts(params);
        if (res.success) {
          setProducts(res.products || []);
          setTotal(res.total || 0);
          setTotalPages(res.totalPages || 1);
        }
      } catch (err) {
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [search, category, minRating, sort, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    setSearchParams({ search, category, minRating, sort, page: '1' });
  };

  const handleCategorySelect = (slug) => {
    setCategory(slug);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header & Search Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-secondary">Product Catalog</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse verified products with AI-driven sentiment analysis and seller credibility insights.
          </p>
        </div>

        <form onSubmit={handleSearchSubmit} className="w-full md:w-auto">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              className="input-field pl-9 pr-20"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 px-2.5 py-1 text-xs font-semibold rounded-md bg-primary text-white hover:bg-primary-700 transition"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <div className="lg:col-span-1 space-y-6">
          <div className="card p-5 space-y-5">
            <div className="flex items-center gap-2 font-bold text-sm text-secondary pb-3 border-b border-slate-100">
              <Filter className="w-4 h-4 text-primary" /> Filter Options
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Category</label>
              <div className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleCategorySelect('')}
                  className={`w-full text-left px-3 py-1.5 text-xs rounded-lg transition font-medium ${
                    category === ''
                      ? 'bg-primary text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  All Categories
                </button>
                {categories.map((c) => (
                  <button
                    key={c._id}
                    type="button"
                    onClick={() => handleCategorySelect(c.slug)}
                    className={`w-full text-left px-3 py-1.5 text-xs rounded-lg transition font-medium ${
                      category === c.slug
                        ? 'bg-primary text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Minimum Rating */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Minimum Rating</label>
              <select
                className="select-field text-xs py-1.5"
                value={minRating}
                onChange={(e) => {
                  setMinRating(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">Any Rating</option>
                <option value="4">4 Stars & Above</option>
                <option value="3">3 Stars & Above</option>
                <option value="2">2 Stars & Above</option>
              </select>
            </div>

            {/* Sort Order */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Sort By</label>
              <select
                className="select-field text-xs py-1.5"
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="-createdAt">Newest First</option>
                <option value="price">Price: Low to High</option>
                <option value="-price">Price: High to Low</option>
                <option value="-averageRating">Highest Rated</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setSearch('');
                setCategory('');
                setMinRating('');
                setSort('-createdAt');
                setPage(1);
              }}
              className="btn-secondary w-full text-xs py-1.5"
            >
              Reset Filters
            </button>
          </div>
        </div>

        {/* Products Grid */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Showing {products.length} of {total} products</span>
            <span>Page {page} of {totalPages}</span>
          </div>

          {loading ? (
            <div className="text-center py-16">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="mt-3 text-xs text-slate-500">Loading catalog...</p>
            </div>
          ) : products.length === 0 ? (
            <div className="card p-12 text-center">
              <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-secondary text-base">No Products Found</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No items matched your current filter criteria. Try resetting your search or category filters.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((p) => (
                <div key={p._id} className="card-hover flex flex-col overflow-hidden">
                  <div className="relative aspect-video sm:aspect-square bg-slate-100 overflow-hidden">
                    <img
                      src={p.images?.[0]?.url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80'}
                      alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="badge-neutral text-[10px] font-semibold bg-white/90 backdrop-blur-sm shadow-sm">
                        {p.category?.name || 'General'}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 flex-1 flex flex-col">
                    <h3 className="font-bold text-sm text-secondary line-clamp-1 mb-1" title={p.title}>
                      <Link to={`/products/${p._id}`} className="hover:text-primary transition">
                        {p.title}
                      </Link>
                    </h3>

                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                      {p.description}
                    </p>

                    <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="text-base font-extrabold text-secondary">
                          ${Number(p.price).toFixed(2)}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-amber-500">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span className="font-semibold">{p.averageRating ? p.averageRating.toFixed(1) : '0.0'}</span>
                          <span className="text-[11px] text-slate-400">({p.totalReviews || 0})</span>
                        </div>
                      </div>

                      <Link
                        to={`/products/${p._id}`}
                        className="btn-primary text-xs py-1.5 px-3"
                      >
                        Details <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <button
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                Previous
              </button>
              <span className="text-xs font-semibold text-slate-600 px-3">
                {page} / {totalPages}
              </span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
                className="btn-secondary text-xs px-3 py-1.5"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
