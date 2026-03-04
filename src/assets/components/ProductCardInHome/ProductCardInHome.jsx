import './ProductCardInHome.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../ProductCard/ProductCard';
import ProductSkeleton from '../ProductCard/ProductSkeleton';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const ProductCardInHome = () => {
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  
  // States الترقيم
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 8; 

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true); // ده هيشغل السكيلتون في مكان المنتجات بس
      try {
        const response = await axios.get(
          `${apiUrl}/api/products?populate=*&sort=createdAt:desc&pagination[page]=${currentPage}&pagination[pageSize]=${pageSize}`,
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        
        const strapiData = response.data.data;
        const meta = response.data.meta.pagination; 
        setTotalPages(meta.pageCount); 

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
        
        // ❌ شيلنا سطر window.scrollTo عشان الصفحة تفضل ثابتة مكانها ❌

      } catch (error) {
        console.error("Error fetching products:", error);
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentPage, apiUrl, apiToken]); 

  return (
    <section className="home-products-section">
      <div className="section-header">
        <h2 className="section-title">Recently Added <span className="highlight">Items</span></h2>
        <a href="/market" className="view-all-link">View All</a>
      </div>
      
      {/* الـ div ده مساحته ثابتة عشان لما الداتا تحمل السكيلتون يظهر مكانه 
         فالمستخدم ما يحسش إن الصفحة "قصرت" وبعدين "طولت" (Layout Shift)
      */}
      <div className="products-grid" style={{ minHeight: '600px' }}>
        {loading ? (
            Array(pageSize).fill(0).map((_, index) => <ProductSkeleton key={index} />)
        ) : products.length > 0 ? (
            products.map((prod) => <ProductCard key={prod.id} product={prod} />)
        ) : (
            <div className="no-products">No products found.</div>
        )}
      </div>

      {!loading && totalPages > 1 && (
        <div className="pagination-container">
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
    </section>
  );
};

export default ProductCardInHome;