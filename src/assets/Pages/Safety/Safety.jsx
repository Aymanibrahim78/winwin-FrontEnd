import './Safety.css';
import { useEffect } from 'react';
import { Link } from 'react-router-dom'; // 🌟 ضفنا الـ Link عشان يودي لصفحة اتصل بنا
import { 
  ShieldCheck, HeartHandshake, MapPin, Eye, 
  CreditCard, MessageCircle, AlertOctagon, 
  ThumbsUp, UserCheck 
} from 'lucide-react';

const Safety = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // 🌟 6 نصائح ذهبية باللغة الإنجليزية 🌟
  const safetyTips = [
    {
      id: 1,
      icon: MapPin,
      title: "Meet in Public Places",
      desc: "Always choose a busy, well-lit public location like a cafe, mall, or metro station for exchanges. Your personal safety is worth more than any deal.",
    },
    {
      id: 2,
      icon: Eye,
      title: "Inspect Before You Pay",
      desc: "Never transfer money in advance. Wait until you hold the item in your hands and verify it matches the description perfectly before paying.",
    },
    {
      id: 3,
      icon: MessageCircle,
      title: "Keep It on WinWin",
      desc: "Chat exclusively through our platform. It protects your privacy and gives us a clear record to help you if any dispute arises.",
    },
    {
      id: 4,
      icon: CreditCard,
      title: "Guard Your Data",
      desc: "Your passwords, banking details, and national ID are yours alone. Never share them with anyone claiming to need 'verification'.",
    },
    {
      id: 5,
      icon: ThumbsUp,
      title: "Trust Your Instincts",
      desc: "If a deal feels 'too good to be true' or a buyer is rushing you into a quick decision, step back. Scammers rely on urgency.",
    },
    {
      id: 6,
      icon: UserCheck,
      title: "Check Profiles & Reviews",
      desc: "Take a moment to review the seller's profile, their past ratings, and how long they've been with us. A little research goes a long way.",
    }
  ];

  return (
    <div className="safety-wrapper">
      
      {/* 🌟 Hero Section 🌟 */}
      <section className="safety-hero">
        <div className="safety-hero-content">
          <div className="pulsing-shield">
            <HeartHandshake size={60} color="#26bad4" strokeWidth={1.5} />
          </div>
          <h1>We've Got <span className="text-cyan">Your Back</span></h1>
          <p>
            At WinWin, we don't just connect buyers and sellers; we build a community based on trust. 
            Here are some heartfelt tips to ensure your trading experience is secure, smooth, and worry-free.
          </p>
        </div>
        <div className="bg-shape shape-1"></div>
        <div className="bg-shape shape-2"></div>
      </section>

      {/* 🌟 Tips Grid 🌟 */}
      <section className="safety-tips-section">
        <div className="tips-container">
          {safetyTips.map((tip, index) => {
            const Icon = tip.icon;
            return (
              <div key={tip.id} className="tip-card" style={{ animationDelay: `${index * 0.15}s` }}>
                <div className="tip-icon-wrapper">
                  <Icon size={32} />
                </div>
                <h3>{tip.title}</h3>
                <p>{tip.desc}</p>
                <div className="card-border-glow"></div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 🌟 Report / Contact Section 🌟 */}
      <section className="safety-report-section">
        <div className="report-box">
          <AlertOctagon size={50} color="#ef4444" className="wobble-icon" />
          <h2>Something Feels Off?</h2>
          <p>
            If you spot a suspicious ad, encounter strange behavior, or just need some guidance, 
            don't hesitate. Our dedicated support team is available 24/7 to protect our community.
          </p>
          {/* 🌟 التوجيه لصفحة الـ Contact 🌟 */}
          <Link to="/contact" className="report-btn">
            <ShieldCheck size={20} /> Contact Support Now
          </Link>
        </div>
      </section>

    </div>
  );
};

export default Safety;