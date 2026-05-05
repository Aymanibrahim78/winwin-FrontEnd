import './Shipping.css';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Truck, Clock, MapPin, ExternalLink, 
  ShieldCheck, PackageOpen, ChevronRight, Zap
} from 'lucide-react';

// داتا ثابتة لأشهر شركات الشحن في مصر
const shippingPartners = [
  { 
    id: 1, name: "Bosta (بوسطة)", logo: "B", color: "#E30613", 
    desc: "The leading next-day delivery service in Egypt with real-time tracking.", 
    time: "24-48 Hours", area: "All Governorates", link: "https://bosta.co" 
  },
  { 
    id: 2, name: "Mylerz (مايلرز)", logo: "M", color: "#0054A6", 
    desc: "Fast and reliable e-commerce fulfillment with same-day delivery options.", 
    time: "Same/Next Day", area: "Major Cities", link: "https://www.mylerz.com" 
  },
  { 
    id: 3, name: "Aramex", logo: "A", color: "#D2282A", 
    desc: "Global logistics provider offering secure local and international shipping.", 
    time: "2-3 Days", area: "Global & Local", link: "https://www.aramex.com" 
  },
  { 
    id: 4, name: "R2S Logistics", logo: "R", color: "#231F20", 
    desc: "Specialized in e-commerce logistics, warehousing, and last-mile delivery.", 
    time: "24-72 Hours", area: "All Governorates", link: "https://r2slogistics.com" 
  },
  { 
    id: 5, name: "Sprint (سبرينت)", logo: "S", color: "#F58220", 
    desc: "Agile delivery solutions tailored for small and medium businesses.", 
    time: "24-48 Hours", area: "Cairo, Giza, Alex", link: "https://sprint-eg.com" 
  },
  { 
    id: 6, name: "Voo Delivery", logo: "V", color: "#6C2BD9", 
    desc: "On-demand hyper-local delivery network connecting sellers to couriers instantly.", 
    time: "2-4 Hours", area: "Cairo & Giza", link: "https://voo.delivery" 
  },
];

const Shipping = () => {
  const [loading, setLoading] = useState(true);

  // سيموليشن للتحميل عشان نعرض السكيلتون وندي شكل احترافي
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000);
    window.scrollTo(0, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="shp-wrapper">
      
      {/* 🌟 HERO SECTION 🌟 */}
      <div className="shp-hero">
        <div className="shp-container">
          <div className="shp-hero-content">
            <div className="shp-badge"><ShieldCheck size={18} /> Trusted Partners</div>
            <h1>Our Shipping Partners</h1>
            <p>We connect you with Egypt's most reliable couriers to ensure your products reach their destination safely, quickly, and affordably.</p>
          </div>
        </div>
        {/* أشكال تجميلية في الخلفية */}
        <div className="shp-bg-shape shape-1"></div>
        <div className="shp-bg-shape shape-2"></div>
      </div>

      <div className="shp-container">
        
        {/* 🌟 BREADCRUMB 🌟 */}
        <nav className="shp-breadcrumb">
          <Link to="/">Home</Link> <ChevronRight size={14}/>
          <span className="active">Shipping Partners</span>
        </nav>

        {/* 🌟 INFO BANNER 🌟 */}
        <div className="shp-info-banner">
          <div className="shp-info-icon"><PackageOpen size={28} color="#26bad4" /></div>
          <div className="shp-info-text">
            <h3>How shipping works on WinWin?</h3>
            <p>Sellers are responsible for choosing their preferred shipping partner. You can agree with the buyer on the shipping method and cost via our secure chat before closing the deal.</p>
          </div>
        </div>

        {/* 🌟 COMPANIES GRID 🌟 */}
        <div className="shp-grid">
          {loading ? (
            // Skeleton Loader
            Array(6).fill(0).map((_, idx) => (
              <div key={idx} className="shp-card skel-card">
                <div className="shp-card-header">
                  <div className="skel-logo skeleton"></div>
                  <div className="skel-title-box">
                    <div className="skel-line skeleton" style={{width: '70%', height: '18px', marginBottom: '8px'}}></div>
                    <div className="skel-line skeleton" style={{width: '40%', height: '14px'}}></div>
                  </div>
                </div>
                <div className="skel-line skeleton" style={{width: '100%', height: '14px', marginBottom: '8px', marginTop: '15px'}}></div>
                <div className="skel-line skeleton" style={{width: '80%', height: '14px', marginBottom: '25px'}}></div>
                
                <div className="shp-features-grid">
                  <div className="skel-line skeleton" style={{height: '30px', borderRadius: '8px'}}></div>
                  <div className="skel-line skeleton" style={{height: '30px', borderRadius: '8px'}}></div>
                </div>
                <div className="skel-line skeleton" style={{height: '45px', borderRadius: '12px', marginTop: '20px'}}></div>
              </div>
            ))
          ) : (
            // Real Data Cards
            shippingPartners.map(partner => (
              <div key={partner.id} className="shp-card">
                
                <div className="shp-card-header">
                  <div className="shp-logo" style={{ backgroundColor: `${partner.color}15`, color: partner.color, border: `1px solid ${partner.color}30` }}>
                    {partner.logo}
                  </div>
                  <div className="shp-title-box">
                    <h3>{partner.name}</h3>
                    <span className="shp-status"><Zap size={12} fill="#10b981" color="#10b981"/> Active Partner</span>
                  </div>
                </div>

                <p className="shp-desc">{partner.desc}</p>

                <div className="shp-features-grid">
                  <div className="shp-feature">
                    <Clock size={16} color="#64748b" />
                    <span>{partner.time}</span>
                  </div>
                  <div className="shp-feature">
                    <MapPin size={16} color="#64748b" />
                    <span>{partner.area}</span>
                  </div>
                </div>

                <a href={partner.link} target="_blank" rel="noreferrer" className="shp-visit-btn" style={{ '--hover-color': partner.color }}>
                  Visit Website <ExternalLink size={18} />
                </a>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};

export default Shipping;