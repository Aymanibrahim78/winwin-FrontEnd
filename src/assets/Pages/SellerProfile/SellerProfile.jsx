import './SellerProfile.css';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  MapPin, Star, ShieldCheck, Calendar, Package, 
  MessageSquare, Edit3, Loader2, Share2, CheckCircle, 
  AlertCircle, X, Phone, MessageCircle 
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import ProductCard from '../../components/ProductCard/ProductCard';

const SellerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('listings'); 
  const [copied, setCopied] = useState(false);
  
  const [modal, setModal] = useState({ show: false, type: '', title: '', message: '' });

  const [ratingInput, setRatingInput] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);

  const getSafeImageUrl = (mediaField) => {
    if (!mediaField || !mediaField.data) return null;
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    if (!dataItem || !dataItem.attributes || !dataItem.attributes.url) return null;
    const url = dataItem.attributes.url;
    return url.startsWith('http') ? url : `${apiUrl}${url}`;
  };

  useEffect(() => {
    const fetchSellerData = async () => {
      setLoading(true);
      try {
        const sellerRes = await axios.get(`${apiUrl}/api/sellers/${id}?populate=*`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        setSeller(sellerRes.data.data);

        const productsRes = await axios.get(
          `${apiUrl}/api/products?filters[seller][id][$eq]=${id}&populate=*`, 
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        setProducts(productsRes.data.data || []);

        const reviewsRes = await axios.get(
          `${apiUrl}/api/reviews?filters[seller][id][$eq]=${id}&sort=createdAt:desc`,
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        setReviews(reviewsRes.data.data || []);

      } catch (error) {
        console.error("❌ Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSellerData();
    window.scrollTo(0, 0);
  }, [id, apiUrl, apiToken]);

  const handleShare = async () => {
    const shareData = {
      title: `${seller?.attributes?.fullName}'s Profile`,
      url: window.location.href,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch (err) { console.log(err); }
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const submitReview = async () => {
    if (!reviewText.trim()) {
      setModal({ show: true, type: 'error', title: 'Hold On!', message: 'Please write a review text before submitting.' });
      return;
    }
    
    setSubmittingReview(true);
    
    try {
      const payload = {
        data: {
          rating: ratingInput,
          content: reviewText,
          seller: id,
          reviewerName: currentUser?.displayName || currentUser?.email?.split('@')[0] || "Anonymous",
          reviewerUid: currentUser?.uid, 
          publishedAt: new Date() 
        }
      };

      if (editingReviewId) {
        const res = await axios.put(`${apiUrl}/api/reviews/${editingReviewId}`, payload, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        setReviews(reviews.map(r => r.id === editingReviewId ? res.data.data : r));
        setModal({ show: true, type: 'success', title: 'Updated!', message: 'Your review has been updated successfully.' });
      } else {
        const res = await axios.post(`${apiUrl}/api/reviews`, payload, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        setReviews([res.data.data, ...reviews]);
        setModal({ show: true, type: 'success', title: 'Awesome!', message: 'Your review has been posted successfully.' });
      }

      setReviewText('');
      setRatingInput(5);
      setEditingReviewId(null);

    } catch (error) {
      console.error("Failed to post review:", error);
      setModal({ show: true, type: 'error', title: 'Error', message: 'Failed to post review. Please try again.' });
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleEditReview = (reviewToEdit) => {
    setReviewText(reviewToEdit.attributes.content);
    setRatingInput(reviewToEdit.attributes.rating);
    setEditingReviewId(reviewToEdit.id);
    window.scrollTo({ top: 500, behavior: 'smooth' }); 
  };

  if (loading) return <div className="sp-loader"><Loader2 className="animate-spin" size={50} color="#00B4D8"/></div>;
  if (!seller) return <div className="sp-error">Seller not found.</div>;

  const attr = seller.attributes;
  const isOwner = currentUser && currentUser.uid === attr.firebaseUID;
  const userHasReview = reviews.find(r => r.attributes.reviewerUid === currentUser?.uid);

  const avatarUrl = getSafeImageUrl(attr.avatar) || "https://via.placeholder.com/150";
  const coverUrl = getSafeImageUrl(attr.cover) || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop";

  const actualRating = reviews.length > 0 
    ? (reviews.reduce((acc, rev) => acc + (rev.attributes?.rating || 0), 0) / reviews.length).toFixed(1) 
    : (attr.averageRating || "0.0");

  return (
    <div className="sp-wrapper">
      
      {/* Custom Modal */}
      {modal.show && (
        <div className="sp-modal-overlay" onClick={() => setModal({...modal, show: false})}>
          <div className="sp-modal-content animate-pop" onClick={e => e.stopPropagation()}>
            <button className="sp-modal-close" onClick={() => setModal({...modal, show: false})}><X size={20}/></button>
            <div className={`sp-modal-icon ${modal.type}`}>
              {modal.type === 'success' ? <CheckCircle size={35}/> : <AlertCircle size={35}/>}
            </div>
            <h3>{modal.title}</h3>
            <p>{modal.message}</p>
            <button className="sp-modal-btn" onClick={() => setModal({...modal, show: false})}>Got it</button>
          </div>
        </div>
      )}

      <div className="sp-container">
        
        {/* 🌟 Header Section 🌟 */}
        <div className="sp-header-card">
          <div className="sp-cover"><img src={coverUrl} alt="Cover" className="sp-cover-img" /></div>
          
          <div className="sp-profile-info">
            <div className="sp-avatar-wrapper"><img src={avatarUrl} alt={attr.fullName} className="sp-avatar-img" /></div>
            
            <div className="sp-user-details">
              <div className="sp-name-row">
                <h1 className="sp-name">{attr.fullName}</h1>
                {attr.isVerified && (
                  <div className="sp-verify-tooltip">
                    <ShieldCheck size={26} color="#00B4D8" fill="#e0f2fe" />
                    <span className="sp-tooltip-text">Trusted & Verified Account</span>
                  </div>
                )}
              </div>
              
              <div className="sp-meta-row">
                <span><MapPin size={16}/> {attr.governorate || "Egypt"}</span>
                <span><Calendar size={16}/> Joined {new Date(attr.createdAt).getFullYear()}</span>
              </div>

              {attr.address && (
                <div className="sp-meta-row" style={{ marginTop: '8px' }}>
                  <span><MapPin size={16}/> Address: {attr.address}</span>
                </div>
              )}

              {attr.bio && (
                <p className="sp-bio-text">{attr.bio}</p>
              )}

              {/* 🌟 أزرار التواصل 🌟 */}
              {!isOwner && (
                <div className="sp-contact-row">
                  {/* 🌟 التعديل السحري: إرسال بيانات البائع لصفحة الشات 🌟 */}
                  <button 
                    className="sp-btn-chat" 
                    onClick={() => navigate('/chat', { 
                      state: { 
                        targetUser: { 
                          uid: attr.firebaseUID, 
                          name: attr.fullName, 
                          avatar: avatarUrl,
                          strapiId: id 
                        } 
                      } 
                    })}
                  >
                    <MessageCircle size={18} /> Chat
                  </button>
                  
                  {attr.whatsappNumber && (
                    <a 
                      href={`https://wa.me/${attr.whatsappNumber.replace(/[^0-9]/g, '')}`} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="sp-btn-whatsapp"
                    >
                      <MessageSquare size={18} /> WhatsApp
                    </a>
                  )}
                  
                  {attr.phoneNumber && (
                    <a href={`tel:${attr.phoneNumber}`} className="sp-btn-call">
                      <Phone size={18} /> Call
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="sp-action-buttons">
              {isOwner ? (
                <button className="sp-btn-edit" onClick={() => navigate('/ProfileDetails')}>
                  <Edit3 size={18}/> Edit Profile
                </button>
              ) : (
                <button className={`sp-btn-share ${copied ? 'copied' : ''}`} onClick={handleShare}>
                  {copied ? <><CheckCircle size={18}/> Copied</> : <><Share2 size={18}/> Share Profile</>}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Real Stats Grid */}
        <div className="sp-stats-grid">
          <div className="sp-stat-box">
            <div className="sp-stat-icon" style={{background: '#e0f2fe', color: '#00B4D8'}}><Package size={24}/></div>
            <div><h3 className="sp-stat-val">{products.length}</h3><p className="sp-stat-lab">Active Ads</p></div>
          </div>
          <div className="sp-stat-box">
            <div className="sp-stat-icon" style={{background: '#fef3c7', color: '#f59e0b'}}><Star size={24}/></div>
            <div><h3 className="sp-stat-val">{actualRating}</h3><p className="sp-stat-lab">Real Rating</p></div>
          </div>
          <div className="sp-stat-box">
            <div className="sp-stat-icon" style={{background: '#f3e8ff', color: '#d97706'}}><MessageSquare size={24}/></div>
            <div><h3 className="sp-stat-val">{reviews.length}</h3><p className="sp-stat-lab">Reviews</p></div>
          </div>
        </div>

        {/* Tabs System */}
        <div className="sp-tabs-wrapper">
          <div className="sp-tabs">
            <button className={`sp-tab ${activeTab === 'listings' ? 'active' : ''}`} onClick={() => setActiveTab('listings')}>
              Listings ({products.length})
            </button>
            <button className={`sp-tab ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
              Reviews ({reviews.length})
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="sp-tab-content">
          
          {/* LISTINGS */}
          {activeTab === 'listings' && (
            <div className="sp-products-grid">
              {products.length > 0 ? (
                products.map(prod => (
                  <ProductCard 
                    key={prod.id}
                    product={{
                      id: prod.id,
                      title: prod.attributes.title,
                      price: prod.attributes.price,
                      image: getSafeImageUrl(prod.attributes.images), 
                      location: attr.governorate,
                      timeAgo: new Date(prod.attributes.createdAt).toLocaleDateString(),
                      condition: prod.attributes.condition,
                      isSold: prod.attributes.isSold
                    }}
                  />
                ))
              ) : (
                <div className="sp-empty-state">
                  <Package size={40} color="#cbd5e1"/>
                  <p>No active listings available.</p>
                </div>
              )}
            </div>
          )}

          {/* REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="sp-reviews-section">
              
              {/* Form */}
              {!isOwner && currentUser && (!userHasReview || editingReviewId) && (
                <div className="sp-add-review-card">
                  <div className="sp-rev-form-header">
                    <h3>{editingReviewId ? "Edit Your Review" : "Rate your experience"}</h3>
                    {editingReviewId && (
                      <button className="sp-cancel-edit" onClick={() => { setEditingReviewId(null); setReviewText(''); setRatingInput(5); }}>Cancel</button>
                    )}
                  </div>
                  <div className="sp-stars-input">
                    {[1, 2, 3, 4, 5].map(num => (
                      <Star 
                        key={num} size={30} 
                        fill={num <= ratingInput ? "#FFB800" : "transparent"} 
                        color={num <= ratingInput ? "#FFB800" : "#cbd5e1"}
                        style={{cursor: 'pointer', transition: '0.2s'}}
                        onClick={() => setRatingInput(num)}
                      />
                    ))}
                  </div>
                  <textarea 
                    placeholder="Write an honest review..." 
                    rows="3" 
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                  ></textarea>
                  <button className="sp-submit-review" onClick={submitReview} disabled={submittingReview}>
                    {submittingReview ? <Loader2 className="animate-spin" size={18}/> : (editingReviewId ? "Update Review" : "Post Review")}
                  </button>
                </div>
              )}

              {/* Message if already reviewed */}
              {!isOwner && currentUser && userHasReview && !editingReviewId && (
                <div className="sp-already-reviewed">
                  <CheckCircle size={24} color="#10b981"/>
                  <span>You have already reviewed this seller.</span>
                  <button onClick={() => handleEditReview(userHasReview)}>Edit Review</button>
                </div>
              )}

              {/* Reviews List */}
              <div className="sp-reviews-list">
                {reviews.length > 0 ? (
                  reviews.map(rev => (
                    <div key={rev.id} className={`sp-review-card ${rev.attributes.reviewerUid === currentUser?.uid ? 'my-review' : ''}`}>
                      <div className="sp-rev-header">
                        <div className="sp-rev-user">
                          <div className="sp-rev-avatar">{rev.attributes.reviewerName?.charAt(0).toUpperCase()}</div>
                          <div>
                            <h4>
                                {rev.attributes.reviewerName} 
                                {rev.attributes.reviewerUid === currentUser?.uid && <span className="you-badge">You</span>}
                            </h4>
                            <span className="sp-rev-date">{new Date(rev.attributes.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="sp-rev-actions-wrapper">
                            <div className="sp-rev-stars">
                                <Star size={16} fill="#FFB800" color="#FFB800"/> 
                                <span>{rev.attributes.rating}.0</span>
                            </div>
                            {rev.attributes.reviewerUid === currentUser?.uid && !editingReviewId && (
                                <button className="sp-quick-edit" onClick={() => handleEditReview(rev)}><Edit3 size={14}/></button>
                            )}
                        </div>
                      </div>
                      <p className="sp-rev-text">{rev.attributes.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="sp-empty-state">
                    <MessageSquare size={40} color="#cbd5e1"/>
                    <p>No reviews yet. Be the first to rate!</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default SellerProfile;