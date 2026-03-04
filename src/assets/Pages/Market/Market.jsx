import './Market.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, SlidersHorizontal, FilterX, Loader2, 
  ChevronDown, PackageX, ChevronRight, LayoutGrid,
  ChevronLeft
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

import ProductCard from '../../components/ProductCard/ProductCard';
import { categories } from '../../../Data/categoriesData'; 

const Market = () => {
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [searchParams] = useSearchParams();
  const initialSearchQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🌟 States الترقيم (Pagination) 🌟
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 12;

  // الفلاتر
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 200000 });
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt:desc');

  const conditionsList = ["New", "Like New", "Good", "Fair"];

  const getSafeImageUrl = (mediaField) => {
    if (!mediaField || !mediaField.data) return "https://via.placeholder.com/300x200";
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    if (!dataItem || !dataItem.attributes || !dataItem.attributes.url) return "https://via.placeholder.com/300x200";
    const url = dataItem.attributes.url;
    return url.startsWith('http') ? url : `${apiUrl}${url}`;
  };

  useEffect(() => {
    const queryParam = searchParams.get('q');
    if (queryParam !== null) {
      setSearchTerm(queryParam);
    } else {
      setSearchTerm('');
    }
  }, [searchParams]);

  // Strapi Query Engine
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      setLoading(true);
      try {
        let queryParts = [
          `populate[seller][populate]=*`,
          `populate[images]=*`,
          `sort=${sortBy}`,
          `pagination[page]=${currentPage}`,
          `pagination[pageSize]=${pageSize}`
        ];

        if (searchTerm) queryParts.push(`filters[title][$containsi]=${searchTerm}`);
        if (selectedCategory !== 'All') queryParts.push(`filters[category][$eq]=${selectedCategory}`);
        if (selectedCondition !== 'All') queryParts.push(`filters[condition][$eq]=${selectedCondition}`);
        queryParts.push(`filters[price][$gte]=${priceRange.min}`);
        queryParts.push(`filters[price][$lte]=${priceRange.max}`);

        const finalQuery = queryParts.join('&');

        const res = await axios.get(`${apiUrl}/api/products?${finalQuery}`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        
        setProducts(res.data.data || []);
        setTotalPages(res.data.meta.pagination.pageCount); // استقبال عدد الصفحات من Strapi

      } catch (error) {
        console.error("❌ Error fetching market data:", error);
      } finally {
        setLoading(false);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedCategory, priceRange, selectedCondition, sortBy, currentPage, apiUrl, apiToken]);

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setPriceRange({ min: 0, max: 200000 });
    setSelectedCondition('All');
    setSortBy('createdAt:desc');
    setCurrentPage(1);
    window.history.replaceState(null, '', '/market');
  };

  return (
    <div className="market-wrapper">
      <div className="market-container">
        
        <div className="market-top-bar">
          <nav className="market-nav">
            <a href="/">Home</a> <ChevronRight size={14}/>
            <span className="active">Marketplace</span>
          </nav>
          
          <div className="market-title-area">
            <h1>Explore Market</h1>
            <div className="market-sort-box">
              <span className="sort-label">Sort by:</span>
              <div className="sort-select-wrapper">
                <select value={sortBy} onChange={(e) => { setSortBy(e.target.value); setCurrentPage(1); }}>
                  <option value="createdAt:desc">Newest Arrivals</option>
                  <option value="price:asc">Price: Low to High</option>
                  <option value="price:desc">Price: High to Low</option>
                </select>
                <ChevronDown size={16} className="sort-icon"/>
              </div>
            </div>
          </div>
        </div>

        <div className="market-main-layout">
          
          <aside className="market-sidebar">
            <div className="sidebar-header">
              <h3><SlidersHorizontal size={20}/> Filters</h3>
              <button className="clear-filters-btn" onClick={clearFilters}>
                <FilterX size={16}/> Clear
              </button>
            </div>

            <div className="filter-group">
              <label>Search Products</label>
              <div className="search-input-box">
                <Search size={18} color="#64748b"/>
                <input 
                  type="text" 
                  placeholder="What are you looking for?" 
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                />
              </div>
            </div>

            <div className="filter-group">
              <label>Categories</label>
              <div className="category-list">
                <div 
                  className={`cat-item ${selectedCategory === 'All' ? 'active' : ''}`}
                  onClick={() => { setSelectedCategory('All'); setCurrentPage(1); }}
                >
                  <LayoutGrid size={18}/> <span>All Categories</span>
                </div>
                {categories.map(cat => {
                  const Icon = cat.icon;
                  return (
                    <div 
                      key={cat.id} 
                      className={`cat-item ${selectedCategory === cat.name ? 'active' : ''}`}
                      onClick={() => { setSelectedCategory(cat.name); setCurrentPage(1); }}
                    >
                      <Icon size={18} color={selectedCategory === cat.name ? '#00B4D8' : '#64748b'}/> 
                      <span>{cat.name}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="filter-group">
              <label>Price Range (EGP)</label>
              <div className="price-inputs">
                <div className="price-field">
                  <span>Min</span>
                  <input 
                    type="number" 
                    value={priceRange.min} 
                    onChange={(e) => { setPriceRange({...priceRange, min: Number(e.target.value)}); setCurrentPage(1); }}
                  />
                </div>
                <div className="price-divider">-</div>
                <div className="price-field">
                  <span>Max</span>
                  <input 
                    type="number" 
                    value={priceRange.max} 
                    onChange={(e) => { setPriceRange({...priceRange, max: Number(e.target.value)}); setCurrentPage(1); }}
                  />
                </div>
              </div>
            </div>

            <div className="filter-group">
              <label>Condition</label>
              <div className="condition-list">
                <label className="radio-label">
                  <input 
                    type="radio" 
                    name="condition" 
                    checked={selectedCondition === 'All'}
                    onChange={() => { setSelectedCondition('All'); setCurrentPage(1); }}
                  />
                  <span className="radio-custom"></span>
                  Any Condition
                </label>
                {conditionsList.map(cond => (
                  <label key={cond} className="radio-label">
                    <input 
                      type="radio" 
                      name="condition" 
                      checked={selectedCondition === cond}
                      onChange={() => { setSelectedCondition(cond); setCurrentPage(1); }}
                    />
                    <span className="radio-custom"></span>
                    {cond}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          <div className="market-products-area">
            {loading ? (
              <div className="market-loader"><Loader2 className="animate-spin" size={60} color="#00B4D8"/></div>
            ) : products.length === 0 ? (
              <div className="market-empty-state">
                <PackageX size={80} color="#cbd5e1" strokeWidth={1}/>
                <h2>No products found</h2>
                <p>Try adjusting your filters or searching for something else.</p>
                <button className="clear-btn-large" onClick={clearFilters}>Clear All Filters</button>
              </div>
            ) : (
              <>
                <div className="market-grid" style={{ minHeight: '600px' }}>
                  {products.map(prod => (
                    <ProductCard 
                      key={prod.id}
                      product={{
                        id: prod.id,
                        title: prod.attributes.title,
                        price: prod.attributes.price,
                        image: getSafeImageUrl(prod.attributes.images),
                        location: prod.attributes.seller?.data?.attributes?.governorate || "Egypt",
                        timeAgo: new Date(prod.attributes.createdAt).toLocaleDateString(),
                        condition: prod.attributes.condition,
                        isSold: prod.attributes.isSold
                      }}
                    />
                  ))}
                </div>

                {/* 🌟 شريط الترقيم الأسفل (Pagination) 🌟 */}
                {totalPages > 1 && (
                  <div className="pagination-container market-pagination">
                    <button 
                      className="pagination-btn" 
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(prev => prev - 1)}
                    >
                      <ChevronLeft size={20}/>
                    </button>

                    {[...Array(totalPages)].map((_, i) => (
                      <button 
                        key={i} 
                        className={`pagination-number ${currentPage === i + 1 ? 'active' : ''}`}
                        onClick={() => setCurrentPage(i + 1)}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button 
                      className="pagination-btn" 
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(prev => prev + 1)}
                    >
                      <ChevronRight size={20}/>
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default Market;