import './NotFound.css';
import { useNavigate } from 'react-router-dom';
import { Home, ShoppingBag, PackageOpen } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="nf-wrapper">
      <div className="nf-container">
        
        {/* 🌟 الجزء البصري للـ 404 🌟 */}
        <div className="nf-visual">
          <h1 className="nf-404-text">404</h1>
          <div className="nf-icon-wrapper">
            <PackageOpen size={70} strokeWidth={1.5} />
          </div>
        </div>

        {/* 🌟 النصوص 🌟 */}
        <div className="nf-content">
          <h2>Looks like this page got lost in transit!</h2>
          <p>
            We searched everywhere, but the page you are looking for might have been removed, 
            had its name changed, or is temporarily unavailable in our marketplace.
          </p>
        </div>

        {/* 🌟 الزراير 🌟 */}
        <div className="nf-actions">
          <button className="nf-btn-primary" onClick={() => navigate('/home')}>
            <Home size={18} /> Back to Home
          </button>
          <button className="nf-btn-secondary" onClick={() => navigate('/market')}>
            <ShoppingBag size={18} /> Browse Market
          </button>
        </div>

      </div>
    </div>
  );
};

export default NotFound;