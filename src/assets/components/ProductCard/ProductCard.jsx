import './ProductCard.css';
import { Heart, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useWishlist } from '../../../context/WishlistContext'; 

const ProductCard = ({ product }) => {
  // 🌟 ضفنا isSold هنا عشان نستقبلها من الأب 🌟
  const { id, title, price, image, location, timeAgo, condition, isSold } = product;
  
  const { savedItems, toggleSave } = useWishlist();
  const isSaved = savedItems.includes(id);

  const handleSaveClick = (e) => {
    e.preventDefault(); 
    toggleSave(id);
  };

  return (
    // 🌟 ضفنا class ديناميكي "sold-out" لو المنتج متباع 🌟
    <Link to={`/product/${id}`} className={`product-card ${isSold ? 'sold-out' : ''}`}>
      <div className="card-image-wrapper">
        <img src={image} alt={title} className="card-image" />
        
        {/* 🌟 شريطة SOLD الأسطورية 🌟 */}
        {isSold && (
          <div className="sold-ribbon">
            <span>SOLD</span>
          </div>
        )}
        
        <span className="card-badge">{condition}</span>
        
        <button 
          className="card-like-btn" 
          onClick={handleSaveClick}
          style={{
            background: isSaved ? '#fef2f2' : 'white',
            borderColor: isSaved ? '#fecaca' : 'transparent'
          }}
        >
          <Heart 
            size={18} 
            fill={isSaved ? "#ef4444" : "transparent"} 
            color={isSaved ? "#ef4444" : "#64748b"} 
            style={{ transition: '0.2s' }}
          />
        </button>
      </div>

      <div className="card-details">
        <h3 className="card-title">{title}</h3>
        <p className="card-price">{price?.toLocaleString()} EGP</p>
        
        <div className="card-meta">
            <div style={{display:'flex', alignItems:'center', gap:'4px'}}>
                <MapPin size={14} />
                <span>{location}</span>
            </div>
            <div style={{display:'flex', alignItems:'center', gap:'4px'}}>
                <Clock size={14} />
                <span>{timeAgo}</span>
            </div>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;