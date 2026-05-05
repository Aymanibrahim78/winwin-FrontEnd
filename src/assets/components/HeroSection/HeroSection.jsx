import './HeroSection.css';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, ShieldCheck, Star, Zap } from 'lucide-react';

const HeroSection = () => {
  return (
    <section className="premium-hero-section">
      
      {/* 🌟 1. Background Ambient Glow 🌟 */}
      <div className="hero-ambient-glow glow-1"></div>
      <div className="hero-ambient-glow glow-2"></div>

      <div className="hero-main-container">
        
        {/* 🌟 2. Left Content (Text & CTA) 🌟 */}
        <div className="hero-text-content animate-slide-up">
          
          <div className="hero-pill-badge">
            <div className="pulse-dot"></div>
            <span>The #1 Marketplace in Egypt</span>
          </div>

          <h1 className="hero-headline">
            Trade Smarter.<br />
            Win Bigger with<br />
            <span className="text-gradient">WinWin</span>
          </h1>

          <p className="hero-subtext">
            Turn your unused items into cash, or find incredible deals on things you love. 
            Safe, fast, and driven by smart technology.
          </p>

          <div className="hero-action-group">
            <Link to="/market" className="hero-btn-primary">
              Explore Deals <ArrowRight size={20} />
            </Link>
            <Link to="/sell" className="hero-btn-secondary">
              <Zap size={20} color="#26bad4" /> Start Selling
            </Link>
          </div>

          {/* Trust Indicator */}
          <div className="hero-trust-indicator">
            <div className="avatars-group">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80" alt="User" />
              <img src="https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=100&q=80" alt="User" />
              <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=100&q=80" alt="User" />
              <div className="avatar-more">9k+</div>
            </div>
            <div className="trust-text">
              <div className="stars"><Star size={14}/><Star size={14}/><Star size={14}/><Star size={14}/><Star size={14}/></div>
              <span>Trusted by 10,000+ users</span>
            </div>
          </div>
        </div>

        {/* 🌟 3. Right Content (Floating Glassmorphism Visuals) 🌟 */}
        <div className="hero-visual-content">
          
          <div className="glass-composition">
            {/* Center Main Card */}
            <div className="glass-card main-card float-animation-1">
              <div className="card-badge"><Sparkles size={14}/> Top Deal</div>
              <img src="https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80" alt="Laptop" className="card-img" />
              <div className="card-info">
                <h4>Dell XPS 13 Pro</h4>
                <div className="card-price">
                  <span>15,000</span> <small>EGP</small>
                </div>
              </div>
            </div>

            {/* Top Right Mini Card */}
            <div className="glass-card mini-card top-right float-animation-2">
              <img src="https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=300&q=80" alt="iPhone" />
              <div className="mini-info">
                <h5>iPhone 13</h5>
                <span>Like New</span>
              </div>
            </div>

            {/* Bottom Left Mini Card */}
            <div className="glass-card mini-card bottom-left float-animation-3">
              <div className="verified-bubble">
                <ShieldCheck size={18} color="#26bad4" />
                <span>Verified Seller</span>
              </div>
            </div>
            
            {/* Decorative Elements */}
            <div className="decor-circle"></div>
          </div>

        </div>

      </div>
    </section>
  );
};

export default HeroSection;