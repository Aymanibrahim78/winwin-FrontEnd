import './ProductDetails.css';
import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { 
  MessageCircle, Heart, MapPin, ChevronRight, Star, 
  ShieldCheck, Clock, Share2, Eye, Award,
  X, AlertCircle, CheckCircle, Phone, ShieldAlert, Check,
  ArrowLeft, ArrowRight, Sparkles, TrendingUp, Package,
  ZoomIn, Calendar, Tag, ChevronDown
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
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [alertModal, setAlertModal] = useState({ show: false, type: '', title: '', message: '' });
  const [sellerStats, setSellerStats] = useState({ rating: "0.0", count: 0 });
  const [isZoomed, setIsZoomed] = useState(false);
  const [showFullDesc, setShowFullDesc] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  
  const heroRef = useRef(null);

  const getSafeImageUrl = (mediaField, fallback = "https://via.placeholder.com/800x600") => {
    if (!mediaField || !mediaField.data) return fallback;
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    if (!dataItem || !dataItem.attributes || !dataItem.attributes.url) return fallback;
    const url = dataItem.attributes.url;
    return url.startsWith('http') ? url : `${apiUrl}${url}`;
  };

  // Get all images as array
  const getAllImages = () => {
    if (!product?.attributes?.images?.data) return [];
    const data = product.attributes.images.data;
    return Array.isArray(data) ? data.map(img => getSafeImageUrl({ data: img })) : [getSafeImageUrl(product.attributes.images)];
  };

  const images = product ? getAllImages() : [];
  const currentImage = images[activeImageIndex] || "https://via.placeholder.com/800x600";

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress((scrolled / max) * 100);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
        setActiveImageIndex(0);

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

    if (type === 'share') {
      if (navigator.share) {
        try {
          await navigator.share({
            title: product.attributes.title,
            text: `Check out this ${product.attributes.title}`,
            url: window.location.href,
          });
        } catch (e) {}
      } else {
        navigator.clipboard.writeText(window.location.href);
        setAlertModal({ show: true, type: 'success', title: 'Link Copied!', message: 'Product link copied to clipboard.' });
      }
    }
  };

  const handleSaveProduct = () => {
    if (!currentUser) { setShowLoginModal(true); return; }
    toggleSave(numericId);
  };

  const nextImage = () => setActiveImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);

  // 🎨 PREMIUM SKELETON LOADER
  if (loading) return (
    <div className="prod-page">
      <div className="prod-canvas">
        <div className="prod-skel-nav skel-shimmer"></div>
        <div className="prod-hero-stage">
          <div className="prod-stage-left">
            <div className="prod-skel-image skel-shimmer"></div>
            <div className="prod-skel-thumbs">
              <div className="prod-skel-thumb skel-shimmer"></div>
              <div className="prod-skel-thumb skel-shimmer"></div>
              <div className="prod-skel-thumb skel-shimmer"></div>
              <div className="prod-skel-thumb skel-shimmer"></div>
            </div>
          </div>
          <div className="prod-stage-right">
            <div className="prod-skel-tag skel-shimmer"></div>
            <div className="prod-skel-h1 skel-shimmer"></div>
            <div className="prod-skel-h1 skel-shimmer" style={{width: '70%'}}></div>
            <div className="prod-skel-price skel-shimmer"></div>
            <div className="prod-skel-divider"></div>
            <div className="prod-skel-seller skel-shimmer"></div>
            <div className="prod-skel-btn skel-shimmer"></div>
            <div className="prod-skel-btn skel-shimmer"></div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!product) return (
    <div className="prod-error-state">
      <Package size={60} />
      <h2>Product Not Found</h2>
      <p>This product may have been removed or sold out.</p>
      <Link to="/market" className="prod-error-btn">Back to Market</Link>
    </div>
  );

  const attr = product.attributes;
  const sellerData = attr.seller?.data;
  const sellerAttr = sellerData?.attributes; 
  const sellerAvatarImage = sellerAttr 
    ? getSafeImageUrl(sellerAttr.avatar, "https://i.top4top.io/p_3707p8j3x1.png") 
    : "https://i.top4top.io/p_3707p8j3x1.png";

  const descText = attr.description || "";
  const isLongDesc = descText.length > 280;
  const displayDesc = showFullDesc || !isLongDesc ? descText : descText.slice(0, 280) + "...";

  return (
    <div className="prod-page">
      {/* Scroll progress bar */}
      <div className="prod-scroll-bar" style={{ width: `${scrollProgress}%` }}></div>

      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}

      {alertModal.show && (
        <div className="prod-modal-overlay" onClick={() => setAlertModal({...alertModal, show: false})}>
          <div className="prod-modal-card" onClick={e => e.stopPropagation()}>
            <button className="prod-modal-x" onClick={() => setAlertModal({...alertModal, show: false})}>
              <X size={18}/>
            </button>
            <div className={`prod-modal-icon ${alertModal.type}`}>
              {alertModal.type === 'success' ? <CheckCircle size={32}/> : <AlertCircle size={32}/>}
            </div>
            <h3>{alertModal.title}</h3>
            <p>{alertModal.message}</p>
            <button className="prod-modal-btn" onClick={() => setAlertModal({...alertModal, show: false})}>
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Image Zoom Lightbox */}
      {isZoomed && (
        <div className="prod-lightbox" onClick={() => setIsZoomed(false)}>
          <button className="prod-lightbox-close"><X size={28}/></button>
          <button className="prod-lightbox-nav prev" onClick={(e) => {e.stopPropagation(); prevImage();}}>
            <ArrowLeft size={24}/>
          </button>
          <img src={currentImage} alt={attr.title} onClick={e => e.stopPropagation()}/>
          <button className="prod-lightbox-nav next" onClick={(e) => {e.stopPropagation(); nextImage();}}>
            <ArrowRight size={24}/>
          </button>
          <div className="prod-lightbox-counter">{activeImageIndex + 1} / {images.length}</div>
        </div>
      )}

      <div className="prod-canvas">
        
        {/* 🧭 Sleek Navigation Bar */}
        <nav className="prod-nav">
          <button className="prod-nav-back" onClick={() => navigate(-1)}>
            <ArrowLeft size={16}/> <span>Back</span>
          </button>
          <div className="prod-nav-crumbs">
            <Link to="/">Home</Link>
            <span className="sep">/</span>
            <Link to="/market">Market</Link>
            <span className="sep">/</span>
            <Link to={`/category/${encodeURIComponent(attr.category)}`}>{attr.category}</Link>
          </div>
          <div className="prod-nav-actions">
            <button className="prod-icon-btn" onClick={() => handleAction('share')} title="Share">
              <Share2 size={18}/>
            </button>
            <button 
              className={`prod-icon-btn ${isSaved ? 'active' : ''}`} 
              onClick={handleSaveProduct} 
              title="Save"
            >
              <Heart size={18} fill={isSaved ? "#ef4444" : "transparent"} color={isSaved ? "#ef4444" : "currentColor"}/>
            </button>
          </div>
        </nav>

        {/* 🎭 EDITORIAL HERO STAGE */}
        <div className="prod-hero-stage" ref={heroRef}>
          
          {/* LEFT: Cinematic Image Gallery */}
          <div className="prod-stage-left">
            <div className="prod-image-frame">
              {/* Decorative corners */}
              <div className="prod-frame-corner tl"></div>
              <div className="prod-frame-corner tr"></div>
              <div className="prod-frame-corner bl"></div>
              <div className="prod-frame-corner br"></div>

              {/* Floating badges */}
              <div className="prod-image-badges">
                <span className="prod-cond-badge">
                  <Sparkles size={12}/> {attr.condition}
                </span>
                {attr.isSold && (
                  <span className="prod-sold-badge">SOLD</span>
                )}
              </div>

              {/* Image counter pill */}
              {images.length > 1 && (
                <div className="prod-image-counter">
                  <span>{activeImageIndex + 1}</span>
                  <span className="counter-divider">/</span>
                  <span>{images.length}</span>
                </div>
              )}

              {/* Main image */}
              <div className="prod-image-wrap" onClick={() => setIsZoomed(true)}>
                <img 
                  src={currentImage} 
                  alt={attr.title}
                  key={activeImageIndex}
                  className="prod-main-img"
                />
                <div className="prod-zoom-hint">
                  <ZoomIn size={16}/> <span>Click to zoom</span>
                </div>
              </div>

              {/* Navigation arrows */}
              {images.length > 1 && (
                <>
                  <button className="prod-img-arrow left" onClick={prevImage}>
                    <ArrowLeft size={18}/>
                  </button>
                  <button className="prod-img-arrow right" onClick={nextImage}>
                    <ArrowRight size={18}/>
                  </button>
                </>
              )}
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
              <div className="prod-thumb-strip">
                {images.map((img, i) => (
                  <button
                    key={i}
                    className={`prod-thumb ${activeImageIndex === i ? 'active' : ''}`}
                    onClick={() => setActiveImageIndex(i)}
                  >
                    <img src={img} alt={`view ${i+1}`}/>
                    <div className="prod-thumb-overlay"></div>
                  </button>
                ))}
              </div>
            )}

            {/* Image meta info bar */}
            <div className="prod-image-meta">
              <div className="meta-pill">
                <Eye size={14}/> <span>Premium View</span>
              </div>
              <div className="meta-pill">
                <Calendar size={14}/> <span>{new Date(attr.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          {/* RIGHT: Editorial Info Panel */}
          <div className="prod-stage-right">
            
            {/* Category tag with line */}
            <div className="prod-category-line">
              <span className="cat-line"></span>
              <Link to={`/category/${encodeURIComponent(attr.category)}`} className="cat-tag">
                <Tag size={12}/> {attr.category}
              </Link>
            </div>

            {/* Big editorial title */}
            <h1 className="prod-headline">{attr.title}</h1>

            {/* Subtitle / quick info */}
            <div className="prod-quick-info">
              <span className="qi-item">
                <ShieldCheck size={14}/> Verified Listing
              </span>
              <span className="qi-dot"></span>
              <span className="qi-item">
                <TrendingUp size={14}/> Trending
              </span>
            </div>

            {/* The dramatic price reveal */}
            <div className="prod-price-stage">
              <div className="prod-price-label">PRICE</div>
              <div className="prod-price-row">
                <div className="prod-price-amount">
                  <span className="price-num">{attr.price?.toLocaleString()}</span>
                  <span className="price-curr">EGP</span>
                </div>
                <div className="prod-price-pulse"></div>
              </div>
            </div>

            {/* Seller card - Premium */}
            {sellerAttr && (
              <div className="prod-seller-block" onClick={() => navigate(`/seller/${sellerData.id}`)}>
                <div className="seller-block-left">
                  <div className="seller-avatar-premium">
                    <img src={sellerAvatarImage} alt={sellerAttr.fullName}/>
                    {sellerAttr.isVerified && (
                      <div className="seller-verify-dot">
                        <ShieldCheck size={11} color="#fff"/>
                      </div>
                    )}
                  </div>
                  <div className="seller-block-info">
                    <div className="seller-block-label">SELLER</div>
                    <div className="seller-block-name">{sellerAttr.fullName}</div>
                    <div className="seller-block-meta">
                      <span className="sb-rating">
                        <Star size={12} fill="#FFB800" color="#FFB800"/>
                        {sellerStats.rating}
                      </span>
                      <span className="sb-divider"></span>
                      <span className="sb-loc">
                        <MapPin size={11}/> {sellerAttr.governorate || "Egypt"}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="seller-block-arrow">
                  <ChevronRight size={20}/>
                </div>
              </div>
            )}

            {/* Action buttons - Premium */}
            <div className="prod-cta-stack">
              <button className="prod-cta-primary" onClick={() => handleAction('chat')}>
                <span className="cta-glow"></span>
                <MessageCircle size={18}/>
                <span>Chat with Seller</span>
                <ChevronRight size={16} className="cta-arrow"/>
              </button>
              <div className="prod-cta-row">
                <button className="prod-cta-secondary whatsapp" onClick={() => handleAction('whatsapp')}>
                  <Phone size={16}/>
                  <span>WhatsApp</span>
                </button>
                <button 
                  className={`prod-cta-secondary save ${isSaved ? 'active' : ''}`} 
                  onClick={handleSaveProduct}
                >
                  <Heart size={16} fill={isSaved ? "#ef4444" : "transparent"} color={isSaved ? "#ef4444" : "currentColor"}/>
                  <span>{isSaved ? "Saved" : "Save"}</span>
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* 📋 EDITORIAL CONTENT SECTIONS */}
        <div className="prod-content-grid">
          
          {/* Description Section */}
          <section className="prod-section description-section">
            <div className="section-header">
              <div className="section-num">01</div>
              <div className="section-title-wrap">
                <h2 className="section-title">About this item</h2>
                <p className="section-sub">Detailed description from the seller</p>
              </div>
            </div>
            <div className="section-body">
              <p className="prod-desc-text">{displayDesc}</p>
              {isLongDesc && (
                <button className="prod-desc-toggle" onClick={() => setShowFullDesc(!showFullDesc)}>
                  {showFullDesc ? "Show less" : "Read more"} 
                  <ChevronDown size={14} style={{transform: showFullDesc ? 'rotate(180deg)' : 'rotate(0)'}}/>
                </button>
              )}
            </div>
          </section>

          {/* Specifications Section */}
          {attr.specifications && Array.isArray(attr.specifications) && attr.specifications.length > 0 && (
            <section className="prod-section specs-section">
              <div className="section-header">
                <div className="section-num">02</div>
                <div className="section-title-wrap">
                  <h2 className="section-title">Specifications</h2>
                  <p className="section-sub">Technical details and features</p>
                </div>
              </div>
              <div className="section-body">
                <div className="prod-specs-list">
                  {attr.specifications.map((s, i) => (
                    <div key={i} className="prod-spec-row">
                      <div className="spec-row-key">{s.key}</div>
                      <div className="spec-row-dots"></div>
                      <div className="spec-row-val">{s.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Safety Section */}
          <section className="prod-section safety-section">
            <div className="section-header">
              <div className="section-num">03</div>
              <div className="section-title-wrap">
                <h2 className="section-title">Stay Safe</h2>
                <p className="section-sub">Tips for a secure transaction</p>
              </div>
            </div>
            <div className="section-body">
              <div className="prod-safety-grid">
                <div className="safety-tip-card">
                  <div className="safety-tip-icon"><Check size={16}/></div>
                  <div>
                    <h4>Meet in Public</h4>
                    <p>Choose a safe, public place for the exchange.</p>
                  </div>
                </div>
                <div className="safety-tip-card">
                  <div className="safety-tip-icon"><Check size={16}/></div>
                  <div>
                    <h4>Inspect First</h4>
                    <p>Always check the item carefully before paying.</p>
                  </div>
                </div>
                <div className="safety-tip-card">
                  <div className="safety-tip-icon"><Check size={16}/></div>
                  <div>
                    <h4>No Advance Pay</h4>
                    <p>Never pay before seeing and verifying the item.</p>
                  </div>
                </div>
                <div className="safety-tip-card">
                  <div className="safety-tip-icon"><Check size={16}/></div>
                  <div>
                    <h4>Trust Your Gut</h4>
                    <p>If something feels off, walk away from the deal.</p>
                  </div>
                </div>
              </div>
              <Link to="/safety" className="prod-safety-link">
                Read full safety guidelines <ChevronRight size={14}/>
              </Link>
            </div>
          </section>
        </div>

        {/* 🎯 RELATED PRODUCTS - Editorial Style */}
        {similarProducts.length > 0 && (
          <section className="prod-related">
            <div className="prod-related-head">
              <div>
                <span className="related-eyebrow">EXPLORE MORE</span>
                <h2 className="related-title">You might also love</h2>
              </div>
              <Link to="/market" className="related-view-all">
                View All <ArrowRight size={16}/>
              </Link>
            </div>
            <div className="prod-related-grid">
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
          </section>
        )}
      </div>

      {/* 📱 Mobile Floating Action Bar */}
      <div className="prod-mobile-bar">
        <div className="mobile-bar-price">
          <span className="mb-label">Price</span>
          <span className="mb-amount">{attr.price?.toLocaleString()} <small>EGP</small></span>
        </div>
        <div className="mobile-bar-actions">
          <button className="mb-btn whatsapp" onClick={() => handleAction('whatsapp')}>
            <Phone size={18}/>
          </button>
          <button className="mb-btn chat" onClick={() => handleAction('chat')}>
            <MessageCircle size={16}/> <span>Chat</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;