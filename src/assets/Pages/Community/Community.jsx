import './Community.css';
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { db } from '../../../firebase'; 
import { 
  collection, addDoc, onSnapshot, query, orderBy, limit, 
  doc, updateDoc, deleteDoc, serverTimestamp, increment, getDoc, setDoc, arrayUnion, arrayRemove
} from 'firebase/firestore';
import { useAuth } from '../../../context/AuthContext';
import { 
  Flame, Handshake, Eye, Wrench, MessageSquare, 
  Share2, Send, TrendingUp, Award, 
  Edit3, Trash2, X, UserCircle, Users, CheckCircle, AlertTriangle, Package, Info, Loader2, Bookmark, ShieldCheck, Target, Lock
} from 'lucide-react';

import { categories } from '../../../data/categoriesData'; 

const ALL_TAGS = ['General', 'Buying_Advice', ...categories.map(cat => cat.name)];

// 🌟 Fully English Badge Levels 🌟
const BADGE_LEVELS = [
  { id: 1, name: "New Member", points: 0, icon: "🌱", color: "#64748b" },
  { id: 2, name: "Initiator", points: 50, icon: "🚀", color: "#3b82f6" },
  { id: 3, name: "Rising Star", points: 200, icon: "🔥", color: "#f59e0b" },
  { id: 4, name: "Trusted Expert", points: 600, icon: "🛠️", color: "#10b981" },
  { id: 5, name: "Platform Legend", points: 1500, icon: "👑", color: "#8b5cf6" }
];

