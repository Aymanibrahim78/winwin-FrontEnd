import './ProductDetails.css';
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  MessageCircle, Heart, MapPin, ChevronRight, Star, 
  ShieldCheck, LayoutGrid, Clock, AlertTriangle,
  X, AlertCircle, CheckCircle, Phone, ShieldAlert, Check
} from 'lucide-react';

import { useAuth } from '../../../context/AuthContext';
import { useWishlist } from '../../../context/WishlistContext';
import LoginModal from '../../components/shared/LoginModal/LoginModal'; 
import ProductCard from '../../components/ProductCard/ProductCard'; 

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
          `${apiUrl}/api/products?filters[category][$eq]=${encodeURIComponent(category)}&filters[id][$ne]=${id}&populate[seller][populate]=*&populate[images]=*&pagination[limit]=4`, 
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
    if (!currentUser) { setShowLoginModal(true); return; }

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

    if (type === 'chat') {
      const sellerData = product.attributes.seller?.data;
      const sellerAttr = sellerData?.attributes;

      if (!sellerAttr?.firebaseUID) {
        setAlertModal({ show: true, type: 'error', title: 'Unavailable', message: 'Seller chat is not available right now.' });
        return;
      }
      if (sellerAttr.firebaseUID === currentUser.uid) {
        setAlertModal({ show: true, type: 'error', title: 'Action Denied', message: 'You cannot start a chat with yourself about your own product!' });
        return;
      }
      navigate('/chat', { 
        state: { 
          targetUser: { 
            uid: sellerAttr.firebaseUID, 
            name: sellerAttr.fullName || "Seller", 
            avatar: getSafeImageUrl(sellerAttr.avatar, "https://i.top4top.io/p_3707p8j3x1.png"),
            strapiId: sellerData.id 
          } 
        } 
      });
    }
  };

  const handleSaveProduct = () => {
    if (!currentUser) { setShowLoginModal(true); return; }
    toggleSave(numericId);
  };

  // 🌟 الـ Skeleton Loader الاحترافي (بديل الـ Spinner) 🌟
  if (loading) return (
    <div className="pd-modern-wrapper">
      <div className="pd-modern-container">
        <div className="pd-breadcrumb skel-breadcrumb skeleton"></div>
        <div className="pd-hero-grid">
          
          <div className="pd-col-gallery">
            <div className="pd-main-image-box skeleton"></div>
            <div className="pd-thumbnails-row">
              <div className="pd-thumbnail skeleton"></div>
              <div className="pd-thumbnail skeleton"></div>
              <div className="pd-thumbnail skeleton"></div>
            </div>
          </div>
          
          <div className="pd-col-info">
            <div className="skel-meta skeleton"></div>
            <div className="skel-title skeleton"></div>
            <div className="skel-title skel-title-short skeleton"></div>
            <div className="skel-price skeleton"></div>
            <hr className="pd-divider" />
            <div className="pd-specs-grid">
              <div className="pd-spec-item skeleton" style={{height: '70px', border: 'none'}}></div>
              <div className="pd-spec-item skeleton" style={{height: '70px', border: 'none'}}></div>
              <div className="pd-spec-item skeleton" style={{height: '70px', border: 'none'}}></div>
              <div className="pd-spec-item skeleton" style={{height: '70px', border: 'none'}}></div>
            </div>
            <hr className="pd-divider" />
            <div className="skel-desc skeleton"></div>
            <div className="skel-desc skeleton" style={{width: '80%'}}></div>
            <div className="skel-desc skeleton" style={{width: '90%'}}></div>
          </div>
          
          <div className="pd-col-sidebar">
            <div className="pd-sidebar-card">
              <div className="skel-subtitle skeleton"></div>
              <div className="skel-seller-row">
                <div className="skel-avatar skeleton"></div>
                <div style={{flex: 1}}>
                  <div className="skel-line skeleton"></div>
                  <div className="skel-line skeleton" style={{width: '60%'}}></div>
                </div>
              </div>
              <div className="pd-sidebar-actions">
                <div className="skel-btn skeleton"></div>
                <div className="skel-btn skeleton"></div>
                <div className="skel-btn skeleton"></div>
              </div>
            </div>
            <div className="pd-sidebar-card">
              <div className="skel-subtitle skeleton"></div>
              <div className="skel-line skeleton"></div>
              <div className="skel-line skeleton"></div>
              <div className="skel-line skeleton"></div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );

  if (!product) return <div className="error-screen">Product not found.</div>;

  const attr = product.attributes;
  const sellerData = attr.seller?.data;
  const sellerAttr = sellerData?.attributes; 
  const sellerAvatarImage = sellerAttr ? getSafeImageUrl(sellerAttr.avatar, "https://i.top4top.io/p_3707p8j3x1.png") : "https://i.top4top.io/p_3707p8j3x1.png";

  return (
    <div className="pd-modern-wrapper">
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

      <div className="pd-modern-container">
        
        {/* 🌟 Breadcrumb مع رابط التصنيف 🌟 */}
        <nav className="pd-breadcrumb">
          <Link to="/">Home</Link> <ChevronRight size={14}/>
          <Link to="/market">Market</Link> <ChevronRight size={14}/>
          <Link to={`/category/${encodeURIComponent(attr.category)}`}>{attr.category}</Link> <ChevronRight size={14}/>
          <span className="active">{attr.title}</span>
        </nav>

        {/* 🌟 3-Column Premium Layout 🌟 */}
        <div className="pd-hero-grid">
          
          {/* COLUMN 1: Image Gallery */}
          <div className="pd-col-gallery">
            <div className="pd-main-image-box">
              <div className="pd-badges-overlay">
                <span className="pd-badge condition-badge">{attr.condition}</span>
                {attr.isSold && <span className="pd-badge sold-badge">Sold Out</span>}
              </div>
              <img src={mainImage} alt={attr.title} />
            </div>
            
            {attr.images?.data?.length > 1 && (
              <div className="pd-thumbnails-row">
                {attr.images.data.map((img, i) => {
                  const imgUrl = getSafeImageUrl({ data: img });
                  return (
                    <div 
                      key={i} 
                      className={`pd-thumbnail ${mainImage === imgUrl ? 'active' : ''}`} 
                      onClick={() => setMainImage(imgUrl)}
                    >
                      <img src={imgUrl} alt="thumbnail" />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* COLUMN 2: Product Details & Specs */}
          <div className="pd-col-info">
            <div className="pd-meta-top">
              <span className="pd-meta-item"><Clock size={15}/> {new Date(attr.createdAt).toLocaleDateString()}</span>
              {/* 🌟 لينك التصنيف تحت العنوان 🌟 */}
              <Link to={`/category/${encodeURIComponent(attr.category)}`} className="pd-meta-item category-link">
                <LayoutGrid size={15}/> {attr.category}
              </Link>
            </div>
            
            <h1 className="pd-product-title">{attr.title}</h1>
            
            <div className="pd-price-wrap">
              <span className="pd-price-value">{attr.price?.toLocaleString()}</span>
              <span className="pd-price-currency">EGP</span>
            </div>

            <hr className="pd-divider" />

            {/* Specifications Grid */}
            <div className="pd-specifications">
              <h3 className="pd-section-title">Specifications</h3>
              <div className="pd-specs-grid">
                {attr.specifications && Array.isArray(attr.specifications) && attr.specifications.length > 0 ? (
                  attr.specifications.map((s, i) => (
                    <div key={i} className="pd-spec-item">
                      <span className="pd-spec-label">{s.key}</span>
                      <span className="pd-spec-value">{s.value}</span>
                    </div>
                  ))
                ) : <p className="pd-no-data">No specific highlights listed.</p>}
              </div>
            </div>

            <hr className="pd-divider" />

            {/* Description */}
            <div className="pd-description-box">
              <h3 className="pd-section-title">Description</h3>
              <p className="pd-description-text">{attr.description}</p>
            </div>
          </div>

          {/* COLUMN 3: Seller Actions & Safety Tips (Sticky) */}
          <div className="pd-col-sidebar">
            <div className="pd-sticky-sidebar">
              
              {/* 👤 Premium Seller Card */}
              <div className="pd-sidebar-card seller-card-premium">
                <h3 className="sidebar-title">Sold By</h3>
                
                {sellerAttr ? (
                  <div className="seller-profile-link" onClick={() => navigate(`/seller/${sellerData.id}`)}>
                    <div className="seller-avatar-ring">
                      <img src={sellerAvatarImage} alt={sellerAttr.fullName} />
                      {sellerAttr.isVerified && <div className="seller-verified-icon"><ShieldCheck size={14} color="#fff" fill="#26bad4"/></div>}
                    </div>
                    
                    <div className="seller-info-compact">
                      <h4 className="seller-name-compact">{sellerAttr.fullName}</h4>
                      <div className="seller-rating-compact">
                        <Star size={14} fill="#FFB800" color="#FFB800"/> 
                        <span>{sellerStats.rating} <small>({sellerStats.count} Reviews)</small></span>
                      </div>
                      <div className="seller-location-compact"><MapPin size={12}/> {sellerAttr.governorate || "Egypt"}</div>
                    </div>
                    <ChevronRight size={18} color="#94a3b8" />
                  </div>
                ) : (
                  <p className="pd-no-data">Seller info unavailable.</p>
                )}

                <div className="pd-sidebar-actions">
                  <button className="pd-btn pd-btn-chat" onClick={() => handleAction('chat')}>
                    <MessageCircle size={20} /> <span>Chat with Seller</span>
                  </button>
                  <button className="pd-btn pd-btn-whatsapp" onClick={() => handleAction('whatsapp')}>
                    <Phone size={20} /> <span>WhatsApp</span>
                  </button>
                  <button className={`pd-btn pd-btn-save ${isSaved ? 'saved' : ''}`} onClick={handleSaveProduct}>
                    <Heart size={20} fill={isSaved ? "#ef4444" : "transparent"} color={isSaved ? "#ef4444" : "#334155"} /> 
                    <span>{isSaved ? "Saved" : "Save to Wishlist"}</span>
                  </button>
                </div>
              </div>

              {/* 🛡️ Safety Tips Card */}
              <div className="pd-sidebar-card safety-card">
                <div className="safety-header">
                  <ShieldAlert size={20} color="#f59e0b" />
                  <h3>Safety Tips</h3>
                </div>
                <ul className="safety-list">
                  <li><Check size={14} color="#10b981"/> Meet in a safe, public place.</li>
                  <li><Check size={14} color="#10b981"/> Inspect the item before paying.</li>
                  <li><Check size={14} color="#10b981"/> Never pay in advance.</li>
                  <li><Check size={14} color="#10b981"/> Beware of unrealistic offers.</li>
                </ul>
                <Link to="/safety" className="safety-read-more">Read full safety guidelines</Link>
              </div>

            </div>
          </div>

        </div>

        {/* 🌟 Action Dock (Mobile Only) 🌟 */}
        <div className="pd-mobile-action-dock">
          <button className="pd-btn pd-btn-chat" onClick={() => handleAction('chat')}>
            <MessageCircle size={20} /> <span className="btn-text">Chat</span>
          </button>
          <button className="pd-btn pd-btn-whatsapp" onClick={() => handleAction('whatsapp')}>
            <Phone size={20} /> <span className="btn-text">WhatsApp</span>
          </button>
          <button className={`pd-btn-save-mobile ${isSaved ? 'saved' : ''}`} onClick={handleSaveProduct}>
            <Heart size={24} fill={isSaved ? "#ef4444" : "transparent"} color={isSaved ? "#ef4444" : "#64748b"} />
          </button>
        </div>

        {/* 🔗 Related Items */}
        {similarProducts.length > 0 && (
          <div className="pd-related-section">
            <div className="pd-related-header">
              <h2>You may also like</h2>
              <Link to="/market" className="pd-view-all-link">View Market <ChevronRight size={16}/></Link>
            </div>
            <div className="pd-related-grid">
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