import './FlashDeals.css';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Timer, ShoppingBag, Zap } from 'lucide-react';

const FlashDeals = () => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState({ hours: 12, minutes: 45, seconds: 30 });

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  // 1. Timer Logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        let { hours, minutes, seconds } = prev;
        if (seconds > 0) { seconds -= 1; } 
        else {
          seconds = 59;
          if (minutes > 0) { minutes -= 1; } 
          else { minutes = 59; hours = hours > 0 ? hours - 1 : 23; }
        }
        return { hours, minutes, seconds };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 2. Fetch & Randomize Products and Discounts
  useEffect(() => {
    const fetchDeals = async () => {
      try {
        const res = await axios.get(`${apiUrl}/api/products?populate=*&pagination[limit]=20`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        
        const allProducts = res.data.data;
        const shuffled = allProducts.sort(() => 0.5 - Math.random());
        const selectedDeals = shuffled.slice(0, 6); // نجيب 6 كروت

        const dealsWithDiscounts = selectedDeals.map(prod => {
          const randomDiscount = Math.floor(Math.random() * (50 - 15 + 1)) + 15; 
          const originalPrice = prod.attributes.price;
          const oldPrice = Math.floor(originalPrice / (1 - randomDiscount / 100)); 
          
          return { ...prod, randomDiscount, oldPrice };
        });

        setDeals(dealsWithDiscounts);
      } catch (error) { 
        console.error("Error fetching Flash Deals:", error); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchDeals();
  }, [apiUrl, apiToken]);

  const getSafeImageUrl = (mediaField) => {
    if (!mediaField || !mediaField.data) return "https://via.placeholder.com/300";
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    const url = dataItem?.attributes?.url;
    return url ? (url.startsWith('http') ? url : `${apiUrl}${url}`) : "https://via.placeholder.com/300";
  };

  // لو مفيش عروض والتحميل خلص، متظهرش السكشن
  if (!loading && deals.length === 0) return null;

  return (
    <section className="premium-fd-section">
      <div className="premium-fd-container">
        
        <div className="premium-fd-header">
          <div className="pfd-title-wrapper">
            <div className="pfd-icon-box"><Zap size={24} color="#fff" /></div>
            <div>
              <h2>Limited Time Offers</h2>
              <p>Exclusive deals selected just for you.</p>
            </div>
          </div>
          
          <div className="pfd-timer-wrapper">
            <Timer size={18} color="#26bad4" />
            <span>Ends in:</span>
            <div className="pfd-time-display">
              <span className="pfd-digit">{String(timeLeft.hours).padStart(2, '0')}</span><span className="pfd-colon">:</span>
              <span className="pfd-digit">{String(timeLeft.minutes).padStart(2, '0')}</span><span className="pfd-colon">:</span>
              <span className="pfd-digit active">{String(timeLeft.seconds).padStart(2, '0')}</span>
            </div>
          </div>
        </div>

        <div className="premium-fd-grid">
          {/* 🌟 الهيكل العظمي (Skeleton Loaders) أثناء التحميل 🌟 */}
          {loading ? (
            Array(6).fill(0).map((_, idx) => (
              <div key={idx} className="pfd-card skel-pfd-card">
                <div className="skel-img-box skeleton"></div>
                <div className="skel-info-box">
                  <div className="skel-line skel-title-long skeleton"></div>
                  <div className="skel-line skel-title-short skeleton"></div>
                  
                  <div className="skel-price-area">
                    <div className="skel-line skel-price-big skeleton"></div>
                    <div className="skel-line skel-price-small skeleton"></div>
                  </div>
                  
                  <div className="skel-btn-box skeleton"></div>
                </div>
              </div>
            ))
          ) : (
            /* 🌟 الداتا الحقيقية بعد التحميل 🌟 */
            deals.map(prod => (
              <Link to={`/product/${prod.id}`} key={prod.id} className="pfd-card">
                <div className="pfd-image-area">
                  <div className="pfd-discount-tag">-{prod.randomDiscount}%</div>
                  <img src={getSafeImageUrl(prod.attributes.images)} alt={prod.attributes.title} />
                </div>
                
                <div className="pfd-card-info">
                  <h3 className="pfd-title">{prod.attributes.title}</h3>
                  
                  <div className="pfd-price-area">
                    <span className="pfd-current-price">{prod.attributes.price} EGP</span>
                    <span className="pfd-old-price">{prod.oldPrice} EGP</span>
                  </div>
                  
                  <button className="pfd-action-btn">
                    <ShoppingBag size={16} /> View Deal
                  </button>
                </div>
              </Link>
            ))
          )}
        </div>

      </div>
    </section>
  );
};

export default FlashDeals;