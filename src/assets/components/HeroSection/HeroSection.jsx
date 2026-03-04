import './HeroSection.css'; // استدعاء ملف الـ CSS
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="hero-section">
      
      {/* 1. الخلفية (Blobs) */}
      <div className="hero-blob blob-teal"></div>
      <div className="hero-blob blob-blue"></div>

      <div className="hero-container">
        
        {/* 2. الجزء النصي (Left Side) */}
        <div className="hero-content">
            
            {/* البادج */}
            <div className="hero-badge">
              <Sparkles size={16} />
              <span>The Smartest Way to Trade</span>
            </div>

            {/* العنوان */}
            <h1 className="hero-title">
              Be Smart, Win Big with
              <span className="highlight-text">WinWin Deal</span>
            </h1>

            {/* الوصف */}
            <p className="hero-description">
              Sell what you don't need, buy what you love at a bargain. 
              Secure, fast, and full of opportunities. Don't miss the next deal!
            </p>

            {/* الأزرار */}
            <div className="hero-buttons">
              <Link to="/market" className="btn-primary-gradient">
                Explore Market
                <ArrowRight size={20} />
              </Link>
              <Link to="/sell" className="btn-secondary-outline">
                Start Selling
              </Link>
            </div>
        </div>

        {/* 3. الجزء البصري (Right Side - Animation) */}
        <div className="hero-visuals">
            {/* الدائرة الخلفية */}
            <div className="pulsing-circle"></div>

            {/* الصور الطائرة (لاحظ استخدام style عشان نحدد زاوية الدوران لكل صورة) */}
            <img 
              src="https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?auto=format&fit=crop&w=500" 
              alt="Laptop" 
              className="floating-card float-1"
              style={{'--rotation': '-6deg'}} 
            />

            <img 
              src="https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=500" 
              alt="iPhone" 
              className="floating-card float-2"
              style={{'--rotation': '12deg'}}
            />

            <img 
              src="https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=500" 
              alt="PS5" 
              className="floating-card float-3"
              style={{'--rotation': '-15deg'}}
            />
        </div>

      </div>
    </section>
  );
};

export default HeroSection;