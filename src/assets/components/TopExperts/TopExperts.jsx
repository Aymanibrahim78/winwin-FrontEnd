import './TopExperts.css';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { db } from '../../../firebase';
import { collection, getDocs } from 'firebase/firestore';
import { Award, ShieldCheck, Star, ChevronRight } from 'lucide-react';

const BADGE_LEVELS = [
  { id: 1, name: "New Member", points: 0, icon: "🌱" },
  { id: 2, name: "Initiator", points: 50, icon: "🚀" },
  { id: 3, name: "Rising Star", points: 200, icon: "🔥" },
  { id: 4, name: "Trusted Expert", points: 600, icon: "🛠️" },
  { id: 5, name: "Platform Legend", points: 1500, icon: "👑" }
];

const TopExperts = () => {
  const [topSellers, setTopSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  // 🌟 The Ultimate Ranking Algorithm 🌟
  useEffect(() => {
    const fetchAndCalculateRanks = async () => {
      try {
        const strapiRes = await axios.get(`${apiUrl}/api/sellers?populate=*&pagination[limit]=100`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        const sellers = strapiRes.data.data;

        const reviewsRes = await axios.get(`${apiUrl}/api/reviews?populate=seller&pagination[limit]=500`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        const allReviews = reviewsRes.data.data;

        const gamificationSnap = await getDocs(collection(db, "user_gamification"));
        const pointsMap = {};
        gamificationSnap.forEach(doc => {
          pointsMap[doc.id] = doc.data().points || 0;
        });

        const sellersWithScores = sellers.map(seller => {
          const uid = seller.attributes.firebaseUID;
          
          const sellerReviews = allReviews.filter(r => r.attributes.seller?.data?.id === seller.id);
          const reviewCount = sellerReviews.length;
          const realRating = reviewCount > 0 
            ? (sellerReviews.reduce((sum, r) => sum + r.attributes.rating, 0) / reviewCount) 
            : 0;

          const communityPts = pointsMap[uid] || 0;
          const isVerified = seller.attributes.isVerified;

          // Score Logic
          const ratingScore = realRating * 100;
          const volumeBonus = Math.min(reviewCount * 5, 100); 
          const verificationBonus = isVerified ? 100 : 0;
          const totalScore = ratingScore + volumeBonus + communityPts + verificationBonus;

          let badge = BADGE_LEVELS[0];
          for (let i = BADGE_LEVELS.length - 1; i >= 0; i--) {
            if (communityPts >= BADGE_LEVELS[i].points) { badge = BADGE_LEVELS[i]; break; }
          }

          return { 
            ...seller, 
            realRating: realRating.toFixed(1), 
            reviewCount, 
            communityPts, 
            totalScore, 
            badge 
          };
        });

        const activeSellers = sellersWithScores.filter(s => s.totalScore > 0);
        const sortedTop10 = activeSellers.sort((a, b) => b.totalScore - a.totalScore).slice(0, 10);
        
        setTopSellers(sortedTop10);
      } catch (error) {
        console.error("Error calculating Top Experts:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAndCalculateRanks();
  }, [apiUrl, apiToken]);

  const getSafeImageUrl = (mediaField, name) => {
    if (!mediaField || !mediaField.data) return `https://ui-avatars.com/api/?name=${name}&background=26bad4&color=fff`;
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    const url = dataItem?.attributes?.url;
    return url ? (url.startsWith('http') ? url : `${apiUrl}${url}`) : `https://ui-avatars.com/api/?name=${name}&background=26bad4&color=fff`;
  };

  if (!loading && topSellers.length === 0) return null;

  return (
    <section className="top-exp-section">
      <div className="top-exp-container">
        
        <div className="top-exp-header">
          <div className="texp-title-wrapper">
            <div className="texp-icon-box"><Award size={26} color="#fff" /></div>
            <div>
              <h2>Top 10 Sellers</h2>
              <p>Real-time ranking based on trust, sales, and activity.</p>
            </div>
          </div>
          <div className="texp-swipe-hint">Swipe <ChevronRight size={16}/></div>
        </div>

        {/* 🌟 Netflix Style Slider 🌟 */}
        <div className="top-exp-slider">
          
          {loading ? (
            /* 🦴 The Skeleton (Netflix Style) 🦴 */
            Array(5).fill(0).map((_, idx) => (
              <div key={idx} className="texp-netflix-wrapper">
                <span className="texp-giant-number skel-number">{idx + 1}</span>
                <div className="texp-netflix-card skeleton-card">
                  <div className="skel-avatar-box skeleton"></div>
                  <div className="skel-info-box">
                    <div className="skel-line-long skeleton"></div>
                    <div className="skel-line-short skeleton"></div>
                    <div className="skel-line-medium skeleton"></div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            /* 🏆 The Real Data (Netflix Style) 🏆 */
            topSellers.map((expert, index) => (
              <div key={expert.id} className="texp-netflix-wrapper">
                
                {/* The Giant Number (Overlapping) */}
                <span className="texp-giant-number">{index + 1}</span>
                
                {/* The Actual Card */}
                <Link to={`/seller/${expert.id}`} className="texp-netflix-card">
                  
                  <div className="texp-avatar-area">
                    <img src={getSafeImageUrl(expert.attributes.avatar, expert.attributes.fullName)} alt={expert.attributes.fullName} />
                    {expert.attributes.isVerified && (
                      <div className="texp-verified-badge"><ShieldCheck size={14} color="#fff" fill="#26bad4"/></div>
                    )}
                  </div>

                  <div className="texp-card-info">
                    <h3 className="texp-name">{expert.attributes.fullName}</h3>
                    
                    <div className="texp-stats-row">
                      <div className="texp-stat" title="Real Rating from Buyers">
                        <Star size={14} fill="#f59e0b" color="#f59e0b" />
                        <span>{expert.realRating}</span>
                      </div>
                      <div className="texp-divider"></div>
                      <div className="texp-stat" title={expert.badge.name}>
                        <span className="texp-badge-icon">{expert.badge.icon}</span>
                      </div>
                    </div>

                    <span className="texp-view-link">View </span>
                  </div>

                </Link>
              </div>
            ))
          )}

        </div>
      </div>
    </section>
  );
};

export default TopExperts;