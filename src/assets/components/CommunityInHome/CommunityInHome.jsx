import './CommunityInHome.css';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { db } from '../../../firebase'; 
import { 
  collection, query, orderBy, limit, onSnapshot, 
  doc, updateDoc, addDoc, serverTimestamp, increment, getDoc 
} from 'firebase/firestore';
import { useAuth } from '../../../context/AuthContext';
import { 
  Users, ArrowRight, Flame, MessageSquare, TrendingUp, X, 
  Handshake, Wrench, Eye, Send, Package, Info 
} from 'lucide-react';

const CommunityInHome = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [latestPosts, setLatestPosts] = useState([]);
  const [loading, setLoading] = useState(true); // 🌟 حالة التحميل للـ Skeleton
  const [currentUserStrapiInfo, setCurrentUserStrapiInfo] = useState(null);
  
  const [selectedPostId, setSelectedPostId] = useState(null);
  const [activePost, setActivePost] = useState(null); 
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  
  const [myProducts, setMyProducts] = useState([]); 
  const [selectedProductToAttach, setSelectedProductToAttach] = useState(null);
  const [showProductSelector, setShowProductSelector] = useState(false);
  const [infoModal, setInfoModal] = useState({ show: false, message: '' }); 

  // جلب أحدث البوستات
  useEffect(() => {
    const q = query(collection(db, "community_posts"), orderBy("createdAt", "desc"), limit(4));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLatestPosts(postsData);
      setLoading(false); // 🌟 أول ما الداتا تيجي، نوقف التحميل
    });

    const fetchMyStrapiData = async () => {
      if (currentUser) {
        try {
          const res = await axios.get(`${apiUrl}/api/sellers?filters[firebaseUID][$eq]=${currentUser.uid}&populate=*`, {
            headers: { Authorization: `Bearer ${apiToken}` }
          });
          if (res.data.data.length > 0) setCurrentUserStrapiInfo(res.data.data[0]);
        } catch (error) { console.error(error); }
      }
    };
    fetchMyStrapiData();

    return () => unsubscribe();
  }, [currentUser, apiUrl, apiToken]);

  // جلب البوست المفتوح والتعليقات
  useEffect(() => {
    if (!selectedPostId) {
      setActivePost(null);
      setComments([]);
      return;
    }
    const unsubscribePost = onSnapshot(doc(db, "community_posts", selectedPostId), (docSnap) => {
      if (docSnap.exists()) setActivePost({ id: docSnap.id, ...docSnap.data() });
    });
    const qComments = query(collection(db, `community_posts/${selectedPostId}/comments`), orderBy("createdAt", "asc"));
    const unsubscribeComments = onSnapshot(qComments, (snapshot) => {
      setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => { unsubscribePost(); unsubscribeComments(); };
  }, [selectedPostId]);

  const getSafeAvatarUrl = (mediaData, name) => {
    let url = null;
    if (mediaData && typeof mediaData === 'object' && mediaData.data) {
      const dataItem = Array.isArray(mediaData.data) ? mediaData.data[0] : mediaData.data;
      if (dataItem && dataItem.attributes && dataItem.attributes.url) url = dataItem.attributes.url;
    } else if (typeof mediaData === 'string' && mediaData.trim() !== '') {
      url = mediaData;
    }
    if (url) return url.startsWith('http') ? url : `${apiUrl}${url}`;
    const cleanName = name || "User";
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=00B4D8&color=fff&bold=true`;
  };

  const handleImageError = (e, name) => {
    const cleanName = name || "User";
    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=00B4D8&color=fff&bold=true`;
  };

  const showInfo = (msg) => {
    setInfoModal({ show: true, message: msg });
    setTimeout(() => setInfoModal({ show: false, message: '' }), 4000);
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
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const sendNotification = async (receiverUid, type, postId, postContent) => {
    if (receiverUid === currentUser.uid) return; 
    const currentName = currentUserStrapiInfo?.attributes?.fullName || currentUser?.displayName || "User";
    const currentAvatar = getSafeAvatarUrl(currentUserStrapiInfo?.attributes?.avatar, currentName);
    try {
      await addDoc(collection(db, "notifications"), {
        receiverUid, senderUid: currentUser.uid, senderName: currentName, senderAvatar: currentAvatar,
        type, postId, postPreview: postContent.substring(0, 40) + "...", isRead: false, createdAt: serverTimestamp()
      });
    } catch (error) { console.error(error); }
  };

  const handleReaction = async (reactionType) => {
    if (!currentUser) return showInfo("Please login to react!");
    const postRef = doc(db, "community_posts", selectedPostId);
    const postSnap = await getDoc(postRef);
    if (!postSnap.exists()) return;

    const postData = postSnap.data();
    const userPreviousReaction = postData.reactedUsers?.[currentUser.uid];

    let newReactions = { ...postData.reactions };
    let newReactedUsers = { ...postData.reactedUsers };

    if (userPreviousReaction === reactionType) {
      newReactions[reactionType] = Math.max(0, newReactions[reactionType] - 1);
      delete newReactedUsers[currentUser.uid];
    } else {
      if (userPreviousReaction) newReactions[userPreviousReaction] = Math.max(0, newReactions[userPreviousReaction] - 1);
      newReactions[reactionType] = (newReactions[reactionType] || 0) + 1;
      newReactedUsers[currentUser.uid] = reactionType;
      if (!userPreviousReaction) sendNotification(postData.authorUid, 'reaction', selectedPostId, postData.content);
    }
    await updateDoc(postRef, { reactions: newReactions, reactedUsers: newReactedUsers });
  };

  const fetchMyProductsToAttach = async () => {
    if (!currentUserStrapiInfo) return showInfo("Please complete your seller profile first.");
    try {
      setShowProductSelector(true);
      const res = await axios.get(`${apiUrl}/api/products?filters[seller][id][$eq]=${currentUserStrapiInfo.id}&populate=*`, {
        headers: { Authorization: `Bearer ${apiToken}` }
      });
      setMyProducts(res.data.data);
    } catch (error) { console.error(error); }
  };

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!currentUser) return showInfo("Please login to comment!");
    if (!commentText.trim() && !selectedProductToAttach) return;

    const currentName = currentUserStrapiInfo?.attributes?.fullName || currentUser?.displayName || "User";
    const currentAvatar = getSafeAvatarUrl(currentUserStrapiInfo?.attributes?.avatar, currentName);

    let attachedProductData = null;
    if (selectedProductToAttach) {
      const mediaField = selectedProductToAttach.attributes.images;
      let imgUrl = null;
      if (mediaField && mediaField.data) {
          const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
          imgUrl = dataItem?.attributes?.url;
      }
      attachedProductData = {
        id: selectedProductToAttach.id, title: selectedProductToAttach.attributes.title,
        price: selectedProductToAttach.attributes.price, image: imgUrl ? (imgUrl.startsWith('http') ? imgUrl : `${apiUrl}${imgUrl}`) : "https://via.placeholder.com/150"
      };
    }

    try {
      await addDoc(collection(db, `community_posts/${selectedPostId}/comments`), {
        authorUid: currentUser.uid, authorStrapiId: currentUserStrapiInfo?.id || null,
        authorName: currentName, authorAvatar: currentAvatar, text: commentText,
        attachedProduct: attachedProductData, createdAt: serverTimestamp()
      });
      await updateDoc(doc(db, "community_posts", selectedPostId), { commentsCount: increment(1) });
      sendNotification(activePost.authorUid, 'comment', selectedPostId, activePost.content);
      setCommentText(''); setSelectedProductToAttach(null);
    } catch (error) { console.error(error); }
  };

  // لو مفيش بوستات والتحميل خلص
  if (!loading && latestPosts.length === 0) return null;

  return (
    <section className="comm-home-section">
      
      {/* Alert Modal */}
      {infoModal.show && (
        <div className="cih-alert-overlay">
          <div className="cih-alert-card animate-drop">
            <Info size={24} color="#f59e0b" /><span>{infoModal.message}</span>
          </div>
        </div>
      )}

      {/* الموديل المنبثق */}
      {selectedPostId && activePost && (
        <div className="cih-modal-overlay" onClick={() => { setSelectedPostId(null); setSelectedProductToAttach(null); setShowProductSelector(false); }}>
          <div className="cih-modal-content" onClick={e => e.stopPropagation()}>
            <div className="cih-modal-header">
              <h3>Community Post</h3>
              <button className="cih-close-btn" onClick={() => { setSelectedPostId(null); setSelectedProductToAttach(null); setShowProductSelector(false); }}><X size={20}/></button>
            </div>
            
            <div className="cih-modal-scrollable-body">
              <div className="cih-post-header-info">
                <img src={getSafeAvatarUrl(activePost.authorAvatar, activePost.authorName)} alt="Avatar" className="cih-modal-avatar" onError={(e) => handleImageError(e, activePost.authorName)} />
                <div>
                  <Link to={activePost.authorStrapiId ? `/seller/${activePost.authorStrapiId}` : '#'} className="cih-modal-name">{activePost.authorName}</Link>
                  <span className="cih-modal-meta">{formatTimeAgo(activePost.createdAt)} • <span style={{color:'#00B4D8', fontWeight:'700'}}>#{activePost.tag?.replace('_', ' ')}</span></span>
                </div>
              </div>
              <p className="cih-modal-text">{activePost.content}</p>
              
              <div className="cih-modal-reactions">
                <button className={`cih-react-btn hot ${activePost.reactedUsers?.[currentUser?.uid] === 'hot' ? 'active' : ''}`} onClick={() => handleReaction('hot')}><Flame size={16}/> {activePost.reactions?.hot || 0} لقطة</button>
                <button className={`cih-react-btn deal ${activePost.reactedUsers?.[currentUser?.uid] === 'deal' ? 'active' : ''}`} onClick={() => handleReaction('deal')}><Handshake size={16}/> {activePost.reactions?.deal || 0} اتفقنا</button>
                <button className={`cih-react-btn expert ${activePost.reactedUsers?.[currentUser?.uid] === 'expert' ? 'active' : ''}`} onClick={() => handleReaction('expert')}><Wrench size={16}/> {activePost.reactions?.expert || 0} صنايعي</button>
                <button className={`cih-react-btn watch ${activePost.reactedUsers?.[currentUser?.uid] === 'watch' ? 'active' : ''}`} onClick={() => handleReaction('watch')}><Eye size={16}/> {activePost.reactions?.watch || 0} متابع</button>
              </div>
              
              <hr className="cih-divider" />
              
              <div className="cih-comments-area">
                {comments.length === 0 ? <p className="cih-no-data">Be the first to comment!</p> : null}
                {comments.map(comment => (
                  <div key={comment.id} className="cih-comment-row">
                    <Link to={comment.authorStrapiId ? `/seller/${comment.authorStrapiId}` : '#'}><img src={getSafeAvatarUrl(comment.authorAvatar, comment.authorName)} onError={(e) => handleImageError(e, comment.authorName)} alt="Avatar" className="cih-comment-avatar" /></Link>
                    <div className="cih-comment-body">
                      <Link to={comment.authorStrapiId ? `/seller/${comment.authorStrapiId}` : '#'} className="cih-comment-author">{comment.authorName}</Link>
                      {comment.text && <p className="cih-comment-text">{comment.text}</p>}
                      <span style={{fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginTop: '4px'}}>{formatTimeAgo(comment.createdAt)}</span>
                      {comment.attachedProduct && (
                        <Link to={`/product/${comment.attachedProduct.id}`} className="cih-comment-product">
                          <img src={comment.attachedProduct.image} alt="Product" />
                          <div className="cih-cp-info"><h4>{comment.attachedProduct.title}</h4><span>{comment.attachedProduct.price} EGP</span></div>
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="cih-modal-footer-input">
              {selectedProductToAttach && (
                <div className="cih-selected-product"><span>Attached: {selectedProductToAttach.attributes.title}</span><button onClick={() => setSelectedProductToAttach(null)}><X size={14}/></button></div>
              )}
              {showProductSelector && (
                <div className="cih-product-drawer">
                  <div className="cih-drawer-header"><h4><Package size={16}/> Select a product</h4><button className="cih-drawer-close" onClick={() => setShowProductSelector(false)}><X size={18}/></button></div>
                  <div className="cih-drawer-grid">
                    {myProducts.map(prod => (<div key={prod.id} className="cih-mini-prod" onClick={() => { setSelectedProductToAttach(prod); setShowProductSelector(false); }}>{prod.attributes.title}</div>))}
                    {myProducts.length === 0 && <span style={{fontSize:'0.85rem', color: '#64748b'}}>No products found.</span>}
                  </div>
                </div>
              )}
              <form className="cih-comment-form" onSubmit={handleSendComment}>
                <button type="button" className="cih-attach-btn" onClick={fetchMyProductsToAttach}><Package size={20} /></button>
                <input type="text" placeholder="Write a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                <button type="submit" className="cih-send-btn" disabled={!commentText.trim() && !selectedProductToAttach}><Send size={18} /></button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* الصفحة الرئيسية - عرض الكروت أو الـ Skeletons */}
      <div className="comm-home-container">
        <div className="comm-home-header">
          <div className="comm-home-title-wrapper">
            <div className="comm-home-icon"><Users size={24} color="#00B4D8" /></div>
            <div>
              <h2 className="comm-home-title">Community Highlights</h2>
              <p className="comm-home-subtitle">See what people are talking about</p>
            </div>
          </div>
          <Link to="/community" className="comm-home-view-all">Explore All <ArrowRight size={18} /></Link>
        </div>

        <div className="comm-home-cards-wrapper">
          {/* 🌟 السحر هنا: لو بيحمل يعرض الهيكل העظمي 🌟 */}
          {loading ? (
            Array(4).fill(0).map((_, idx) => (
              <div key={idx} className="skel-home-card">
                <div className="skel-header">
                  <div className="skel-avatar skeleton"></div>
                  <div className="skel-text-block">
                    <div className="skel-line title skeleton"></div>
                    <div className="skel-line short skeleton"></div>
                  </div>
                </div>
                <div className="skel-text-block" style={{marginTop: '10px'}}>
                  <div className="skel-line long skeleton"></div>
                  <div className="skel-line medium skeleton"></div>
                </div>
              </div>
            ))
          ) : (
            /* لو خلص تحميل يعرض البوستات الحقيقية */
            latestPosts.map(post => {
              const totalReactions = Object.values(post.reactions || {}).reduce((a, b) => a + b, 0);
              return (
                <div key={post.id} className="comm-home-card" onClick={() => setSelectedPostId(post.id)}>
                  <div className="comm-home-card-top">
                    <div className="ch-user-info">
                      <img src={getSafeAvatarUrl(post.authorAvatar, post.authorName)} alt="Avatar" className="ch-avatar" onError={(e) => handleImageError(e, post.authorName)} />
                      <span className="ch-name">{post.authorName}</span>
                    </div>
                    <span className="ch-tag"><TrendingUp size={12}/> {post.tag?.replace('_', ' ')}</span>
                  </div>
                  <p className="ch-content">{post.content.length > 85 ? post.content.substring(0, 85) + '...' : post.content}</p>
                  <div className="ch-card-bottom">
                    <div className="ch-stat hot"><Flame size={14}/> {totalReactions} Reactions</div>
                    <div className="ch-stat comments"><MessageSquare size={14}/> {post.commentsCount || 0} Comments</div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};

export default CommunityInHome;