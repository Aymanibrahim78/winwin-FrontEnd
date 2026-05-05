import './SellerProfile.css';
import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { db } from '../../../firebase';
import { collection, query, where, orderBy, onSnapshot, getDocs } from 'firebase/firestore';
import { 
  MapPin, Star, ShieldCheck, Calendar, Package, 
  MessageSquare, Edit3, Loader2, Share2, CheckCircle, 
  AlertCircle, X, Phone, MessageCircle, Flame, Handshake, Wrench, Eye, Award, Reply, Trash2
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import ProductCard from '../../components/ProductCard/ProductCard';

const BADGE_LEVELS = [
  { id: 1, name: "New Member", points: 0, icon: "🌱", color: "#64748b" },
  { id: 2, name: "Initiator", points: 50, icon: "🚀", color: "#3b82f6" },
  { id: 3, name: "Rising Star", points: 200, icon: "🔥", color: "#f59e0b" },
  { id: 4, name: "Trusted Expert", points: 600, icon: "🛠️", color: "#10b981" },
  { id: 5, name: "Platform Legend", points: 1500, icon: "👑", color: "#8b5cf6" }
];

const SellerProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [seller, setSeller] = useState(null);
  const [loggedInUserStrapi, setLoggedInUserStrapi] = useState(null); // 🌟 لحفظ بيانات اليوزر الحالي عشان اسمه
  const [products, setProducts] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [sellerPosts, setSellerPosts] = useState([]);
  
  const [sellerPoints, setSellerPoints] = useState(0);
  const [globalRank, setGlobalRank] = useState(null);

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('listings'); 
  const [copied, setCopied] = useState(false);
  
  const [modal, setModal] = useState({ show: false, type: '', title: '', message: '' });

  const [ratingInput, setRatingInput] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);

  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [submittingReply, setSubmittingReply] = useState(false);

  const getSafeImageUrl = (mediaField, name) => {
    if (!mediaField || !mediaField.data) {
      const cleanName = name || "User";
      const initials = cleanName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
      return `https://ui-avatars.com/api/?name=${initials}&background=00B4D8&color=fff&bold=true`;
    }
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    const url = dataItem?.attributes?.url;
    return url ? (url.startsWith('http') ? url : `${apiUrl}${url}`) : `https://ui-avatars.com/api/?name=${name}&background=00B4D8&color=fff`;
  };

  useEffect(() => {
    const fetchSellerData = async () => {
      setLoading(true);
      try {
        // 1. جلب بيانات البائع صاحب البروفايل
        const sellerRes = await axios.get(`${apiUrl}/api/sellers/${id}?populate=*`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        const sellerData = sellerRes.data.data;
        setSeller(sellerData);

        // 2. جلب بيانات اليوزر اللي مسجل دخول (عشان نحل مشكلة Anonymous)
        if (currentUser) {
          const myDataRes = await axios.get(`${apiUrl}/api/sellers?filters[firebaseUID][$eq]=${currentUser.uid}`, {
            headers: { Authorization: `Bearer ${apiToken}` }
          });
          if (myDataRes.data.data.length > 0) setLoggedInUserStrapi(myDataRes.data.data[0]);
        }

        // 3. جلب منتجات البائع وتقييماته
        const [productsRes, currentReviewsRes] = await Promise.all([
          axios.get(`${apiUrl}/api/products?filters[seller][id][$eq]=${id}&populate=*`, { headers: { Authorization: `Bearer ${apiToken}` } }),
          axios.get(`${apiUrl}/api/reviews?filters[seller][id][$eq]=${id}&sort=createdAt:desc`, { headers: { Authorization: `Bearer ${apiToken}` } })
        ]);
        setProducts(productsRes.data.data || []);
        setReviews(currentReviewsRes.data.data || []);

        // 4. جلب بوستات المجتمع للبائع
        if (sellerData.attributes.firebaseUID) {
          const postsQ = query(
            collection(db, "community_posts"), 
            where("authorUid", "==", sellerData.attributes.firebaseUID),
            orderBy("createdAt", "desc")
          );
          const unsubscribe = onSnapshot(postsQ, (snapshot) => {
            setSellerPosts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
          });

          // 🌟 5. تطبيق نفس خوارزمية الـ Top 10 بالمللي 🌟
          const allSellersRes = await axios.get(`${apiUrl}/api/sellers?populate=*&pagination[limit]=100`, { headers: { Authorization: `Bearer ${apiToken}` } });
          const allReviewsRes = await axios.get(`${apiUrl}/api/reviews?populate=seller&pagination[limit]=500`, { headers: { Authorization: `Bearer ${apiToken}` } });
          const gamificationSnap = await getDocs(collection(db, "user_gamification"));
          
          const pointsMap = {};
          gamificationSnap.forEach(doc => { pointsMap[doc.id] = doc.data().points || 0; });
          
          // نقاط البائع الحالي للبروفايل
          setSellerPoints(pointsMap[sellerData.attributes.firebaseUID] || 0);

          const sellersWithScores = allSellersRes.data.data.map(s => {
            const uid = s.attributes.firebaseUID;
            const sellerReviews = allReviewsRes.data.data.filter(r => r.attributes.seller?.data?.id === s.id);
            const reviewCount = sellerReviews.length;
            const realRating = reviewCount > 0 ? (sellerReviews.reduce((sum, r) => sum + r.attributes.rating, 0) / reviewCount) : 0;
            const communityPts = pointsMap[uid] || 0;
            const isVerified = s.attributes.isVerified;

            const ratingScore = realRating * 100;
            const volumeBonus = Math.min(reviewCount * 5, 100); 
            const verificationBonus = isVerified ? 100 : 0;
            const totalScore = ratingScore + volumeBonus + communityPts + verificationBonus;

            return { id: s.id, totalScore };
          });

          const activeSellers = sellersWithScores.filter(s => s.totalScore > 0);
          const sorted = activeSellers.sort((a, b) => b.totalScore - a.totalScore);
          
          const myRankIndex = sorted.findIndex(s => String(s.id) === String(id));
          if (myRankIndex >= 0 && myRankIndex < 10) {
            setGlobalRank(myRankIndex + 1); // المركز 1 لـ 10
          } else {
            setGlobalRank(null);
          }

          return () => unsubscribe();
        }
      } catch (error) {
        console.error("❌ Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchSellerData();
    window.scrollTo(0, 0);
  }, [id, apiUrl, apiToken, currentUser]);

  const handleShare = async () => {
    const shareData = { title: `${seller?.attributes?.fullName}'s Profile`, url: window.location.href };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch (err) { console.log(err); }
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // 🌟 نظام إضافة/تعديل الريفيو (مع إصلاح الاسم) 🌟
  const submitReview = async () => {
    if (!reviewText.trim()) {
      setModal({ show: true, type: 'error', title: 'Hold On!', message: 'Please write a review text before submitting.' });
      return;
    }
    setSubmittingReview(true);
    try {
      const realName = loggedInUserStrapi?.attributes?.fullName || currentUser?.displayName || currentUser?.email?.split('@')[0] || "User";
      
      const payload = {
        data: {
          rating: ratingInput,
          content: reviewText,
          seller: id,
          reviewerName: realName, // 🌟 الاسم الحقيقي هنا 🌟
          reviewerUid: currentUser?.uid, 
          publishedAt: new Date() 
        }
      };

      if (editingReviewId) {
        const res = await axios.put(`${apiUrl}/api/reviews/${editingReviewId}`, payload, { headers: { Authorization: `Bearer ${apiToken}` } });
        setReviews(reviews.map(r => r.id === editingReviewId ? res.data.data : r));
        setModal({ show: true, type: 'success', title: 'Updated!', message: 'Your review has been updated.' });
      } else {
        const res = await axios.post(`${apiUrl}/api/reviews`, payload, { headers: { Authorization: `Bearer ${apiToken}` } });
        setReviews([res.data.data, ...reviews]);
        setModal({ show: true, type: 'success', title: 'Awesome!', message: 'Your review has been posted.' });
      }
      setReviewText(''); setRatingInput(5); setEditingReviewId(null);
    } catch (error) {
      console.error(error);
      setModal({ show: true, type: 'error', title: 'Error', message: 'Failed to post review. Please try again.' });
    } finally { setSubmittingReview(false); }
  };

  const handleEditReview = (reviewToEdit) => {
    setReviewText(reviewToEdit.attributes.content);
    setRatingInput(reviewToEdit.attributes.rating);
    setEditingReviewId(reviewToEdit.id);
    window.scrollTo({ top: 500, behavior: 'smooth' }); 
  };

  // 🌟 حذف الريفيو 🌟
  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm("Are you sure you want to delete your review?")) return;
    try {
      await axios.delete(`${apiUrl}/api/reviews/${reviewId}`, { headers: { Authorization: `Bearer ${apiToken}` } });
      setReviews(reviews.filter(r => r.id !== reviewId));
      if (editingReviewId === reviewId) {
        setEditingReviewId(null); setReviewText(''); setRatingInput(5);
      }
      setModal({ show: true, type: 'success', title: 'Deleted!', message: 'Review removed successfully.' });
    } catch (error) {
      console.error(error);
    }
  };

  const submitReply = async (reviewId) => {
    if (!replyText.trim()) return;
    setSubmittingReply(true);
    try {
      const payload = { data: { sellerReply: replyText } };
      const res = await axios.put(`${apiUrl}/api/reviews/${reviewId}`, payload, { headers: { Authorization: `Bearer ${apiToken}` } });
      setReviews(reviews.map(r => r.id === reviewId ? res.data.data : r));
      setReplyingTo(null); setReplyText('');
    } catch (error) {
      console.error(error);
      setModal({ show: true, type: 'error', title: 'Error', message: 'Failed to post reply.' });
    } finally { setSubmittingReply(false); }
  };

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'Just now';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now - date) / 1000);
    if (diffInSeconds < 60) return 'Just now';
    const diffInMinutes = Math.floor(diffInSeconds / 60);
    if (diffInMinutes < 60) return `${diffInMinutes} mins ago`;
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours} hrs ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // 🌟 SKELETON LOADER الفخم 🌟
  if (loading) return (
    <div className="sp-wrapper">
      <div className="sp-container">
        <div className="sp-header-card skel-card-box">
          <div className="sp-cover skeleton"></div>
          <div className="sp-profile-info">
            <div className="skel-avatar-big skeleton"></div>
            <div className="sp-user-details" style={{width: '100%'}}>
              <div className="skeleton" style={{width: '200px', height: '35px', borderRadius: '10px', marginBottom: '15px'}}></div>
              <div className="skeleton" style={{width: '150px', height: '20px', borderRadius: '8px', marginBottom: '20px'}}></div>
              <div className="skeleton" style={{width: '80%', height: '16px', borderRadius: '8px', marginBottom: '8px'}}></div>
              <div className="skeleton" style={{width: '60%', height: '16px', borderRadius: '8px'}}></div>
            </div>
          </div>
        </div>
        <div className="sp-stats-grid">
          <div className="sp-stat-box skeleton" style={{height: '110px', border: 'none'}}></div>
          <div className="sp-stat-box skeleton" style={{height: '110px', border: 'none'}}></div>
          <div className="sp-stat-box skeleton" style={{height: '110px', border: 'none'}}></div>
        </div>
      </div>
    </div>
  );

  if (!seller) return <div className="sp-error">Seller not found.</div>;

  const attr = seller.attributes;
  const isOwner = currentUser && currentUser.uid === attr.firebaseUID;
  const userHasReview = reviews.find(r => r.attributes.reviewerUid === currentUser?.uid);

  const avatarUrl = getSafeImageUrl(attr.avatar, attr.fullName);
  const coverUrl = attr.cover?.data ? getSafeImageUrl(attr.cover) : "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=2000&auto=format&fit=crop";

  const actualRating = reviews.length > 0 
    ? (reviews.reduce((acc, rev) => acc + (rev.attributes?.rating || 0), 0) / reviews.length).toFixed(1) 
    : "0.0";

  let currentBadge = BADGE_LEVELS[0];
  for (let i = BADGE_LEVELS.length - 1; i >= 0; i--) {
    if (sellerPoints >= BADGE_LEVELS[i].points) { currentBadge = BADGE_LEVELS[i]; break; }
  }

  let ringColor = currentBadge.color;
  let rankGradient = "";
  if (globalRank === 1) rankGradient = "linear-gradient(135deg, #fbbf24, #d97706)";
  else if (globalRank === 2) rankGradient = "linear-gradient(135deg, #94a3b8, #475569)";
  else if (globalRank === 3) rankGradient = "linear-gradient(135deg, #d97706, #92400e)";
  else if (globalRank) rankGradient = "linear-gradient(135deg, #26bad4, #0f172a)";

  return (
    <div className="sp-wrapper">
      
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
            
            <div className="sp-avatar-wrapper" style={{ background: rankGradient || ringColor }}>
              <img src={avatarUrl} alt={attr.fullName} className="sp-avatar-img" />
              {globalRank && <div className="sp-top-badge">#{globalRank}</div>}
            </div>
            
            <div className="sp-user-details">
              <div className="sp-name-row">
                <h1 className="sp-name">{attr.fullName}</h1>
                {attr.isVerified && (
                  <div className="sp-verify-tooltip">
                    <ShieldCheck size={26} color="#00B4D8" fill="#e0f2fe" />
                    <span className="sp-tooltip-text">Trusted & Verified</span>
                  </div>
                )}
                <div className="sp-verify-tooltip">
                  <span className="sp-level-icon" style={{background: `${currentBadge.color}20`, color: currentBadge.color}}>
                    {currentBadge.icon}
                  </span>
                  <span className="sp-tooltip-text">{currentBadge.name}</span>
                </div>
              </div>
              
              <div className="sp-meta-row">
                <span><MapPin size={16}/> {attr.governorate || "Egypt"}</span>
                <span><Calendar size={16}/> Joined {new Date(attr.createdAt).getFullYear()}</span>
              </div>

              {attr.bio && <p className="sp-bio-text">{attr.bio}</p>}

              {!isOwner && (
                <div className="sp-contact-row">
                  <button className="sp-btn-chat" onClick={() => navigate('/chat', { state: { targetUser: { uid: attr.firebaseUID, name: attr.fullName, avatar: avatarUrl, strapiId: id } } })}>
                    <MessageCircle size={18} /> Chat
                  </button>
                  {attr.whatsappNumber && (
                    <a href={`https://wa.me/${attr.whatsappNumber.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer" className="sp-btn-whatsapp">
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
            <div className="sp-stat-icon" style={{background: '#f3e8ff', color: '#8b5cf6'}}><Award size={24}/></div>
            <div><h3 className="sp-stat-val">{sellerPoints}</h3><p className="sp-stat-lab">Community Pts</p></div>
          </div>
        </div>

        <div className="sp-tabs-wrapper">
          <div className="sp-tabs">
            <button className={`sp-tab ${activeTab === 'listings' ? 'active' : ''}`} onClick={() => setActiveTab('listings')}>
              Listings ({products.length})
            </button>
            <button className={`sp-tab ${activeTab === 'posts' ? 'active' : ''}`} onClick={() => setActiveTab('posts')}>
              Community Posts ({sellerPosts.length})
            </button>
            <button className={`sp-tab ${activeTab === 'reviews' ? 'active' : ''}`} onClick={() => setActiveTab('reviews')}>
              Reviews ({reviews.length})
            </button>
          </div>
        </div>

        <div className="sp-tab-content">
          
          {/* LISTINGS */}
          {activeTab === 'listings' && (
            <div className="sp-products-grid">
              {products.length > 0 ? (
                products.map(prod => (
                  <ProductCard 
                    key={prod.id}
                    product={{
                      id: prod.id, title: prod.attributes.title, price: prod.attributes.price,
                      image: getSafeImageUrl(prod.attributes.images, prod.attributes.title), 
                      location: attr.governorate, timeAgo: new Date(prod.attributes.createdAt).toLocaleDateString(),
                      condition: prod.attributes.condition, isSold: prod.attributes.isSold
                    }}
                  />
                ))
              ) : (
                <div className="sp-empty-state"><Package size={40} color="#cbd5e1"/><p>No active listings available.</p></div>
              )}
            </div>
          )}

          {/* COMMUNITY POSTS */}
          {activeTab === 'posts' && (
            <div className="sp-posts-list">
              {sellerPosts.length > 0 ? (
                sellerPosts.map(post => (
                  <div key={post.id} className="sp-post-card">
                    <div className="spp-header">
                      <span className="spp-tag">#{post.tag?.replace('_', ' ')}</span>
                      <span className="spp-time">{formatTimeAgo(post.createdAt)}</span>
                    </div>
                    <p className="spp-content">{post.content}</p>
                    <div className="spp-footer">
                      <div className="spp-reacts">
                        <span className="spp-react hot"><Flame size={14}/> {post.reactions?.hot || 0}</span>
                        <span className="spp-react deal"><Handshake size={14}/> {post.reactions?.deal || 0}</span>
                        <span className="spp-react expert"><Wrench size={14}/> {post.reactions?.expert || 0}</span>
                      </div>
                      <Link to={`/community?post=${post.id}`} className="spp-view-btn">View in Community</Link>
                    </div>
                  </div>
                ))
              ) : (
                <div className="sp-empty-state"><MessageCircle size={40} color="#cbd5e1"/><p>No community posts yet.</p></div>
              )}
            </div>
          )}

          {/* REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="sp-reviews-section">
              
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
                      <Star key={num} size={30} fill={num <= ratingInput ? "#FFB800" : "transparent"} color={num <= ratingInput ? "#FFB800" : "#cbd5e1"} style={{cursor: 'pointer', transition: '0.2s'}} onClick={() => setRatingInput(num)} />
                    ))}
                  </div>
                  <textarea placeholder="Write an honest review..." rows="3" value={reviewText} onChange={(e) => setReviewText(e.target.value)}></textarea>
                  <button className="sp-submit-review" onClick={submitReview} disabled={submittingReview}>
                    {submittingReview ? <Loader2 className="animate-spin" size={18}/> : (editingReviewId ? "Update Review" : "Post Review")}
                  </button>
                </div>
              )}

              {!isOwner && currentUser && userHasReview && !editingReviewId && (
                <div className="sp-already-reviewed">
                  <CheckCircle size={24} color="#10b981"/>
                  <span>You have already reviewed this seller.</span>
                  {/* زرار التعديل هنا للوصول السريع */}
                  <button onClick={() => handleEditReview(userHasReview)}>Edit Review</button>
                </div>
              )}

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
                          <div className="sp-rev-stars"><Star size={16} fill="#FFB800" color="#FFB800"/> <span>{rev.attributes.rating}.0</span></div>
                          {/* 🌟 زراير التعديل والحذف بتظهر بس للي كاتب الكومنت 🌟 */}
                          {rev.attributes.reviewerUid === currentUser?.uid && (
                            <>
                              <button className="sp-quick-edit" title="Edit Review" onClick={() => handleEditReview(rev)}><Edit3 size={14}/></button>
                              <button className="sp-quick-delete" title="Delete Review" onClick={() => handleDeleteReview(rev.id)}><Trash2 size={14}/></button>
                            </>
                          )}
                        </div>
                      </div>
                      
                      <p className="sp-rev-text">{rev.attributes.content}</p>

                      {rev.attributes.sellerReply && (
                        <div className="sp-seller-reply-box">
                          <div className="reply-header">
                            <ShieldCheck size={14} color="#10b981" /> <strong>Seller Reply</strong>
                          </div>
                          <p>{rev.attributes.sellerReply}</p>
                        </div>
                      )}

                      {isOwner && !rev.attributes.sellerReply && (
                        <div className="sp-reply-action">
                          {replyingTo === rev.id ? (
                            <div className="sp-reply-input-area">
                              <textarea placeholder="Write a reply..." value={replyText} onChange={(e) => setReplyText(e.target.value)}></textarea>
                              <div className="sp-reply-btns">
                                <button className="sp-cancel-reply" onClick={() => {setReplyingTo(null); setReplyText('');}}>Cancel</button>
                                <button className="sp-submit-reply" onClick={() => submitReply(rev.id)} disabled={!replyText.trim() || submittingReply}>{submittingReply ? "Posting..." : "Reply"}</button>
                              </div>
                            </div>
                          ) : (
                            <button className="sp-btn-reply" onClick={() => setReplyingTo(rev.id)}></button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="sp-empty-state"><MessageSquare size={40} color="#cbd5e1"/><p>No reviews yet.</p></div>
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