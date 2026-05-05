import './CategoryPage.css';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { PackageX, ChevronRight, LayoutGrid } from 'lucide-react';
import ProductCard from '../../components/ProductCard/ProductCard'; 

const CategoryPage = () => {
  const { categoryName } = useParams();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const getSafeImageUrl = (mediaField) => {
    if (!mediaField || !mediaField.data) return "https://via.placeholder.com/400x300";
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    if (!dataItem || !dataItem.attributes || !dataItem.attributes.url) return "https://via.placeholder.com/400x300";
    const url = dataItem.attributes.url;
    return url.startsWith('http') ? url : `${apiUrl}${url}`;
  };

useEffect(() => {
    const fetchCategoryProducts = async () => {
      setLoading(true);
      try {
        // 🚀 السر هنا: تشفير اسم القسم عشان علامة الـ & والمسافات متبوظش الرابط
        const encodedCategory = encodeURIComponent(categoryName);
        
        const res = await axios.get(
          `${apiUrl}/api/products?filters[category][$eqi]=${encodedCategory}&sort=createdAt:desc&populate[images]=*&populate[seller][populate]=*`,
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        setProducts(res.data.data || []);
      } catch (error) {
        console.error("❌ Error fetching category products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoryProducts();
    window.scrollTo(0, 0);
  }, [categoryName, apiUrl, apiToken]);

  // تظبيط اسم القسم عشان يظهر أول حرف كابيتال في كل كلمة (Home & Furniture بدل home & furniture)
  const displayCategoryName = categoryName
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
  // ==========================================
  // 💀 Skeleton Loading UI
  // ==========================================
  if (loading) {
    return (
      <div className="cat-page-wrapper">
        <div className="cat-page-container">
          {/* Skeleton Breadcrumb */}
          <div className="skeleton skeleton-breadcrumb"></div>

          {/* Skeleton Header */}
          <div className="cat-page-header">
            <div className="cat-title-row">
              <div className="skeleton skeleton-icon-bg"></div>
              <div>
                <div className="skeleton skeleton-title"></div>
                <div className="skeleton skeleton-subtitle"></div>
              </div>
            </div>
            <div className="skeleton skeleton-badge"></div>
          </div>

          {/* Skeleton Grid (عرض 8 كروت وهمية) */}
          <div className="cat-products-grid">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="skeleton-card">
                <div className="skeleton skeleton-img"></div>
                <div className="skeleton-card-body">
                  <div className="skeleton skeleton-text"></div>
                  <div className="skeleton skeleton-text short"></div>
                  <div className="skeleton skeleton-price"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // ✨ Main UI (بعد التحميل)
  // ==========================================
  return (
    <div className="cat-page-wrapper">
      <div className="cat-page-container">
        
        <nav className="cat-page-nav">
          <Link to="/">Home</Link> <ChevronRight size={14}/>
           <Link to="/Categories"><span>Categories</span></Link>   <ChevronRight size={14}/>
          <span className="active">{displayCategoryName}</span>
        </nav>

        <div className="cat-page-header">
          <div className="cat-title-row">
            <div className="cat-icon-bg"><LayoutGrid size={28} color="#00B4D8" /></div>
            <div>
              <h1>{displayCategoryName}</h1>
              <p>Explore the newest products in {displayCategoryName}</p>
            </div>
          </div>
          <div className="cat-count-badge">
            {products.length} {products.length === 1 ? 'Item' : 'Items'}
          </div>
        </div>

        {products.length > 0 ? (
          <div className="cat-products-grid">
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
                  condition: prod.attributes.condition
                }}
              />
            ))}
          </div>
        ) : (
          <div className="cat-empty-state">
            <div className="cat-empty-icon"><PackageX size={60} color="#cbd5e1" /></div>
            <h2>No products found</h2>
            <p>We couldn't find any items in the <strong>{displayCategoryName}</strong> category right now.</p>
            <Link to="/" className="cat-back-home-btn">Browse All Products</Link>
          </div>
        )}

      </div>
    </div>
  );
};

export default CategoryPage;