const Community = () => {
  const { currentUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [currentUserStrapiInfo, setCurrentUserStrapiInfo] = useState(null);
  const [posts, setPosts] = useState([]);
  const [trendingTags, setTrendingTags] = useState([]); // 🌟 State for Real Trending 🌟
  const [activeTag, setActiveTag] = useState('All');
  const [loading, setLoading] = useState(true);
  const [postLimit, setPostLimit] = useState(5); 
  const [sharedPost, setSharedPost] = useState(null);
  const [isSharedPostLoading, setIsSharedPostLoading] = useState(false);

  const [userPoints, setUserPoints] = useState(0);
  const [isBadgesModalOpen, setIsBadgesModalOpen] = useState(false);

  const [postText, setPostText] = useState('');
  const [postTag, setPostTag] = useState(ALL_TAGS[0]);
  const [editingPostId, setEditingPostId] = useState(null); 
  
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [isActivityModalOpen, setIsActivityModalOpen] = useState(false);
  const [activityTab, setActivityTab] = useState('posts'); 
  
  const [successModal, setSuccessModal] = useState({ show: false, message: '' });
  const [deleteModal, setDeleteModal] = useState({ show: false, postId: null });
  const [infoModal, setInfoModal] = useState({ show: false, message: '' }); 

  const [activePostForComments, setActivePostForComments] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [myProducts, setMyProducts] = useState([]); 
  const [selectedProductToAttach, setSelectedProductToAttach] = useState(null);
  const [showProductSelector, setShowProductSelector] = useState(false);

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
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  };

  const getUserCurrentLevel = (points) => {
    let current = BADGE_LEVELS[0];
    for (let i = BADGE_LEVELS.length - 1; i >= 0; i--) {
      if (points >= BADGE_LEVELS[i].points) { current = BADGE_LEVELS[i]; break; }
    }
    return current;
  };

  const getNextLevel = (points) => {
    return BADGE_LEVELS.find(lvl => lvl.points > points) || BADGE_LEVELS[BADGE_LEVELS.length - 1];
  };

  const addPointsToUser = async (uid, pointsToAdd) => {
    if (!uid) return;
    const ref = doc(db, "user_gamification", uid);
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(ref, { points: increment(pointsToAdd) });
      } else {
        await setDoc(ref, { points: pointsToAdd });
      }
    } catch (error) { console.error("Points Error:", error); }
  };

  // ==========================================
  // Fetch Data (Posts + Trends + Stats)
  // ==========================================
  useEffect(() => {
    // 1. Fetch Feed Posts
    const qFeed = query(collection(db, "community_posts"), orderBy("createdAt", "desc"), limit(postLimit));
    const unsubscribeFeed = onSnapshot(qFeed, (snapshot) => {
      const postsData = snapshot.docs.map(document => ({ id: document.id, ...document.data() }));
      setPosts(postsData);
      setLoading(false); 
    });

    // 🌟 2. Fetch Independent Real-Time Trends (Reads last 100 posts to calculate global trends) 🌟
    const qTrends = query(collection(db, "community_posts"), orderBy("createdAt", "desc"), limit(100));
    const unsubscribeTrends = onSnapshot(qTrends, (snapshot) => {
      const counts = {};
      snapshot.docs.forEach(doc => {
        const tag = doc.data().tag;
        if (tag) counts[tag] = (counts[tag] || 0) + 1;
      });
      const sortedTrends = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([tag, count]) => ({ tag, count }));
      setTrendingTags(sortedTrends);
    });

    const fetchMyData = async () => {
      if (currentUser) {
        try {
          const res = await axios.get(`${apiUrl}/api/sellers?filters[firebaseUID][$eq]=${currentUser.uid}&populate=*`, { headers: { Authorization: `Bearer ${apiToken}` } });
          if (res.data.data.length > 0) setCurrentUserStrapiInfo(res.data.data[0]);
        } catch (error) { console.error("Strapi Error:", error); }

        const pointsUnsubscribe = onSnapshot(doc(db, "user_gamification", currentUser.uid), (docSnap) => {
          if (docSnap.exists()) setUserPoints(docSnap.data().points || 0);
          else setUserPoints(0);
        });
        return () => pointsUnsubscribe();
      }
    };
    
    fetchMyData();
    return () => { unsubscribeFeed(); unsubscribeTrends(); };
  }, [currentUser, apiUrl, apiToken, postLimit]);

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 100) {
        setPostLimit(prev => prev + 5);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const postIdFromUrl = searchParams.get('post');
    if (postIdFromUrl) {
      setIsSharedPostLoading(true);
      const unsubscribeShared = onSnapshot(doc(db, "community_posts", postIdFromUrl), (docSnap) => {
        if (docSnap.exists()) { setSharedPost({ id: docSnap.id, ...docSnap.data() }); } 
        else { showInfo("This post has been deleted or does not exist."); setSharedPost(null); }
        setIsSharedPostLoading(false);
      });
      return () => unsubscribeShared();
    } else { setSharedPost(null); }
  }, [location.search]);

  const closeSharedPost = () => { setSharedPost(null); navigate('/community', { replace: true }); };

  const getSafeAvatarUrl = (mediaData, name) => {
    let url = null;
    if (mediaData && typeof mediaData === 'object' && mediaData.data) {
      const dataItem = Array.isArray(mediaData.data) ? mediaData.data[0] : mediaData.data;
      if (dataItem && dataItem.attributes && dataItem.attributes.url) url = dataItem.attributes.url;
    } else if (typeof mediaData === 'string' && mediaData.trim() !== '') { url = mediaData; }
    if (url) return url.startsWith('http') ? url : `${apiUrl}${url}`;
    const cleanName = name || "User";
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=00B4D8&color=fff&bold=true`;
  };

  const currentName = currentUserStrapiInfo?.attributes?.fullName || currentUser?.displayName || "User";
  const currentAvatar = currentUser ? getSafeAvatarUrl(currentUserStrapiInfo?.attributes?.avatar, currentName) : "https://via.placeholder.com/150";
  const isUserVerified = currentUserStrapiInfo?.attributes?.isVerified || false;

  const handleImageError = (e, name) => {
    const cleanName = name || "User";
    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=00B4D8&color=fff&bold=true`;
  };

  const showInfo = (msg) => { setInfoModal({ show: true, message: msg }); setTimeout(() => setInfoModal({ show: false, message: '' }), 4000); };

  const sendNotification = async (receiverUid, type, postId, postContent) => {
    if (receiverUid === currentUser.uid) return; 
    try {
      await addDoc(collection(db, "notifications"), {
        receiverUid, senderUid: currentUser.uid, senderName: currentName, senderAvatar: currentAvatar,
        type, postId, postPreview: postContent.substring(0, 40) + "...", isRead: false, createdAt: serverTimestamp()
      });
    } catch (error) { console.error(error); }
  };

  const handlePublishPost = async () => {
    if (!currentUser) return showInfo("Please login to post!");
    if (!postText.trim()) return;

    try {
      if (editingPostId) {
        await updateDoc(doc(db, "community_posts", editingPostId), { content: postText, tag: postTag });
        setSuccessModal({ show: true, message: 'Post updated successfully!' });
      } else {
        await addDoc(collection(db, "community_posts"), {
          authorUid: currentUser.uid, authorStrapiId: currentUserStrapiInfo?.id || null, authorName: currentName,
          authorAvatar: currentAvatar, authorIsVerified: !!isUserVerified, authorPoints: userPoints || 0, 
          content: postText, tag: postTag, createdAt: serverTimestamp(),
          reactions: { hot: 0, deal: 0, watch: 0, expert: 0 }, reactedUsers: {}, commentsCount: 0, savedBy: [] 
        });
        addPointsToUser(currentUser.uid, 10); 
        setSuccessModal({ show: true, message: 'Post published successfully!' });
      }
      setIsPostModalOpen(false); setPostText(''); setEditingPostId(null);
      setTimeout(() => setSuccessModal({ show: false, message: '' }), 3000);
    } catch (error) { console.error(error); }
  };

  const openEditModal = (post) => {
    setEditingPostId(post.id); setPostText(post.content); setPostTag(post.tag || ALL_TAGS[0]);
    setIsActivityModalOpen(false); setIsPostModalOpen(true);
  };

  const confirmDelete = (id) => setDeleteModal({ show: true, postId: id });
  const executeDelete = async () => {
    try {
      await deleteDoc(doc(db, "community_posts", deleteModal.postId));
      setDeleteModal({ show: false, postId: null });
      setSuccessModal({ show: true, message: 'Post deleted permanently.' });
      setTimeout(() => setSuccessModal({ show: false, message: '' }), 3000);
    } catch (error) { console.error(error); }
  };

  const handleReaction = async (postId, reactionType) => {
    if (!currentUser) return showInfo("Please login to react!");
    const postRef = doc(db, "community_posts", postId);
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
      
      if (!userPreviousReaction) {
        sendNotification(postData.authorUid, 'reaction', postId, postData.content);
        addPointsToUser(currentUser.uid, 1); 
        addPointsToUser(postData.authorUid, 2); 
      }
    }
    await updateDoc(postRef, { reactions: newReactions, reactedUsers: newReactedUsers });
  };

  const handleSavePost = async (postId, isSaved) => {
    if (!currentUser) return showInfo("Please login to save posts!");
    const postRef = doc(db, "community_posts", postId);
    try {
      await updateDoc(postRef, { savedBy: isSaved ? arrayRemove(currentUser.uid) : arrayUnion(currentUser.uid) });
      showInfo(isSaved ? "Post removed from saved." : "Post saved successfully!");
    } catch (error) { console.error(error); }
  };

  const handleShare = (postId) => {
    const url = `${window.location.origin}/community?post=${postId}`;
    if (navigator.share) { navigator.share({ title: 'WinWin Community', url: url }); } 
    else { navigator.clipboard.writeText(url); setSuccessModal({ show: true, message: 'Link copied to clipboard!' }); setTimeout(() => setSuccessModal({ show: false, message: '' }), 3000); }
  };

  const openComments = (post) => {
    setActivePostForComments(post);
    const q = query(collection(db, `community_posts/${post.id}/comments`), orderBy("createdAt", "asc"));
    onSnapshot(q, (snapshot) => { setComments(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))); });
  };

  const fetchMyProductsToAttach = async () => {
    if (!currentUserStrapiInfo) return showInfo("Please complete your seller profile first.");
    try {
      setShowProductSelector(true);
      const res = await axios.get(`${apiUrl}/api/products?filters[seller][id][$eq]=${currentUserStrapiInfo.id}&populate=*`, { headers: { Authorization: `Bearer ${apiToken}` } });
      setMyProducts(res.data.data);
    } catch (error) { console.error(error); }
  };

  const handleSendComment = async (e) => {
    e.preventDefault();
    if (!currentUser) return showInfo("Please login to comment!");
    if (!commentText.trim() && !selectedProductToAttach) return;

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
      await addDoc(collection(db, `community_posts/${activePostForComments.id}/comments`), {
        authorUid: currentUser.uid, 
        authorStrapiId: currentUserStrapiInfo?.id || null,
        authorName: currentName, 
        authorAvatar: currentAvatar, 
        authorIsVerified: !!isUserVerified, // Save verification status
        authorPoints: userPoints || 0, // Save points status
        text: commentText,
        attachedProduct: attachedProductData, 
        createdAt: serverTimestamp()
      });
      await updateDoc(doc(db, "community_posts", activePostForComments.id), { commentsCount: increment(1) });
      sendNotification(activePostForComments.authorUid, 'comment', activePostForComments.id, activePostForComments.content);
      
      addPointsToUser(currentUser.uid, 5); 
      setCommentText(''); setSelectedProductToAttach(null);
    } catch (error) { console.error(error); }
  };

  const scrollToPost = (postId) => {
    setIsActivityModalOpen(false);
    setTimeout(() => {
      const postElement = document.getElementById(`post-${postId}`);
      if (postElement) {
        postElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
        postElement.classList.add('highlight-post');
        setTimeout(() => postElement.classList.remove('highlight-post'), 2000);
      }
    }, 300);
  };

  const filteredPosts = activeTag === 'All' ? posts : posts.filter(p => p.tag === activeTag);
  const myPosts = posts.filter(p => p.authorUid === currentUser?.uid);
  const myReactions = posts.filter(p => p.reactedUsers && p.reactedUsers[currentUser?.uid]);
  const savedPosts = posts.filter(p => p.savedBy && p.savedBy.includes(currentUser?.uid));

  // 🌟 Render Post Card with Name, Shield, and Badge Icon 🌟
  const renderPostCard = (post, isSharedView = false) => {
    const isSaved = post.savedBy?.includes(currentUser?.uid); 
    const authorLvl = getUserCurrentLevel(post.authorPoints || 0);

    return (
      <div key={post.id} id={`post-${post.id}`} className={`comm-card post-card transition-highlight animate-new-post ${isSharedView ? 'shared-view-card' : ''}`}>
        <div className="post-header">
          <div className="post-header-left">
            <Link to={post.authorStrapiId ? `/seller/${post.authorStrapiId}` : '#'}>
              <img src={getSafeAvatarUrl(post.authorAvatar, post.authorName)} onError={(e) => handleImageError(e, post.authorName)} alt="avatar" className="post-avatar-img" />
            </Link>
            <div className="post-meta">
              <div className="comm-author-name-wrapper">
                <Link to={post.authorStrapiId ? `/seller/${post.authorStrapiId}` : '#'} className="author-name">
                  {post.authorName} 
                </Link>
                {/* 🌟 Verified Shield 🌟 */}
                {post.authorIsVerified && (
                  <div className="comm-verify-tooltip">
                    <ShieldCheck size={16} color="#00B4D8" fill="#e0f2fe" />
                    <span className="comm-tooltip-text">Trusted Account</span>
                  </div>
                )}
                {/* 🌟 Gamification Icon Badge (Hover for name) 🌟 */}
                {post.authorPoints > 0 && (
                  <span className="author-badge-icon" title={authorLvl.name} style={{background: `${authorLvl.color}20`, color: authorLvl.color}}>
                    {authorLvl.icon}
                  </span>
                )}
              </div>
              <div className="post-time">{formatTimeAgo(post.createdAt)} • <span className="tag-color">#{post.tag?.replace('_', ' ')}</span></div>
            </div>
          </div>
          
          {post.authorUid === currentUser?.uid && (
            <div className="post-owner-actions">
              <button className="owner-edit-btn" title="Edit Post" onClick={() => openEditModal(post)}><Edit3 size={16}/></button>
              <button className="owner-delete-btn" title="Delete Post" onClick={() => confirmDelete(post.id)}><Trash2 size={16}/></button>
            </div>
          )}
        </div>

        <div className="post-content"><p>{post.content}</p></div>

        <div className="post-reactions-bar">
          <button className={`reaction-btn hot ${post.reactedUsers?.[currentUser?.uid] === 'hot' ? 'user-reacted' : ''}`} onClick={() => handleReaction(post.id, 'hot')}>
            <Flame size={18}/> <span>{post.reactions?.hot || 0}</span>
          </button>
          <button className={`reaction-btn deal ${post.reactedUsers?.[currentUser?.uid] === 'deal' ? 'user-reacted' : ''}`} onClick={() => handleReaction(post.id, 'deal')}>
            <Handshake size={18}/> <span>{post.reactions?.deal || 0}</span>
          </button>
          <button className={`reaction-btn expert ${post.reactedUsers?.[currentUser?.uid] === 'expert' ? 'user-reacted' : ''}`} onClick={() => handleReaction(post.id, 'expert')}>
            <Wrench size={18}/> <span>{post.reactions?.expert || 0}</span>
          </button>
          <button className={`reaction-btn watch ${post.reactedUsers?.[currentUser?.uid] === 'watch' ? 'user-reacted' : ''}`} onClick={() => handleReaction(post.id, 'watch')}>
            <Eye size={18}/> <span>{post.reactions?.watch || 0}</span>
          </button>
        </div>
        <hr className="comm-divider" />
        <div className="post-footer-actions">
          <button className="footer-btn" onClick={() => openComments(post)}><MessageSquare size={18}/> Comment ({post.commentsCount || 0})</button>
          <button className="footer-btn" onClick={() => handleShare(post.id)}><Share2 size={18}/> Share</button>
          <button className={`footer-btn ${isSaved ? 'saved-btn-active' : ''}`} onClick={() => handleSavePost(post.id, isSaved)}>
            <Bookmark size={18} fill={isSaved ? "currentColor" : "none"} /> {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    );
  };

  const myLevel = getUserCurrentLevel(userPoints);
  const nextLevel = getNextLevel(userPoints);
  const progressPercent = Math.min(100, Math.max(0, ((userPoints - myLevel.points) / (nextLevel.points - myLevel.points)) * 100));

  return (
    <div className="comm-master-wrapper">
      
      {successModal.show && (<div className="comm-modal-overlay popup-top alert-overlay-top"><div className="comm-alert-card success animate-drop"><CheckCircle size={24} color="#10b981" /><span>{successModal.message}</span></div></div>)}
      {infoModal.show && (<div className="comm-modal-overlay popup-top alert-overlay-top"><div className="comm-alert-card info animate-drop"><Info size={24} color="#f59e0b" /><span>{infoModal.message}</span></div></div>)}

      {/* 🌟 Gamification Modal (English) 🌟 */}
      {isBadgesModalOpen && (
        <div className="comm-modal-overlay alert-overlay-top" onClick={() => setIsBadgesModalOpen(false)}>
          <div className="comm-modal-content badges-modal" onClick={e => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h3>🏆 My Levels & Badges</h3>
              <button className="comm-close-btn" onClick={() => setIsBadgesModalOpen(false)}><X size={20}/></button>
            </div>
            
            <div className="comm-modal-body">
              <div className="current-level-box" style={{borderColor: myLevel.color}}>
                <div className="level-icon-big" style={{background: `${myLevel.color}20`}}>{myLevel.icon}</div>
                <h2>{myLevel.name}</h2>
                <p>You have <strong>{userPoints}</strong> engagement points.</p>
              </div>

              <div className="progress-section">
                <div className="progress-labels">
                  <span>Next Level: <strong>{nextLevel.name}</strong></span>
                  <span>{userPoints} / {nextLevel.points} pts</span>
                </div>
                <div className="progress-bar-container">
                  <div className="progress-fill" style={{width: `${progressPercent}%`, background: nextLevel.color}}></div>
                </div>
                <p className="pts-hint">Post and interact to earn points faster!</p>
              </div>

              <h4 className="badges-title">All Levels</h4>
              <div className="badges-grid">
                {BADGE_LEVELS.map(lvl => {
                  const isUnlocked = userPoints >= lvl.points;
                  return (
                    <div key={lvl.id} className={`badge-card ${isUnlocked ? 'unlocked' : 'locked'}`} style={{borderColor: isUnlocked ? lvl.color : '#e2e8f0'}}>
                      <div className="badge-icon-wrap" style={{background: isUnlocked ? `${lvl.color}20` : '#f1f5f9'}}>
                        {isUnlocked ? lvl.icon : <Lock size={20} color="#94a3b8"/>}
                      </div>
                      <div className="badge-info">
                        <h5>{lvl.name}</h5>
                        <span>{lvl.points} pts</span>
                      </div>
                      {isUnlocked && <CheckCircle size={16} color={lvl.color} className="unlocked-tick"/>}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteModal.show && (
        <div className="comm-modal-overlay alert-overlay-top" onClick={() => setDeleteModal({ show: false, postId: null })}>
          <div className="comm-modal-content small-modal" onClick={e => e.stopPropagation()}>
            <div className="alert-icon-wrapper"><AlertTriangle size={30} color="#ef4444"/></div>
            <h3 className="modal-title-center">Delete Post?</h3>
            <p className="modal-desc-center">Are you sure you want to delete this post?</p>
            <div className="modal-actions-row">
              <button className="comm-cancel-btn" onClick={() => setDeleteModal({ show: false, postId: null })}>Cancel</button>
              <button className="comm-danger-btn" onClick={executeDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {sharedPost && (
        <div className="comm-modal-overlay" style={{alignItems: 'flex-start', paddingTop: '5vh', overflowY:'auto', zIndex: 100001}} onClick={closeSharedPost}>
          <div className="shared-post-container" onClick={e => e.stopPropagation()}>
            <div className="shared-post-header">
              <h3>Shared Post</h3>
              <button className="comm-close-btn" onClick={closeSharedPost}><X size={20}/></button>
            </div>
            {renderPostCard(sharedPost, true)}
          </div>
        </div>
      )}
      
      {isSharedPostLoading && (<div className="comm-modal-overlay" style={{zIndex: 100001}}><Loader2 size={40} color="#00B4D8" className="animate-spin" /></div>)}

      {isPostModalOpen && (
        <div className="comm-modal-overlay" onClick={() => { setIsPostModalOpen(false); setEditingPostId(null); setPostText(''); }}>
          <div className="comm-modal-content create-post-modal" onClick={e => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h3>{editingPostId ? 'Edit Post' : 'Create New Post'}</h3>
              <button className="comm-close-btn" onClick={() => { setIsPostModalOpen(false); setEditingPostId(null); setPostText(''); }}><X size={20}/></button>
            </div>
            <div className="comm-modal-body">
              <div className="comm-modal-user">
                <img src={currentAvatar} alt="User" onError={(e) => handleImageError(e, currentName)} />
                <div style={{flex: 1}}>
                  <div className="comm-author-name-wrapper" style={{marginBottom: '5px'}}>
                    <strong>{currentName}</strong>
                    {isUserVerified && <ShieldCheck size={16} color="#00B4D8" fill="#e0f2fe"/>}
                  </div>
                  <select className="comm-modal-tag-select" value={postTag} onChange={(e) => setPostTag(e.target.value)}>
                    {ALL_TAGS.map(tag => (<option key={tag} value={tag}>{tag.replace('_', ' ')}</option>))}
                  </select>
                </div>
              </div>
              <textarea className="comm-modal-textarea" placeholder="What's on your mind?" value={postText} onChange={(e) => setPostText(e.target.value)} autoFocus></textarea>
            </div>
            <div className="comm-modal-footer">
              <button className="comm-submit-btn-full" disabled={!postText.trim()} onClick={handlePublishPost}>
                {editingPostId ? 'Save Changes' : 'Publish Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 🌟 Comments Modal (With Verified and Badges) 🌟 */}
      {activePostForComments && (
        <div className="comm-modal-overlay" onClick={() => { setActivePostForComments(null); setSelectedProductToAttach(null); setShowProductSelector(false); }}>
          <div className="comm-modal-content comments-modal" onClick={e => e.stopPropagation()}>
            <div className="comm-modal-header">
              <h3>Discussion</h3>
              <button className="comm-close-btn" onClick={() => setActivePostForComments(null)}><X size={20}/></button>
            </div>
            <div className="comments-list-area">
              {comments.length === 0 ? <p className="no-data-msg">Be the first to comment!</p> : null}
              {comments.map(comment => {
                const commentAuthorLvl = getUserCurrentLevel(comment.authorPoints || 0);
                
                return (
                  <div key={comment.id} className="comment-bubble-row">
                    <Link to={comment.authorStrapiId ? `/seller/${comment.authorStrapiId}` : '#'}>
                      <img src={getSafeAvatarUrl(comment.authorAvatar, comment.authorName)} onError={(e) => handleImageError(e, comment.authorName)} alt="Avatar" className="comment-avatar" />
                    </Link>
                    <div className="comment-body">
                      
                      <div className="comm-author-name-wrapper" style={{marginBottom: '4px'}}>
                        <Link to={comment.authorStrapiId ? `/seller/${comment.authorStrapiId}` : '#'} className="comment-author">
                          {comment.authorName}
                        </Link>
                        {/* Shield for Comments */}
                        {comment.authorIsVerified && (
                          <div className="comm-verify-tooltip">
                            <ShieldCheck size={14} color="#00B4D8" fill="#e0f2fe" />
                            <span className="comm-tooltip-text">Trusted</span>
                          </div>
                        )}
                        {/* Icon Badge for Comments */}
                        {comment.authorPoints > 0 && (
                          <span className="author-badge-icon" title={commentAuthorLvl.name} style={{background: `${commentAuthorLvl.color}20`, color: commentAuthorLvl.color, width: '20px', height: '20px', fontSize: '0.7rem'}}>
                            {commentAuthorLvl.icon}
                          </span>
                        )}
                      </div>

                      {comment.text && <p className="comment-text">{comment.text}</p>}
                      <span style={{fontSize: '0.7rem', color: '#94a3b8', display: 'block', marginTop: '4px'}}>
                         {formatTimeAgo(comment.createdAt)}
                      </span>
                      {comment.attachedProduct && (
                        <Link to={`/product/${comment.attachedProduct.id}`} className="comment-attached-product">
                          <img src={comment.attachedProduct.image} alt="Product" />
                          <div className="att-prod-info"><h4>{comment.attachedProduct.title}</h4><span>{comment.attachedProduct.price} EGP</span></div>
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="comment-input-area">
              {selectedProductToAttach && (
                <div className="selected-product-preview"><span>Attached: {selectedProductToAttach.attributes.title}</span><button onClick={() => setSelectedProductToAttach(null)}><X size={14}/></button></div>
              )}
              {showProductSelector && (
                <div className="product-selector-drawer">
                  <div className="drawer-header"><h4><Package size={16}/> Select a product</h4><button className="close-drawer-btn" onClick={() => setShowProductSelector(false)}><X size={18}/></button></div>
                  <div className="my-products-grid">
                    {myProducts.map(prod => (<div key={prod.id} className="mini-prod-select" onClick={() => { setSelectedProductToAttach(prod); setShowProductSelector(false); }}>{prod.attributes.title}</div>))}
                    {myProducts.length === 0 && <span style={{fontSize:'0.85rem', color: '#64748b'}}>No products found.</span>}
                  </div>
                </div>
              )}
              <form className="comment-form" onSubmit={handleSendComment}>
                <button type="button" className="attach-item-btn" onClick={fetchMyProductsToAttach}><Package size={20} /></button>
                <input type="text" placeholder="Write a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
                <button type="submit" className="send-comment-btn" disabled={!commentText.trim() && !selectedProductToAttach}><Send size={18} /></button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Activity Modal */}
      {isActivityModalOpen && (
        <div className="comm-modal-overlay" onClick={() => setIsActivityModalOpen(false)}>
          <div className="comm-modal-content activity-modal" onClick={e => e.stopPropagation()}>
            <div className="comm-modal-header with-tabs">
              <div className="modal-top-flex">
                <h3>Activity Log</h3>
                <button className="comm-close-btn" onClick={() => setIsActivityModalOpen(false)}><X size={20}/></button>
              </div>
              <div className="activity-tabs">
                <button className={`tab-btn ${activityTab === 'posts' ? 'active' : ''}`} onClick={() => setActivityTab('posts')}>My Posts</button>
                <button className={`tab-btn ${activityTab === 'reactions' ? 'active' : ''}`} onClick={() => setActivityTab('reactions')}>My Reactions</button>
                <button className={`tab-btn ${activityTab === 'saved' ? 'active' : ''}`} onClick={() => setActivityTab('saved')}>Saved</button>
              </div>
            </div>
            
            <div className="comm-modal-body no-padding">
              <div className="activity-list">
                
                {activityTab === 'posts' && (
                  myPosts.length === 0 ? <p className="no-data-msg">You haven't published any posts yet.</p> : (
                    myPosts.map(post => (
                      <div key={post.id} className="activity-post-card">
                        <div className="activity-text" onClick={() => scrollToPost(post.id)}>
                          <div className="activity-card-header">
                            <span className="activity-tag">#{post.tag?.replace('_', ' ')}</span>
                            <span className="activity-time">{formatTimeAgo(post.createdAt)}</span>
                          </div>
                          <p>{post.content.length > 80 ? post.content.substring(0, 80) + '...' : post.content}</p>
                        </div>
                        <div className="activity-actions">
                          <button className="owner-edit-btn" onClick={(e) => { e.stopPropagation(); openEditModal(post); }}><Edit3 size={16}/></button>
                          <button className="owner-delete-btn" onClick={(e) => { e.stopPropagation(); confirmDelete(post.id); }}><Trash2 size={16}/></button>
                        </div>
                      </div>
                    ))
                  )
                )}

                {activityTab === 'reactions' && (
                  myReactions.length === 0 ? <p className="no-data-msg">No reactions yet.</p> : (
                    myReactions.map(post => (
                      <div key={post.id} className="activity-item reaction-item" onClick={() => scrollToPost(post.id)}>
                        <div className="react-icon-box hot"><Flame size={16}/></div>
                        <div className="activity-text">
                          You reacted to <strong>{post.authorName}'s</strong> post.
                          <br/><small style={{color: '#00B4D8', fontSize: '0.75rem'}}>Click to view post</small>
                        </div>
                      </div>
                    ))
                  )
                )}

                {activityTab === 'saved' && (
                  savedPosts.length === 0 ? <p className="no-data-msg">You haven't saved any posts yet.</p> : (
                    savedPosts.map(post => (
                      <div key={post.id} className="activity-post-card">
                        <div className="activity-text" onClick={() => scrollToPost(post.id)}>
                          <div className="activity-card-header">
                            <span className="activity-tag">#{post.tag?.replace('_', ' ')}</span>
                            <span className="activity-time">{formatTimeAgo(post.createdAt)}</span>
                          </div>
                          <p><strong>{post.authorName}:</strong> {post.content.length > 60 ? post.content.substring(0, 60) + '...' : post.content}</p>
                        </div>
                        <div className="activity-actions">
                           <button className="owner-delete-btn" onClick={(e) => { e.stopPropagation(); handleSavePost(post.id, true); }}><Bookmark size={16}/></button>
                        </div>
                      </div>
                    ))
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAIN UI */}
      <div className="comm-hero-section">
        <div className="comm-hero-content">
          <div className="hero-icon-wrapper"><Users size={32} color="#00B4D8" /></div>
          <h1 className="comm-hero-title">WinWin Community</h1>
          <p className="comm-hero-desc">Connect, share expert tips, ask questions, and discover the best deals.</p>
        </div>
        <div className="hero-shape-1"></div>
        <div className="hero-shape-2"></div>
      </div>

      <div className="comm-grid-container">
        <aside className="comm-sidebar left-col">
          <div className="comm-card user-controls-card">
            <div className="user-profile-mini">
              <img src={currentAvatar} alt="Me" onError={(e) => handleImageError(e, currentName)} />
              <div>
                <div className="comm-author-name-wrapper">
                  <h4>{currentName}</h4>
                  {isUserVerified && (
                    <div className="comm-verify-tooltip">
                      <ShieldCheck size={16} color="#00B4D8" fill="#e0f2fe" />
                      <span className="comm-tooltip-text">Trusted</span>
                    </div>
                  )}
                </div>
                <Link to={currentUserStrapiInfo ? `/seller/${currentUserStrapiInfo.id}` : '#'} style={{textDecoration:'none'}}><span>View Profile</span></Link>
              </div>
            </div>
            <hr className="comm-divider"/>
            
            <button className="comm-side-action-btn gamification-btn" onClick={() => {if(currentUser) setIsBadgesModalOpen(true); else showInfo("Login first!");}}>
              <Target size={20} color="#f59e0b" /> <span>My Levels</span>
            </button>

            <button className="comm-side-action-btn" onClick={() => setIsActivityModalOpen(true)} style={{marginTop: '10px'}}>
              <UserCircle size={20}/> <span>My Posts & Activity</span>
            </button>
          </div>
        </aside>

        <main className="comm-main-area center-col">
          <div className="comm-card fake-input-card" onClick={() => setIsPostModalOpen(true)}>
            <img src={currentAvatar} alt="Me" className="fake-input-avatar" onError={(e) => handleImageError(e, currentName)} />
            <div className="fake-input-box">Have a question or a tip? Share it here...</div>
          </div>

          <div className="comm-quick-filters">
            <button className={`quick-filter-btn ${activeTag === 'All' ? 'active' : ''}`} onClick={() => setActiveTag('All')}>All</button>
            {ALL_TAGS.map(tag => (
              <button key={tag} className={`quick-filter-btn ${activeTag === tag ? 'active' : ''}`} onClick={() => setActiveTag(tag)}>
                {tag.replace('_', ' ')}
              </button>
            ))}
          </div>

          <div className="comm-feed-list">
            {loading ? (
              Array(3).fill(0).map((_, idx) => (
                <div key={idx} className="comm-card skel-post-card">
                  <div className="skel-header"><div className="skel-avatar skeleton"></div><div className="skel-text-block"><div className="skel-line title skeleton"></div><div className="skel-line short skeleton"></div></div></div>
                  <div className="skel-post-body"><div className="skel-line long skeleton"></div><div className="skel-line long skeleton"></div><div className="skel-line medium skeleton"></div></div>
                  <div className="skel-post-footer"><div className="skel-btn skeleton"></div><div className="skel-btn skeleton"></div><div className="skel-btn skeleton"></div></div>
                </div>
              ))
            ) : filteredPosts.length === 0 ? (
               <div className="comm-card" style={{textAlign: 'center', padding: '40px', color: '#94a3b8'}}>No posts found.</div>
            ) : (
               filteredPosts.map(post => renderPostCard(post))
            )}
          </div>
        </main>

        <aside className="comm-sidebar right-col">
          <div className="comm-card trending-card">
            <h3 className="sidebar-heading"><TrendingUp size={18}/> Trending Topics</h3>
            <div className="trending-topics">
              {/* 🌟 Dynamic Global Trends Render 🌟 */}
              {trendingTags.length === 0 ? <p style={{color: '#94a3b8', fontSize: '0.85rem'}}>No trends yet.</p> : null}
              {trendingTags.map((trend, index) => (
                <div key={index} className="trend-item" onClick={() => setActiveTag(trend.tag)} style={{cursor: 'pointer'}}>
                  <span className="trend-hash">#{trend.tag.replace('_', ' ')}</span>
                  <span className="trend-count">{trend.count} Posts</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Community;