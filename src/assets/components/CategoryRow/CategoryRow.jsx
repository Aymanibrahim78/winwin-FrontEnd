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

// 🌟 بنستقبل الـ category كامل من الـ map 🌟
const CategoryRow = ({ category }) => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  // استخراج الداتا من القسم
  const { name, icon: Icon, color } = category; 

  useEffect(() => {
    const fetchCategoryProducts = async () => {
      try {
        const res = await axios.get(
          `${apiUrl}/api/products?filters[category][$eq]=${name}&populate=*&sort=createdAt:desc&pagination[limit]=10`,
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
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchCategoryProducts();
  }, [name, apiUrl, apiToken]);

  // لو القسم ده مفيهوش ولا منتج، مفيش داعي نعرض السطر كله عشان شكل الصفحة
  if (!loading && products.length === 0) return null; 

  return (
    <div className="category-row-section" style={{ marginBottom: '50px', padding: '0 20px' }}>
      
      {/* 🌟 الهيدر الجديد بالأيقونة واللون 🌟 */}
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.6rem', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>
          <div style={{ background: `${color}15`, padding: '8px', borderRadius: '12px', display: 'flex' }}>
            <Icon size={26} color={color} /> 
          </div>
          {name}
        </h2>
        
        <Link 
          to={`/category/${encodeURIComponent(name)}`} 
          className="see-all-btn"
          style={{ display: 'flex', alignItems: 'center', gap: '5px', color: color, fontWeight: '700', textDecoration: 'none', background: `${color}10`, padding: '8px 15px', borderRadius: '20px', transition: '0.2s' }}
        >
          See All <ChevronRight size={18} />
        </Link>
      </div>

      <Swiper
        modules={[Navigation]}
        spaceBetween={20}
        slidesPerView={1.2}
        navigation
        breakpoints={{
          576: { slidesPerView: 2.2 },
          768: { slidesPerView: 3.2 },
          1024: { slidesPerView: 4 },
          1280: { slidesPerView: 5 }, // 5 كروت في الشاشات الكبيرة
        }}
        style={{ padding: '10px 5px' }}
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
  );
};

export default CategoryRow;