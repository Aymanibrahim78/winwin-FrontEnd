import './NotFound.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Rocket, Satellite } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // 🌟 دالة الـ Parallax Effect (حركة الـ 404 مع الماوس) 🌟
  const handleMouseMove = (e) => {
    // حساب المنتصف عشان الحركة تكون متوازنة
    const xAxis = (window.innerWidth / 2 - e.pageX) / 25;
    const yAxis = (window.innerHeight / 2 - e.pageY) / 25;
    setMousePos({ x: xAxis, y: yAxis });
  };

  useEffect(() => {
    // إخفاء الـ Scrollbar في الصفحة دي بالذات عشان تدي إحساس إنها شاشة سينما
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'auto'; // نرجعه تاني لما يخرج منها
    };
  }, []);

  return (
    <div className="nf-wrapper" onMouseMove={handleMouseMove}>
      
      {/* 🌌 Animated Background Particles 🌌 */}
      <div className="nf-particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="nf-particle"></div>
        ))}
      </div>

      <div className="nf-container">
        {/* 🚀 Floating Elements */}
        <div className="nf-floating-icon left"><Satellite size={40} color="#00B4D8" opacity={0.5}/></div>
        <div className="nf-floating-icon right"><Rocket size={50} color="#6366f1" opacity={0.5}/></div>

        <div className="nf-content">
          {/* رقم الـ 404 التفاعلي */}
          <h1 
            className="nf-glitch-text"
            style={{ 
              transform: `translate(${mousePos.x}px, ${mousePos.y}px)`,
              textShadow: `${-mousePos.x}px ${-mousePos.y}px 20px rgba(0, 180, 216, 0.4)`
            }}
          >
            404
          </h1>
          
          <div className="nf-glass-card">
            <h2>Oops! Lost in Space 🌌</h2>
            <p>
              The page you are looking for has drifted into the unknown universe. 
              It might have been moved, deleted, or perhaps it never existed at all!
            </p>
            
            <div className="nf-actions">
              {/* زرار العودة للخلف (بيشوف الهيستوري بتاع المتصفح ويرجعه خطوة) */}
              <button className="nf-btn-secondary" onClick={() => navigate(-1)}>
                <ArrowLeft size={20} /> Go Back
              </button>
              
              {/* زرار الرئيسية */}
              <button className="nf-btn-primary" onClick={() => navigate('/')}>
                <Home size={20} /> Back to Earth
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;