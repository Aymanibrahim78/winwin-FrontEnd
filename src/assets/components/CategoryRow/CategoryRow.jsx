import './CategoryRow.css';
import { useState, useEffect } from 'react';
import axios from 'axios';
import ProductCard from '../ProductCard/ProductCard';
import ProductSkeleton from '../ProductCard/ProductSkeleton';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';

const CategoryRow = ({ category }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const { name, icon: Icon, color } = category; 

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        // 🌟 الحل السحري هنا: encodeURIComponent(name) 🌟
        const res = await axios.get(
          `${apiUrl}/api/products?filters[category][$eq]=${encodeURIComponent(name)}&populate=*&sort=createdAt:desc&pagination[limit]=10`,
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        
        const formatted = res.data.data.map(item => {
          const attr = item.attributes;
          const imgData = attr.images?.data?.[0]?.attributes;
          let imageUrl = 'https://via.placeholder.com/300';
          
          if (imgData) {
              const rawUrl = imgData.formats?.medium?.url || imgData.url;
              imageUrl = rawUrl.startsWith('/') ? `${apiUrl}${rawUrl}` : rawUrl;
          }

          return {
            id: item.id,
            title: attr.title,
            price: attr.price,
            image: imageUrl,
            location: attr.seller?.data?.attributes?.governorate || "Egypt",
            timeAgo: new Date(attr.createdAt).toLocaleDateString(),
            condition: attr.condition,
            isSold: attr.isSold
          };
        });
        setProducts(formatted);
      } catch (err) {
        console.error(`Error fetching products for ${name}:`, err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryProducts();
  }, [name, apiUrl, apiToken]);

  // لو القسم فاضي، ميظهرش خالص عشان الصفحة تفضل نضيفة
  if (!loading && products.length === 0) return null; 

  return (
    <div className="cr-section">
      <div className="cr-container">
        
        {/* 🌟 الهيدر الشيك بألوان القسم 🌟 */}
        <div className="cr-header">
          <div className="cr-title-wrapper">
            <div className="cr-icon-box" style={{ backgroundColor: `${color}15` }}>
              <Icon size={26} color={color} /> 
            </div>
            <h2 className="cr-title">{name}</h2>
          </div>
          
          <Link 
            to={`/category/${encodeURIComponent(name)}`} 
            className="cr-see-all-btn"
            style={{ color: color, backgroundColor: `${color}10` }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = color; e.currentTarget.style.color = '#fff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = `${color}10`; e.currentTarget.style.color = color; }}
          >
            See All <ChevronRight size={18} />
          </Link>
        </div>

        {/* 🌟 السلايدر الاحترافي 🌟 */}
        <div className="cr-slider-wrapper">
          <Swiper
            modules={[Navigation]}
            spaceBetween={20}
            slidesPerView={1.2}
            navigation
            breakpoints={{
              576: { slidesPerView: 2.2 },
              768: { slidesPerView: 3.2 },
              1024: { slidesPerView: 4 },
              1280: { slidesPerView: 5 }, // 5 كروت في الشاشات العريضة
            }}
            className="cr-swiper"
          >
            {loading ? (
              Array(5).fill(0).map((_, i) => (
                <SwiperSlide key={i}><ProductSkeleton /></SwiperSlide>
              ))
            ) : (
              products.map(prod => (
                <SwiperSlide key={prod.id}>
                  <ProductCard product={prod} />
                </SwiperSlide>
              ))
            )}
          </Swiper>
        </div>

      </div>
    </div>
  );
};

export default CategoryRow;