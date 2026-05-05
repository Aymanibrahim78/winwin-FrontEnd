import './ProductCardInHome.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../ProductCard/ProductCard';
import ProductSkeleton from '../ProductCard/ProductSkeleton';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const ProductCardInHome = () => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        // بنجيب أحدث 8 منتجات بس عشان يملوا صفين في الديسكتوب (4x2)
        const response = await axios.get(
          `${apiUrl}/api/products?populate=*&sort=createdAt:desc&pagination[limit]=8`,
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        
        const strapiData = response.data.data;

        const formattedProducts = strapiData.map(item => {
             const attr = item.attributes;
             const imgData = attr.images?.data?.[0]?.attributes;
             let imageUrl = 'https://via.placeholder.com/300';

             if (imgData) {
                 const rawUrl = imgData.formats?.medium?.url || imgData.url;
                 imageUrl = rawUrl.startsWith('/') ? `${apiUrl}${rawUrl}` : rawUrl;
             }

             const sellerData = attr.seller?.data?.attributes;
             const location = sellerData ? `${sellerData.governorate}` : 'Egypt';

             return {
                 id: item.id,
                 title: attr.title,
                 price: attr.price,
                 image: imageUrl,
                 location: location,
                 timeAgo: new Date(attr.createdAt).toLocaleDateString(),
                 condition: attr.condition,
                 isSold: attr.isSold 
             };
        });

        setProducts(formattedProducts);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [apiUrl, apiToken]); 

  return (
    <section className="home-products-section">
      <div className="hp-grid-container">
        
        {/* 🌟 Header Section 🌟 */}
        <div className="hp-grid-header">
          <div className="hp-header-badge"><Sparkles size={16} /> Just Dropped</div>
          <h2 className="hp-grid-title">Fresh Arrivals</h2>
          <p className="hp-grid-subtitle">Discover the latest items added by our community today.</p>
        </div>
        
        {/* 🌟 The Premium Grid 🌟 */}
        <div className="hp-main-grid">
          {loading ? (
            // عرض 8 سكيلتونز أثناء التحميل ليطابق الشبكة
            Array(8).fill(0).map((_, index) => (
              <ProductSkeleton key={index} />
            ))
          ) : products.length > 0 ? (
            // عرض الكروت الحقيقية
            products.map((prod) => (
              <ProductCard key={prod.id} product={prod} />
            ))
          ) : (
            <div className="hp-empty-state">No fresh products available at the moment.</div>
          )}
        </div>

        {/* 🌟 Bottom Action Button (بديل الترقيم) 🌟 */}
        {!loading && products.length > 0 && (
          <div className="hp-bottom-action">
            <Link to="/market" className="hp-explore-btn">
              Explore All Market <ArrowRight size={20} />
            </Link>
          </div>
        )}

      </div>
    </section>
  );
};

export default ProductCardInHome;