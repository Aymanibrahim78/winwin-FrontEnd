import './Market.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, SlidersHorizontal, FilterX, Loader2, 
  ChevronDown, PackageX, ChevronRight, LayoutGrid,
  X, Tag
} from 'lucide-react';
import { useSearchParams, Link } from 'react-router-dom';

import ProductCard from '../../components/ProductCard/ProductCard';
import ProductSkeleton from '../../components/ProductCard/ProductSkeleton'; 
import { categories } from '../../../data/categoriesData'; 

const Market = () => {
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [searchParams] = useSearchParams();
  const initialSearchQuery = searchParams.get('q') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true); // للتحميل الأول فقط (يعرض سكيلتون)
  const [fetchingMore, setFetchingMore] = useState(false); // لتحميل "عرض المزيد"

  // 🌟 States الترقيم الجديدة (Load More) 🌟
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 12;

  // Filters
  const [searchTerm, setSearchTerm] = useState(initialSearchQuery);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 200000 });
  const [selectedCondition, setSelectedCondition] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt:desc');
  
  // Mobile Drawer State
  const [isFilterOpen, setIsFilterOpen] = useState(false);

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
    if (queryParam !== null) setSearchTerm(queryParam);
    else setSearchTerm('');
  }, [searchParams]);

  // 🌟 Strapi Query Engine 🌟
  useEffect(() => {
    const delayDebounceFn = setTimeout(async () => {
      // لو دي الصفحة الأولى بنعرض السكيلتون، لو بندوس "عرض المزيد" بنعرض زرار بيلف
      if (currentPage === 1) setLoading(true);
      else setFetchingMore(true);

      try {
        let queryParts = [
          `populate[seller][populate]=*`,
          `populate[images]=*`,
          `sort=${sortBy}`,
          `pagination[page]=${currentPage}`,
          `pagination[pageSize]=${pageSize}`
        ];

        if (searchTerm) queryParts.push(`filters[title][$containsi]=${encodeURIComponent(searchTerm)}`);
        if (selectedCategory !== 'All') queryParts.push(`filters[category][$eq]=${encodeURIComponent(selectedCategory)}`);
        if (selectedCondition !== 'All') queryParts.push(`filters[condition][$eq]=${encodeURIComponent(selectedCondition)}`);
        
        queryParts.push(`filters[price][$gte]=${priceRange.min}`);
        queryParts.push(`filters[price][$lte]=${priceRange.max}`);

        const finalQuery = queryParts.join('&');

        const res = await axios.get(`${apiUrl}/api/products?${finalQuery}`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        
        const newData = res.data.data || [];
        
        // 🌟 الدمج بذكاء عشان المنتجات متتكررش 🌟
        if (currentPage === 1) {
          setProducts(newData);
        } else {
          setProducts(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const filteredNew = newData.filter(p => !existingIds.has(p.id));
            return [...prev, ...filteredNew];
          });
        }
        
        setTotalPages(res.data.meta.pagination.pageCount); 

      } catch (error) {
        console.error("❌ Error fetching market data:", error);
      } finally {
        setLoading(false);
        setFetchingMore(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, selectedCategory, priceRange, selectedCondition, sortBy, currentPage, apiUrl, apiToken]);

  // دالة موحدة لتغيير الفلاتر (بترجعنا للصفحة الأولى وتمسح القديم)
  const handleFilterChange = (setter, value) => {
    setter(value);
    setCurrentPage(1); 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory('All');
    setPriceRange({ min: 0, max: 200000 });
    setSelectedCondition('All');
    setSortBy('createdAt:desc');
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.replaceState(null, '', '/market');
  };

  const handleQuickPrice = (min, max) => {
    setPriceRange({ min, max });
    setCurrentPage(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="market-wrapper">
      <div className="market-container">
        
        <div className="market-top-bar">
          <nav className="market-nav">
            <Link to="/">Home</Link> <ChevronRight size={14}/>
            <span className="active">Marketplace</span>
          </nav>
          
          <div className="market-title-area">
            <h1>Explore Market</h1>
            
            <div className="market-actions-row">
              <button className="mobile-filter-btn" onClick={() => setIsFilterOpen(true)}>
                <SlidersHorizontal size={18} /> Filters
              </button>

              <div className="market-sort-box">
                <span className="sort-label">Sort by:</span>
                <div className="sort-select-wrapper">
                  <select value={sortBy} onChange={(e) => handleFilterChange(setSortBy, e.target.value)}>
                    <option value="createdAt:desc">Newest Arrivals</option>
                    <option value="price:asc">Price: Low to High</option>
                    <option value="price:desc">Price: High to Low</option>
                  </select>
                  <ChevronDown size={16} className="sort-icon"/>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="market-main-layout">
          
          <div className={`market-overlay ${isFilterOpen ? 'active' : ''}`} onClick={() => setIsFilterOpen(false)}></div>

          <aside className={`market-sidebar ${isFilterOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
              <h3><SlidersHorizontal size={20}/> Filters</h3>
              <div style={{display:'flex', gap:'10px'}}>
                <button className="clear-filters-btn" onClick={clearFilters}>
                  <FilterX size={16}/> Clear
                </button>
                <button className="close-sidebar-mobile" onClick={() => setIsFilterOpen(false)}>
                  <X size={20}/>
                </button>
              </div>
            </div>

            <div className="filter-group">
              <label>Search Products</label>
              <div className="search-input-box">
                <Search size={18} color="#64748b"/>
                <input 
                  type="text" 
                  placeholder="What are you looking for?" 
                  value={searchTerm}
                  onChange={(e) => handleFilterChange(setSearchTerm, e.target.value)}
                />
              </div>
            </div>

            <div className="filter-group">
              <label>Categories</label>
              <div className="category-list">
                <div 
                  className={`cat-item ${selectedCategory === 'All' ? 'active' : ''}`}
                  onClick={() => { handleFilterChange(setSelectedCategory, 'All'); setIsFilterOpen(false); }}
                >
                  <div className="cat-icon-box"><LayoutGrid size={16}/></div> <span>All Categories</span>
                </div>
                {categories.map(cat => {
                  const Icon = cat.icon;
                  return (
                    <div 
                      key={cat.id} 
                      className={`cat-item ${selectedCategory === cat.name ? 'active' : ''}`}
                      onClick={() => { handleFilterChange(setSelectedCategory, cat.name); setIsFilterOpen(false); }}
                    >
                      <div className="cat-icon-box" style={{background: selectedCategory === cat.name ? cat.color : '#f1f5f9'}}>
                        <Icon size={16} color={selectedCategory === cat.name ? '#fff' : '#64748b'}/> 
                      </div>
                      <span>{cat.name}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="filter-group">
              <label>Price Range (EGP)</label>
              <div className="quick-price-pills">
                <button onClick={() => handleQuickPrice(0, 1000)}>Under 1K</button>
                <button onClick={() => handleQuickPrice(1000, 5000)}>1K - 5K</button>
                <button onClick={() => handleQuickPrice(5000, 200000)}>Over 5K</button>
              </div>
              <div className="price-inputs">
                <div className="price-field">
                  <span>Min</span>
                  <input 
                    type="number" 
                    value={priceRange.min} 
                    onChange={(e) => handleFilterChange(setPriceRange, {...priceRange, min: Number(e.target.value)})}
                  />
                </div>
                <div className="price-divider">-</div>
                <div className="price-field">
                  <span>Max</span>
                  <input 
                    type="number" 
                    value={priceRange.max} 
                    onChange={(e) => handleFilterChange(setPriceRange, {...priceRange, max: Number(e.target.value)})}
                  />
                </div>
              </div>
            </div>

            <div className="filter-group">
              <label>Condition</label>
              <div className="condition-pills">
                <button 
                  className={`cond-pill ${selectedCondition === 'All' ? 'active' : ''}`}
                  onClick={() => handleFilterChange(setSelectedCondition, 'All')}
                >
                  Any Condition
                </button>
                {conditionsList.map(cond => (
                  <button 
                    key={cond} 
                    className={`cond-pill ${selectedCondition === cond ? 'active' : ''}`}
                    onClick={() => handleFilterChange(setSelectedCondition, cond)}
                  >
                    {cond}
                  </button>
                ))}
              </div>
            </div>
            
            <button className="show-results-mobile" onClick={() => setIsFilterOpen(false)}>
              Show Results
            </button>
          </aside>

          {/* 🌟 Products Area 🌟 */}
          <div className="market-products-area">
            
            {loading ? (
              // 🌟 SKELETON LOADER GRID (لأول مرة بس) 🌟
              <div className="market-grid">
                {Array(pageSize).fill(0).map((_, idx) => (
                  <ProductSkeleton key={idx} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="market-empty-state">
                <PackageX size={80} color="#cbd5e1" strokeWidth={1.5}/>
                <h2>No products found</h2>
                <p>Try adjusting your filters, searching for something else, or removing the condition filter.</p>
                <button className="clear-btn-large" onClick={clearFilters}>Clear All Filters</button>
              </div>
            ) : (
              <>
                <div className="market-grid">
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

                {/* 🌟 زرار "عرض المزيد" الفخم 🌟 */}
                {!loading && currentPage < totalPages && (
                  <div className="load-more-container">
                    <button 
                      className="load-more-btn" 
                      onClick={() => setCurrentPage(prev => prev + 1)}
                      disabled={fetchingMore}
                    >
                      {fetchingMore ? (
                        <><Loader2 className="animate-spin" size={20} /> Loading...</>
                      ) : (
                        "Show More Products"
                      )}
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