import './ProductCard.css';
import { Heart, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../../context/WishlistContext'; 

const ProductCard = ({ product }) => {
  const { id, title, price, image, location, timeAgo, condition, isSold } = product;
  
  const { savedItems, toggleSave } = useWishlist();
  const isSaved = savedItems.includes(id);

  const handleSaveClick = (e) => {
    e.preventDefault(); 
    toggleSave(id);
  };

  return (
    <Link to={`/product/${id}`} className={`premium-product-card ${isSold ? 'is-sold-state' : ''}`}>
      
      {/* 🌟 صورة المنتج بإطار فخم 🌟 */}
      <div className="ppc-image-container">
        <img src={image} alt={title} className="ppc-image" />
        
        {/* البادج بتاع الحالة (جديد/مستعمل) */}
        <div className="ppc-condition-badge">{condition}</div>

        {/* 🌟 تأثير الـ Sold Out الزجاجي الحديث 🌟 */}
        {isSold && (
          <div className="ppc-sold-overlay">
            <span className="sold-text">SOLD OUT</span>
          </div>
        )}

        {/* زرار القلب */}
        <button 
          className="ppc-heart-btn" 
          onClick={handleSaveClick}
          style={{
            background: isSaved ? '#fef2f2' : 'rgba(255, 255, 255, 0.85)',
            borderColor: isSaved ? '#fecaca' : 'transparent',
            backdropFilter: 'blur(4px)'
          }}
        >
          <Heart 
            size={18} 
            fill={isSaved ? "#ef4444" : "transparent"} 
            color={isSaved ? "#ef4444" : "#475569"} 
            style={{ transition: '0.2s' }}
          />
        </button>
      </div>

      {/* 🌟 تفاصيل المنتج (ترتيب جديد للـ UX) 🌟 */}
      <div className="ppc-info-wrapper">
        
        {/* السعر في الصدارة لأنه الأهم */}
        <div className="ppc-price-row">
          <span className="ppc-price-num">{price?.toLocaleString()}</span>
          <span className="ppc-price-cur">EGP</span>
        </div>
        
        {/* اسم المنتج */}
        <h3 className="ppc-title">{title}</h3>
        
        {/* كبسولات المعلومات (المكان والوقت) */}
        <div className="ppc-meta-footer">
            <div className="ppc-meta-pill">
                <MapPin size={12} color="#64748b" />
                <span>{location}</span>
            </div>
            <div className="ppc-meta-pill">
                <Clock size={12} color="#64748b" />
                <span>{timeAgo}</span>
            </div>
        </div>
      </div>
      
    </Link>
  );
};

export default ProductCard;