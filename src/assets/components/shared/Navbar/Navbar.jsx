import './Navbar.css';
import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Search, Home, Plus, User, ShoppingBag, 
  MessageCircle, Heart, LogOut, AlertCircle, ChevronDown 
} from 'lucide-react'; 
import { useAuth } from '../../../../context/AuthContext';
import axios from 'axios';
import LoginModal from '../../shared/LoginModal/LoginModal'; 

// 🌟 استدعاء الفايربيس لعداد الرسائل 🌟
import { db } from '../../../../firebase'; 
import { collection, query, where, onSnapshot } from 'firebase/firestore';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  // States
  const [profilePic, setProfilePic] = useState(null);
  const [isProfileComplete, setIsProfileComplete] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  // States البحث والعداد
  const [searchInput, setSearchInput] = useState('');
  const [unreadTotal, setUnreadTotal] = useState(0);

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const isActive = (path) => location.pathname === path ? "active" : "";

  // === دالة الحماية ===
  const handleAuth = (e) => {
    if (!currentUser) {
      e.preventDefault(); 
      setShowLoginModal(true); 
    }
  };

  useEffect(() => {
    const fetchUserData = async () => {
      if (!currentUser) return;
      try {
        const res = await axios.get(`${apiUrl}/api/sellers?filters[firebaseUID][$eq]=${currentUser.uid}&populate=avatar`, {
            headers: { Authorization: `Bearer ${apiToken}` }
        });

        if (res.data.data && res.data.data.length > 0) {
            const attr = res.data.data[0].attributes;
            const getImg = (imgData) => {
                if (!imgData || !imgData.data) return null;
                let targetData = imgData.data;
                if (Array.isArray(targetData)) targetData = targetData[0] || {};
                const url = targetData.attributes?.url;
                return url ? (url.startsWith('/') ? `${apiUrl}${url}` : url) : null;
            };

            const strapiAvatar = getImg(attr.avatar);
            setProfilePic(strapiAvatar || currentUser.photoURL);

            if (!attr.phoneNumber || !attr.governorate) setIsProfileComplete(false);
            else setIsProfileComplete(true);
        } else {
            setIsProfileComplete(false);
            setProfilePic(currentUser.photoURL);
        }
      } catch (error) {
        console.error("Navbar Fetch Error:", error);
      }
    };
    fetchUserData();
  }, [currentUser, apiUrl, apiToken, location.pathname]);

  useEffect(() => {
    if (!currentUser) {
      setUnreadTotal(0);
      return;
    }
    const q = query(collection(db, "chats"), where("users", "array-contains", currentUser.uid));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let total = 0;
      snapshot.forEach(doc => {
        const chatData = doc.data();
        total += (chatData[`unreadCount_${currentUser.uid}`] || 0);
      });
      setUnreadTotal(total);
    });
    return () => unsubscribe();
  }, [currentUser]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/market?q=${encodeURIComponent(searchInput.trim())}`);
      setSearchInput('');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
    setShowDropdown(false);
  };

  return (
    <>
      {showLoginModal && <LoginModal onClose={() => setShowLoginModal(false)} />}

      {/* Warning Bar */}
      {currentUser && !isProfileComplete && location.pathname !== '/ProfileDetails' && (
        <div className="profile-warning-bar">
            <div className="warning-content">
                <AlertCircle size={16} />
                <span>Complete your profile to start selling.</span>
                <Link to="/ProfileDetails" className="warning-link">Complete Now</Link>
            </div>
        </div>
      )}

      {/* =========================================
          DESKTOP HEADER
          ========================================= */}
      <header className="header-desktop">
        
        {/* 🌟 1. تعديل اللوجو هنا 🌟 */}
        <Link to="/" className="logo-container" style={{ display: 'flex', alignItems: 'center' }}>
          <img 
            src="https://i.top4top.io/p_3707p8j3x1.png" 
            alt="Site Logo" 
            style={{ height: '40px', objectFit: 'contain' }} // تقدر تكبر وتصغر الـ 40px براحتك
          />
        </Link>

        <form className="search-bar-container" onSubmit={handleSearchSubmit}>
          <input 
            type="text" 
            placeholder="Search products..." 
            className="search-input" 
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <button type="submit" style={{background: 'none', border: 'none', cursor: 'pointer', display: 'flex'}}>
            <Search className="search-icon" size={20} />
          </button>
        </form>

        <div className="nav-actions">
           
           <Link to="/chat" className="icon-btn" onClick={handleAuth}>
              <MessageCircle size={22} />
              {unreadTotal > 0 && <span className="badge">{unreadTotal}</span>}
           </Link>

           {/* User Menu */}
           {!currentUser ? (
                <Link to="/login" className="btn-login-desktop">Login</Link>
            ) : (
                <div className="user-menu-wrapper" onClick={() => setShowDropdown(!showDropdown)}>
                    <div className="user-menu-trigger">
                        {profilePic ? (
                            <img src={profilePic} alt="User" className="nav-avatar" />
                        ) : (
                            <div className="nav-avatar-placeholder"><User size={20}/></div>
                        )}
                        <ChevronDown size={14} className={`arrow ${showDropdown ? 'rotate' : ''}`} />
                    </div>

                    {showDropdown && (
                        <div className="dropdown-menu">
                            <Link to="/ProfileDetails" className="dropdown-item">
                                <User size={16} /> My Profile
                            </Link>
                            <Link to="/my-listings" className="dropdown-item">
                                <ShoppingBag size={16} /> My Listings
                            </Link>
                            <div className="dropdown-divider"></div>
                            <button onClick={handleLogout} className="dropdown-item logout">
                                <LogOut size={16} /> Logout
                            </button>
                        </div>
                    )}
                </div>
            )}

           <Link to="/sell" className="btn-sell" onClick={handleAuth}>
              <Plus size={18} /> <span>Sell</span>
           </Link>
        </div>
      </header>

      {/* =========================================
          MOBILE HEADER
          ========================================= */}
      <div className="header-mobile-top">
         <form className="search-bar-container" style={{margin:0, flex:1}} onSubmit={handleSearchSubmit}>
            <input 
              type="text" 
              placeholder="Search products..." 
              className="search-input" 
              style={{paddingTop:8, paddingBottom:8}} 
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
            <button type="submit" style={{background: 'none', border: 'none', cursor: 'pointer', display: 'flex'}}>
              <Search className="search-icon" size={18} />
            </button>
         </form>
      </div>

      {/* =========================================
          MOBILE BOTTOM NAV
          ========================================= */}
      <nav className="mobile-bottom-nav">
        <div className="nav-grid">
            <Link to="/" className={`nav-item ${isActive('/')}`}>
                <Home size={24} strokeWidth={isActive('/') ? 2.5 : 2} />
                <span>Home</span>
            </Link>

            <Link to="/chat" className={`nav-item ${isActive('/chat')}`} onClick={handleAuth}>
                <div style={{position: 'relative'}}>
                    <MessageCircle size={24} strokeWidth={isActive('/chat') ? 2.5 : 2} />
                    {unreadTotal > 0 && (
                      <span className="badge" style={{ position: 'absolute', top: -5, right: -10, fontSize: '0.65rem', padding: '2px 5px' }}>
                        {unreadTotal}
                      </span>
                    )}
                </div>
                <span>Chat</span>
            </Link>

            <Link to="/sell" className="fab-wrapper" onClick={handleAuth}>
                <div className="fab-button"><Plus size={32} strokeWidth={3} /></div>
            </Link>

            <Link to="/saved" className={`nav-item ${isActive('/saved')}`} onClick={handleAuth}>
                <Heart size={24} strokeWidth={isActive('/saved') ? 2.5 : 2} />
                <span>Saved</span>
            </Link>

            <Link 
                to={currentUser ? "/ProfileDetails" : "/login"} 
                className={`nav-item ${isActive('/ProfileDetails') || isActive('/login') ? 'active' : ''}`}
            >
                {currentUser && profilePic ? (
                    <img src={profilePic} alt="Profile" className="nav-avatar-mobile" />
                ) : (
                    <User size={24} strokeWidth={(isActive('/ProfileDetails') || isActive('/login')) ? 2.5 : 2} />
                )}
                <span>Profile</span>
            </Link>
        </div>
      </nav>
    </>
  );
};

export default Navbar;