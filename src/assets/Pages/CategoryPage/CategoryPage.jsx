import './CategoryPage.css';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Loader2, PackageX, ChevronRight, LayoutGrid } from 'lucide-react';

// تأكد من مسار الكومبوننت بتاع المنتج عندك
import ProductCard from '../../components/ProductCard/ProductCard'; 

const CategoryPage = () => {
  // 1. استخراج اسم القسم من الرابط (مثلاً: gaming)
  const { categoryName } = useParams();
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  // دالة الصور الذكية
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
        // 🚀 السر هنا: 
        // 1. $eqi = بيبحث عن القسم سواء مكتوب حروف كابيتال أو سمول
        // 2. sort=createdAt:desc = بيجيب أحدث المنتجات في الأول (زي ما طلبت بالظبط)
        const res = await axios.get(
          `${apiUrl}/api/products?filters[category][$eqi]=${categoryName}&sort=createdAt:desc&populate[images]=*&populate[seller][populate]=*`,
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
    // عشان لما تفتح الصفحة تلاقي نفسك فوق
    window.scrollTo(0, 0);
  }, [categoryName, apiUrl, apiToken]);

  // تظبيط اسم القسم عشان يظهر أول حرف كابيتال في العنوان (Gaming بدل gaming)
  const displayCategoryName = categoryName.charAt(0).toUpperCase() + categoryName.slice(1);

  if (loading) return <div className="cat-page-loader"><Loader2 className="animate-spin" size={50} color="#00B4D8"/></div>;

  return (
    <div className="cat-page-wrapper">
      <div className="cat-page-container">
        
        {/* شريط التنقل العلوي (Breadcrumbs) */}
        <nav className="cat-page-nav">
          <Link to="/">Home</Link> <ChevronRight size={14}/>
          <span>Categories</span> <ChevronRight size={14}/>
          <span className="active">{displayCategoryName}</span>
        </nav>

        {/* عنوان القسم */}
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

        {/* عرض المنتجات أو رسالة لو القسم فاضي */}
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