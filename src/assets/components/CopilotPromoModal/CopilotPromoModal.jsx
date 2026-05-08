import './CopilotPromoModal.css';
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bot, Sparkles, ArrowRight, X, Tag, Wrench, Zap } from 'lucide-react';

const CopilotPromoModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // 🌟 لو اليوزر فاتح صفحة الكوبايلوت أصلاً، المودل مش هيظهر 🌟
    if (location.pathname === '/copilot') {
      setIsOpen(false);
      return;
    }

    // المودل هيظهر بعد ثانيتين من فتح الموقع أو عمل ريفريش (بدون أي حفظ في المتصفح)
    const timer = setTimeout(() => {
      setIsOpen(true);
    }, 2000);
    
    return () => clearTimeout(timer);
  }, [location.pathname]);

  // 🌟 مسحنا اللوكل ستوريدج من هنا تماماً 🌟
  const closeModal = () => {
    setIsOpen(false);
  };

  const handleTryItNow = () => {
    setIsOpen(false);
    navigate('/copilot');
  };

  if (!isOpen) return null;

  return (
    <div className="promo-modal-overlay">
      <div className="promo-modal-content">
        
        {/* زرار الإغلاق */}
        <button className="promo-close-btn" onClick={closeModal}>
          <X size={20} />
        </button>

        {/* الجزء البصري للذكاء الاصطناعي */}
        <div className="promo-visual">
          <div className="promo-orb">
            <Bot size={45} color="white" />
            <div className="promo-sparkle s1"><Sparkles size={16} color="#00B4D8"/></div>
            <div className="promo-sparkle s2"><Sparkles size={20} color="#6366f1"/></div>
          </div>
        </div>

        {/* النصوص التسويقية */}
        <div className="promo-text">
          <div className="promo-badge">NEW FEATURE</div>
          <h2>Meet WinWin Copilot</h2>
          <p>Your personal AI assistant is here! Upload photos or ask questions to boost your business.</p>
        </div>

        {/* المميزات السريعة */}
        <div className="promo-features">
          <div className="p-feat-item">
            <Tag size={18} color="#00B4D8" />
            <span>Estimate market prices instantly.</span>
          </div>
          <div className="p-feat-item">
            <Wrench size={18} color="#10b981" />
            <span>Diagnose issues from photos.</span>
          </div>
          <div className="p-feat-item">
            <Zap size={18} color="#f59e0b" />
            <span>Write catchy product ads.</span>
          </div>
        </div>

        {/* زراير الأكشن */}
        <div className="promo-actions">
          <button className="promo-btn-primary" onClick={handleTryItNow}>
            Try Copilot Now <ArrowRight size={18} />
          </button>
          <button className="promo-btn-secondary" onClick={closeModal}>
            Maybe Later
          </button>
        </div>

      </div>
    </div>
  );
};

export default CopilotPromoModal;