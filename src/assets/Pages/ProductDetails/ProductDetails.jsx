import './ProductDetails.css';
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  MessageCircle, Heart, MapPin, ChevronRight, Star, 
  ShieldCheck, Loader2, LayoutGrid, Clock, Tag,
  X, AlertCircle, CheckCircle 
} from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import { useWishlist } from '../../../context/WishlistContext';

import LoginModal from '../../components/shared/LoginModal/LoginModal'; 
import ProductCard from '../../components/ProductCard/ProductCard'; 
import { db } from '../../../firebase'; 
// شيلنا بقية استدعاءات الفايربيس من هنا لأن صفحة الشات هي اللي هتعمل الشغل ده

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const { savedItems, toggleSave } = useWishlist();
  
  const numericId = Number(id);
  const isSaved = savedItems.includes(numericId);

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  
  const [alertModal, setAlertModal] = useState({ show: false, type: '', title: '', message: '' });
  const [sellerStats, setSellerStats] = useState({ rating: "0.0", count: 0 });

  const getSafeImageUrl = (mediaField, fallback = "https://via.placeholder.com/600x400") => {
    if (!mediaField || !mediaField.data) return fallback;
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    if (!dataItem || !dataItem.attributes || !dataItem.attributes.url) return fallback;
    const url = dataItem.attributes.url;
    return url.startsWith('http') ? url : `${apiUrl}${url}`;
  };

  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      try {
        const res = await axios.get(
          `${apiUrl}/api/products/${id}?populate[seller][populate]=*&populate[images]=*`, 
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        
        const currentProduct = res.data.data;
        setProduct(currentProduct);
        setMainImage(getSafeImageUrl(currentProduct.attributes.images));

        const category = currentProduct.attributes.category;
        const similarRes = await axios.get(
          `${apiUrl}/api/products?filters[category][$eq]=${category}&filters[id][$ne]=${id}&populate[seller][populate]=*&populate[images]=*&pagination[limit]=4`, 
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        setSimilarProducts(similarRes.data.data || []);

        const sellerId = currentProduct.attributes.seller?.data?.id;
        if (sellerId) {
          const reviewsRes = await axios.get(
            `${apiUrl}/api/reviews?filters[seller][id][$eq]=${sellerId}`,
            { headers: { Authorization: `Bearer ${apiToken}` } }
          );
          const realReviews = reviewsRes.data.data || [];
          const count = realReviews.length;
          const avg = count > 0 
            ? (realReviews.reduce((sum, r) => sum + (r.attributes?.rating || 0), 0) / count).toFixed(1) 
            : "0.0";
          
          setSellerStats({ rating: avg, count: count });
        }
      } catch (error) {
        console.error("❌ Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
    window.scrollTo(0, 0);
  }, [id, apiUrl, apiToken]);

  const handleAction = async (type) => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }

    if (type === 'whatsapp') {
      const seller = product.attributes.seller?.data?.attributes;
      const phone = seller?.whatsappNumber || seller?.phoneNumber;
      if (!phone) {
        setAlertModal({ show: true, type: 'error', title: 'Oops!', message: 'Contact number not available.' });
        return;
      }
      const message = encodeURIComponent(`Hello ${seller.fullName}, I'm interested in your product: ${product.attributes.title}`);
      window.open(`https://wa.me/${phone}?text=${message}`, '_blank');
      return;
    }

    // 🌟 التعديل السحري لتشغيل الشات بشكل متوافق مع صفحة الشات الجديدة 🌟
    if (type === 'chat') {
      const sellerData = product.attributes.seller?.data;
      const sellerAttr = sellerData?.attributes;

      if (!sellerAttr?.firebaseUID) {
        setAlertModal({ show: true, type: 'error', title: 'Unavailable', message: 'Seller chat is not available right now.' });
        return;
      }

      // منع المستخدم يكلم نفسه
      if (sellerAttr.firebaseUID === currentUser.uid) {
        setAlertModal({ 
          show: true, 
          type: 'error', 
          title: 'Action Denied', 
          message: 'You cannot start a chat with yourself about your own product!' 
        });
        return;
      }

      // التوجيه لصفحة الشات مع إرسال بيانات البائع المستهدف
      navigate('/chat', { 
        state: { 
          targetUser: { 
            uid: sellerAttr.firebaseUID, 
            name: sellerAttr.fullName || "Seller", 
            avatar: getSafeImageUrl(sellerAttr.avatar, "https://via.placeholder.com/150"),
            strapiId: sellerData.id 
          } 
        } 
      });
    }
  };

  const handleSaveProduct = () => {
    if (!currentUser) {
      setShowLoginModal(true);
      return;
    }
    toggleSave(numericId);
  };

  if (loading) return <div className="pd-loader"><Loader2 className="animate-spin" size={50} color="#00B4D8"/></div>;
  if (!product) return <div className="error-screen">Product not found.</div>;

  const attr = product.attributes;
  const sellerData = attr.seller?.data;
  const sellerAttr = sellerData?.attributes; 
  const sellerAvatarImage = sellerAttr ? getSafeImageUrl(sellerAttr.avatar, "https://via.placeholder.com/150") : "https://via.placeholder.com/150";

  return (
    <div className="pd-wrapper">
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}

      {alertModal.show && (
        <div className="pd-modal-overlay" onClick={() => setAlertModal({...alertModal, show: false})}>
          <div className="pd-modal-content animate-pop" onClick={e => e.stopPropagation()}>
            <button className="pd-modal-close" onClick={() => setAlertModal({...alertModal, show: false})}><X size={20}/></button>
            <div className={`pd-modal-icon ${alertModal.type}`}>
              {alertModal.type === 'success' ? <CheckCircle size={35}/> : <AlertCircle size={35}/>}
            </div>
            <h3>{alertModal.title}</h3>
            <p>{alertModal.message}</p>
            <button className="pd-modal-btn" onClick={() => setAlertModal({...alertModal, show: false})}>Got it</button>
          </div>
        </div>
      )}

      <div className="pd-container">
        <nav className="pd-nav">
          <Link to="/">Home</Link> <ChevronRight size={14}/>
          <span>{attr.category}</span> <ChevronRight size={14}/>
          <span className="active">{attr.title}</span>
        </nav>

        <div className="pd-main-grid">
          {/* Gallery */}
          <div className="pd-gallery-section">
            <div className="pd-image-viewport">
              <img src={mainImage} alt={attr.title} className="pd-main-display" />
              <div className="pd-condition-badge">{attr.condition}</div>
            </div>
            <div className="pd-thumbs-strip">
              {attr.images?.data?.map((img, i) => {
                const imgUrl = getSafeImageUrl({ data: img });
                return (
                  <div key={i} className={`pd-thumb-box ${mainImage === imgUrl ? 'active' : ''}`} onClick={() => setMainImage(imgUrl)}>
                    <img src={imgUrl} alt="" />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Details */}
          <div className="pd-content-section">
            <div className="pd-glass-card header-info">
              <h1 className="pd-name-heading">{attr.title}</h1>
              <div className="pd-pricing-row">
                <span className="pd-price-text">{attr.price?.toLocaleString()} EGP</span>
                <span className="pd-cat-chip"><LayoutGrid size={16}/> {attr.category}</span>
              </div>
              <div className="pd-stats-meta">
                <span><MapPin size={16}/> {sellerAttr?.governorate || "Egypt"}</span> 
                <span><Clock size={16}/> {new Date(attr.createdAt).toLocaleDateString()}</span>
              </div>
            </div>

            <div className="pd-button-actions">
              <button className="pd-btn-msg-main" onClick={() => handleAction('chat')}><MessageCircle size={22}/> Chat</button>
              <button className="pd-btn-wa-main" onClick={() => handleAction('whatsapp')}>WhatsApp</button>
              
              <button 
                className="pd-btn-fav-round" 
                onClick={handleSaveProduct}
                style={{
                  background: isSaved ? '#fef2f2' : 'white',
                  borderColor: isSaved ? '#fecaca' : '#e2e8f0'
                }}
              >
                <Heart 
                  size={22} 
                  fill={isSaved ? "#ef4444" : "transparent"} 
                  color={isSaved ? "#ef4444" : "#64748b"} 
                  style={{ transition: '0.2s' }}
                />
              </button>
            </div>

            {/* Seller */}
            <div className="pd-glass-card">
              <h3 className="pd-sub-heading">Seller Information</h3>
              {sellerAttr ? (
                <div className="pd-seller-layout">
                  <img src={sellerAvatarImage} alt={sellerAttr.fullName} className="pd-seller-img" />
                  <div className="pd-s-details">
                    <p className="pd-s-name-bold">
                        {sellerAttr.fullName} 
                        {sellerAttr.isVerified && <ShieldCheck size={18} color="#00B4D8"/>}
                    </p>
                    <p className="pd-s-rating-line">
                        <Star size={14} fill="#FFB800" color="#FFB800"/> 
                        {sellerStats.rating} ({sellerStats.count} Reviews)
                    </p>
                  </div>
                  <button className="pd-s-visit-btn" onClick={() => navigate(`/seller/${sellerData.id}`)}>Profile</button>
                </div>
              ) : (
                <p>Seller information unavailable.</p>
              )}
            </div>

            {/* Specs */}
            <div className="pd-glass-card">
              <h3 className="pd-sub-heading">Extra Features</h3>
              <div className="pd-specs-container">
                {attr.specifications && Array.isArray(attr.specifications) && attr.specifications.length > 0 ? (
                  attr.specifications.map((s, i) => (
                    <div key={i} className="pd-spec-tag">
                      <span className="pd-spec-key">{s.key}:</span> <span className="pd-spec-val">{s.value}</span>
                    </div>
                  ))
                ) : <p className="pd-no-data-txt">No specific features listed for this item.</p>}
              </div>
            </div>
          </div>
        </div>

        <div className="pd-glass-card pd-desc-container">
            <h3 className="pd-sub-heading">Description</h3>
            <p className="pd-desc-body" style={{whiteSpace: 'pre-wrap', lineHeight: '1.6', color: '#475569'}}>{attr.description}</p>
        </div>

        {/* Related Items */}
        {similarProducts.length > 0 && (
          <div className="pd-related-block">
            <h2 className="pd-related-h2">Similar Items</h2>
            <div className="pd-related-grid-system">
              {similarProducts.map((item) => (
                <ProductCard 
                  key={item.id}
                  product={{
                    id: item.id,
                    title: item.attributes.title,
                    price: item.attributes.price,
                    image: getSafeImageUrl(item.attributes.images),
                    location: item.attributes.seller?.data?.attributes?.governorate || "Egypt",
                    timeAgo: new Date(item.attributes.createdAt).toLocaleDateString(),
                    condition: item.attributes.condition,
                    isSold: item.attributes.isSold
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductDetails;