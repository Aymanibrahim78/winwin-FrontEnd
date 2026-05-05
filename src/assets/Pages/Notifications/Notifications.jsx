import './Notifications.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../../../firebase'; 
import { 
  collection, query, where, onSnapshot, 
  doc, updateDoc, writeBatch, deleteDoc 
} from 'firebase/firestore';
import { useAuth } from '../../../context/AuthContext';
import { 
  Flame, MessageSquare, Bell, CheckCircle2, 
  ArrowLeft, Clock, Trash2, Loader2, Info
} from 'lucide-react';

const Notifications = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  // ==========================================
  // ⏱️ دالة حساب الوقت التفاعلي
  // ==========================================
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

  // ==========================================
  // 1. جلب الإشعارات لايف (بدون التعارض بتاع الفايربيس)
  // ==========================================
  useEffect(() => {
    if (!currentUser) return;

    // 🌟 شلنا الـ orderBy من هنا عشان ميعملش إيرور في الفايربيس 🌟
    const q = query(
      collection(db, "notifications"),
      where("receiverUid", "==", currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      let notifs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      
      // 🌟 هنرتب الإشعارات هنا في الجافاسكريبت (الأحدث فوق) 🌟
      notifs.sort((a, b) => {
        const timeA = a.createdAt ? a.createdAt.toMillis() : Date.now();
        const timeB = b.createdAt ? b.createdAt.toMillis() : Date.now();
        return timeB - timeA;
      });

      setNotifications(notifs);
      setLoading(false);
    }, (error) => {
      console.error("Firebase Error in Notifications:", error);
      setLoading(false); // عشان التحميل يوقف حتى لو فيه إيرور
    });

    return () => unsubscribe();
  }, [currentUser]);

  // ==========================================
  // 2. التفاعل مع الإشعارات
  // ==========================================
  const handleNotifClick = async (notif) => {
    if (!notif.isRead) {
      try {
        await updateDoc(doc(db, "notifications", notif.id), { isRead: true });
      } catch (error) { console.error("Error updating notif:", error); }
    }
    navigate(`/community?post=${notif.postId}`);
  };

  const markAllAsRead = async () => {
    const batch = writeBatch(db);
    notifications.forEach(n => {
      if (!n.isRead) {
        batch.update(doc(db, "notifications", n.id), { isRead: true });
      }
    });
    try {
      await batch.commit();
    } catch (error) { console.error("Error marking all as read:", error); }
  };

  const handleDeleteNotif = async (e, id) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, "notifications", id));
    } catch (error) { console.error("Error deleting notif:", error); }
  };

  const handleImageError = (e, name) => {
    const cleanName = name || "User";
    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(cleanName)}&background=00B4D8&color=fff&bold=true`;
  };

  if (!currentUser) {
    return (
      <div className="notif-wrapper">
        <div className="notif-error-card">
          <Info size={40} color="#00B4D8" />
          <h2>Authentication Required</h2>
          <p>Please login to view your notifications.</p>
          <button onClick={() => navigate('/login')} className="notif-login-btn">Go to Login</button>
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="notif-wrapper">
      <div className="notif-container">
        
        {/* Header */}
        <div className="notif-header">
          <div className="notif-title-row">
            <button onClick={() => navigate(-1)} className="notif-back-btn"><ArrowLeft size={20}/></button>
            <h1>Notifications {unreadCount > 0 && <span className="notif-badge">{unreadCount}</span>}</h1>
          </div>
          {unreadCount > 0 && (
            <button className="mark-read-btn" onClick={markAllAsRead}>
              <CheckCircle2 size={16}/> Mark all as read
            </button>
          )}
        </div>

        {/* Content / List */}
        <div className="notif-list">
          {loading ? (
            <div className="notif-loading"><Loader2 size={35} className="animate-spin text-primary" /></div>
          ) : notifications.length === 0 ? (
            <div className="notif-empty">
              <div className="empty-icon"><Bell size={50}/></div>
              <h3>No notifications yet</h3>
              <p>When someone interacts with your posts or comments, you'll see it here.</p>
              <button onClick={() => navigate('/community')} className="notif-explore-btn">Explore Community</button>
            </div>
          ) : (
            notifications.map(notif => (
              <div 
                key={notif.id} 
                className={`notif-item ${!notif.isRead ? 'unread' : ''}`}
                onClick={() => handleNotifClick(notif)}
              >
                <div className="notif-avatar-side">
                  <img 
                    src={notif.senderAvatar || "https://via.placeholder.com/50"} 
                    alt="User" 
                    onError={(e) => handleImageError(e, notif.senderName)}
                  />
                  <div className={`notif-type-icon ${notif.type}`}>
                    {notif.type === 'comment' ? <MessageSquare size={12} fill="white"/> : <Flame size={12} fill="white" />}
                  </div>
                </div>

                <div className="notif-content-side">
                  <p>
                    <span className="notif-user-name">{notif.senderName}</span> 
                    <span className="notif-action-text">
                      {notif.type === 'comment' ? ' commented on your post: ' : ' reacted to your post: '}
                    </span>
                    <span className="notif-preview">"{notif.postPreview}"</span>
                  </p>
                  <span className="notif-time"><Clock size={12}/> {formatTimeAgo(notif.createdAt)}</span>
                </div>

                <div className="notif-actions-side">
                  {!notif.isRead && <div className="unread-dot"></div>}
                  <button className="notif-del-btn" onClick={(e) => handleDeleteNotif(e, notif.id)} title="Delete">
                    <Trash2 size={16}/>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default Notifications;