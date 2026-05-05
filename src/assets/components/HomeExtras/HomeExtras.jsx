import './HomeExtras.css';
import { Link } from 'react-router-dom';
import { 
  UserPlus, 
  PackagePlus, 
  DollarSign, 
  ArrowRight,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext'; 

const HomeExtras = () => {
  const { currentUser } = useAuth();

  return (
    <div className="home-extras-wrapper">
      
      {/* =========================================
          🌟 1. HOW IT WORKS SECTION 🌟
          ========================================= */}
      <section className="hx-how-section">
        <div className="hx-container">
          <div className="hx-header">
            <h2>How WinWin Works</h2>
            <p>Your journey to buy or sell is just 3 simple steps away.</p>
          </div>

          <div className="hx-steps-grid">
            <div className="hx-connecting-line"></div>

            <div className="hx-step-card">
              <div className="hx-step-icon">
                <UserPlus size={32} color="#26bad4" />
                <span className="hx-step-num">1</span>
              </div>
              <h3>Create Account</h3>
              <p>Sign up in seconds and complete your profile to get verified.</p>
            </div>

            <div className="hx-step-card">
              <div className="hx-step-icon">
                <PackagePlus size={32} color="#26bad4" />
                <span className="hx-step-num">2</span>
              </div>
              <h3>Post an Ad</h3>
              <p>Add clear photos, a catchy title, and a fair price for your item.</p>
            </div>

            <div className="hx-step-card">
              <div className="hx-step-icon">
                <DollarSign size={32} color="#26bad4" />
                <span className="hx-step-num">3</span>
              </div>
              <h3>Sell & Earn</h3>
              <p>Chat securely with buyers, agree on a deal, and make cash.</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================
          🌟 2. CALL TO ACTION (CTA) - ANIMATED 🌟
          ========================================= */}
      {!currentUser && (
        <section className="hx-cta-section">
          <div className="hx-container">
            {/* الكارت اللي واخد الأنيميشن الاحترافي */}
            <div className="hx-cta-animated-card">
              
              <div className="hx-cta-glass-content">
                <div className="hx-cta-badge">
                  <Sparkles size={16} /> Join the Magic
                </div>
                <h2>Ready to join the community?</h2>
                <p>Thousands of items are waiting for you. Start buying and selling today with zero hidden fees!</p>
                
                <Link to="/register" className="hx-cta-btn-shine">
                  <span>Create Free Account</span>
                  <ArrowRight size={20} />
                </Link>
              </div>

              {/* أشكال تجميلية طايرة في الخلفية */}
              <div className="hx-blob hx-blob-1"></div>
              <div className="hx-blob hx-blob-2"></div>
            </div>
          </div>
        </section>
      )}

    </div>
  );
};

export default HomeExtras;