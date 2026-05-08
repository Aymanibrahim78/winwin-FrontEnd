import './LandingPage.css';
import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { 
  ArrowRight, ShieldCheck, Zap, Bot, Truck, 
  Users, Star, CheckCircle, XCircle, ChevronDown,
  TrendingUp, Sparkles, MessageSquareLock, Package, Coins, Search,
  ArrowUpRight, Play, Quote, Award, Clock, MapPin, Flame,
  RefreshCcw, BarChart3, Heart, Lock, Repeat2
} from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [activeStepTab, setActiveStepTab] = useState('sell');
  const [faqOpen, setFaqOpen] = useState(null);
  const [scrollY, setScrollY] = useState(0);
  const [counters, setCounters] = useState({ users: 0, deals: 0, cities: 0, rating: 0 });
  const statsRef = useRef(null);
  const statsAnimated = useRef(false);

  // Parallax scroll
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll reveal
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('is-visible');
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.fade-up, .fade-left, .fade-right, .scale-in').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Counter animation
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !statsAnimated.current) {
        statsAnimated.current = true;
        const targets = { users: 50000, deals: 120000, cities: 27, rating: 4.9 };
        const duration = 2000;
        const steps = 60;
        let step = 0;
        const timer = setInterval(() => {
          step++;
          const progress = step / steps;
          const ease = 1 - Math.pow(1 - progress, 3);
          setCounters({
            users: Math.round(targets.users * ease),
            deals: Math.round(targets.deals * ease),
            cities: Math.round(targets.cities * ease),
            rating: Math.round(targets.rating * ease * 10) / 10
          });
          if (step >= steps) clearInterval(timer);
        }, duration / steps);
      }
    }, { threshold: 0.3 });
    if (statsRef.current) observer.observe(statsRef.current);
    return () => observer.disconnect();
  }, []);

  const toggleFaq = (i) => setFaqOpen(faqOpen === i ? null : i);

  const faqs = [
    { q: "How much does it cost to use WinWin?", a: "Completely free to join and list. We believe in empowering the community without hidden fees or commissions." },
    { q: "How does the AI Price Estimator work?", a: "Our Gemini-powered AI analyzes your item description, compares market trends, and suggests the perfect fair price instantly in EGP." },
    { q: "Is the WinWin Fleet safe?", a: "All captains are verified users. Phone numbers are only shared after a deal is agreed, and you negotiate price upfront." },
    { q: "Can I sell, buy, and deliver at the same time?", a: "Yes! One unified account gives you full access — browse deals, list items, and earn cash as a delivery captain." },
  ];

  const steps = {
    sell: [
      { icon: <Bot size={26}/>, color: "#6366f1", bg: "#ede9fe", num: "01", title: "AI Listing", desc: "Describe your item briefly. The AI writes your title, specs, and suggests the perfect market price." },
      { icon: <MessageSquareLock size={26}/>, color: "#0ea5e9", bg: "#e0f2fe", num: "02", title: "Negotiate Securely", desc: "Receive offers from real buyers. Accept or counter-offer without exposing your phone number." },
      { icon: <Coins size={26}/>, color: "#f59e0b", bg: "#fef3c7", num: "03", title: "Close & Get Paid", desc: "Arrange delivery via the WinWin Fleet or meet in person. Cash in your hands." },
    ],
    buy: [
      { icon: <Search size={26}/>, color: "#10b981", bg: "#d1fae5", num: "01", title: "Find Great Deals", desc: "Browse thousands of verified listings with real specs, conditions, and AI-verified prices." },
      { icon: <TrendingUp size={26}/>, color: "#f59e0b", bg: "#fef3c7", num: "02", title: "Make an Offer", desc: "Send a counter-offer. Chat directly with the seller the moment they accept." },
      { icon: <Package size={26}/>, color: "#6366f1", bg: "#ede9fe", num: "03", title: "Request a Captain", desc: "Post a delivery job on WinWin Fleet, set your reward, and get it at your doorstep." },
    ],
    deliver: [
      { icon: <Truck size={26}/>, color: "#f59e0b", bg: "#fef3c7", num: "01", title: "Browse Nearby Tasks", desc: "Open the Fleet tab and find delivery jobs in your area or along your daily commute." },
      { icon: <Zap size={26}/>, color: "#6366f1", bg: "#ede9fe", num: "02", title: "Accept or Negotiate", desc: "Accept the listed price or suggest your own fee. You only get contact details once approved." },
      { icon: <CheckCircle size={26}/>, color: "#10b981", bg: "#d1fae5", num: "03", title: "Deliver & Earn", desc: "Pick up, drop off, collect your cash. No apps, no waiting — direct peer-to-peer earning." },
    ],
  };

  return (
    <div className="lp">

      {/* ── NAVBAR ── */}
      <nav className="lp-nav">
        <div className="lp-nav-inner">
          <Link to="/" className="lp-logo">
            <img src="https://i.top4top.io/p_3707p8j3x1.png" alt="WinWin" />
            <span>WinWin</span>
          </Link>
          <div className="lp-nav-links">
            <a href="#how">How it works</a>
            <a href="#features">Features</a>
            <a href="#faq">FAQ</a>
          </div>
          <div className="lp-nav-cta">
            {currentUser ? (
              <>
                <span className="lp-user-pill">
                  <span className="lp-dot"></span>
                  {currentUser.displayName || 'User'}
                </span>
                <button className="lp-btn-dark" onClick={() => navigate('/home')}>
                  Dashboard <ArrowUpRight size={16}/>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="lp-link-btn">Log in</Link>
                <button className="lp-btn-dark" onClick={() => navigate('/register')}>
                  Get started <ArrowUpRight size={16}/>
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="lp-hero">
        {/* Decorative blobs */}
        <div className="lp-blob lp-blob-1" style={{ transform: `translateY(${scrollY * 0.2}px)` }}></div>
        <div className="lp-blob lp-blob-2" style={{ transform: `translateY(${scrollY * -0.1}px)` }}></div>
        <div className="lp-blob lp-blob-3" style={{ transform: `translateY(${scrollY * 0.15}px)` }}></div>

        {/* Grid texture */}
        <div className="lp-grid-overlay"></div>

        <div className="lp-hero-inner">
          <div className="lp-hero-text fade-up">
            <div className="lp-hero-eyebrow">
              <span className="lp-live-badge">
                <span className="lp-ping"></span>
                <span className="lp-ping-dot"></span>
                Live Now
              </span>
              <span className="lp-eyebrow-text">Egypt's smartest marketplace</span>
            </div>

            <h1 className="lp-hero-h1">
              Buy. Sell.<br/>
              <span className="lp-hero-accent">Win.</span>
            </h1>

            <p className="lp-hero-p">
              The marketplace powered by AI — with fair price estimates, 
              community delivery, and zero hidden fees.
            </p>

            <div className="lp-hero-actions">
              {currentUser ? (
                <button className="lp-cta-main" onClick={() => navigate('/home')}>
                  Enter Marketplace
                  <span className="lp-cta-arrow"><ArrowRight size={20}/></span>
                </button>
              ) : (
                <>
                  <button className="lp-cta-main" onClick={() => navigate('/register')}>
                    Start for free
                    <span className="lp-cta-arrow"><ArrowRight size={20}/></span>
                  </button>
                  <button className="lp-cta-ghost" onClick={() => navigate('/market')}>
                    Browse listings
                  </button>
                </>
              )}
            </div>

            <div className="lp-hero-social-proof">
              <div className="lp-avatars">
                <div className="lp-av" style={{background:'#fde68a', color:'#92400e'}}>A</div>
                <div className="lp-av" style={{background:'#bfdbfe', color:'#1d4ed8'}}>S</div>
                <div className="lp-av" style={{background:'#d1fae5', color:'#065f46'}}>M</div>
                <div className="lp-av" style={{background:'#fce7f3', color:'#9d174d'}}>O</div>
              </div>
              <div className="lp-sp-text">
                <div className="lp-stars-row">
                  {[...Array(5)].map((_, i) => <Star key={i} size={13} fill="#f59e0b" color="#f59e0b"/>)}
                </div>
                <span>Trusted by <strong>50,000+</strong> users across Egypt</span>
              </div>
            </div>
          </div>

          {/* Hero visual — product cards mockup */}
          <div className="lp-hero-visual fade-right">
            <div className="lp-mockup-wrap">
              {/* Main card */}
              <div className="lp-mock-card lp-mock-main">
                <div className="lp-mock-img">
                  <Package size={36} color="#94a3b8"/>
                </div>
                <div className="lp-mock-info">
                  <div className="lp-mock-category">Electronics</div>
                  <div className="lp-mock-title">iPhone 14 Pro Max — 256GB</div>
                  <div className="lp-mock-price">38,500 <span>EGP</span></div>
                  <div className="lp-mock-meta">
                    <span><MapPin size={11}/> Cairo</span>
                    <span className="lp-verified-pill"><ShieldCheck size={11}/> Verified</span>
                  </div>
                </div>
              </div>

              {/* Floating AI badge */}
              <div className="lp-float lp-float-ai">
                <div className="lp-float-icon" style={{background:'#ede9fe'}}>
                  <Bot size={18} color="#6366f1"/>
                </div>
                <div>
                  <div className="lp-float-label">AI Price Check</div>
                  <div className="lp-float-val">Fair price ✓</div>
                </div>
              </div>

              {/* Floating delivery badge */}
              <div className="lp-float lp-float-fleet">
                <div className="lp-float-icon" style={{background:'#fef3c7'}}>
                  <Truck size={18} color="#f59e0b"/>
                </div>
                <div>
                  <div className="lp-float-label">Fleet Captain</div>
                  <div className="lp-float-val">On the way 🚗</div>
                </div>
              </div>

              {/* Floating offer badge */}
              <div className="lp-float lp-float-offer">
                <div className="lp-float-icon" style={{background:'#d1fae5'}}>
                  <TrendingUp size={18} color="#10b981"/>
                </div>
                <div>
                  <div className="lp-float-label">New Offer</div>
                  <div className="lp-float-val">37,000 EGP</div>
                </div>
              </div>

              {/* Decorative dots */}
              <div className="lp-mock-dots"></div>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="lp-scroll-hint">
          <span>Scroll to explore</span>
          <div className="lp-scroll-line"></div>
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="lp-marquee-belt">
        <div className="lp-marquee-track">
          {[...Array(3)].map((_, rep) => (
            <div className="lp-marquee-row" key={rep}>
              {['50K+ Active Users','Zero Hidden Fees','AI Price Estimator','Crowd Delivery Fleet','Verified Sellers Only','Free to List','Community Powered'].map((t, i) => (
                <span key={i} className="lp-marquee-item">
                  <span className="lp-marquee-dot"></span>
                  {t}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── STATS ── */}
      <section className="lp-stats" ref={statsRef}>
        <div className="lp-stats-inner">
          <div className="lp-stat-item scale-in">
            <div className="lp-stat-num">{counters.users >= 1000 ? `${(counters.users/1000).toFixed(0)}K+` : counters.users}</div>
            <div className="lp-stat-label">Active Users</div>
            <div className="lp-stat-sub">Across Egypt</div>
          </div>
          <div className="lp-stat-divider"></div>
          <div className="lp-stat-item scale-in" style={{animationDelay:'0.1s'}}>
            <div className="lp-stat-num">{counters.deals >= 1000 ? `${(counters.deals/1000).toFixed(0)}K+` : counters.deals}</div>
            <div className="lp-stat-label">Deals Closed</div>
            <div className="lp-stat-sub">And counting</div>
          </div>
          <div className="lp-stat-divider"></div>
          <div className="lp-stat-item scale-in" style={{animationDelay:'0.2s'}}>
            <div className="lp-stat-num">{counters.cities}</div>
            <div className="lp-stat-label">Governorates</div>
            <div className="lp-stat-sub">Covered nationwide</div>
          </div>
          <div className="lp-stat-divider"></div>
          <div className="lp-stat-item scale-in" style={{animationDelay:'0.3s'}}>
            <div className="lp-stat-num">{counters.rating}★</div>
            <div className="lp-stat-label">Average Rating</div>
            <div className="lp-stat-sub">From real reviews</div>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="lp-hiw" id="how">
        <div className="lp-container">
          <div className="lp-section-label fade-up">HOW IT WORKS</div>
          <h2 className="lp-section-h2 fade-up">One platform. <em>Three ways to win.</em></h2>
          <p className="lp-section-p fade-up">Choose your role — the platform adapts to you.</p>

          <div className="lp-hiw-tabs fade-up">
            {[
              { key: 'sell', icon: <BarChart3 size={16}/>, label: 'Selling' },
              { key: 'buy', icon: <ShieldCheck size={16}/>, label: 'Buying' },
              { key: 'deliver', icon: <Truck size={16}/>, label: 'Delivering' },
            ].map(tab => (
              <button
                key={tab.key}
                className={`lp-tab ${activeStepTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveStepTab(tab.key)}
              >
                {tab.icon} {tab.label}
              </button>
            ))}
          </div>

          <div className="lp-steps">
            {steps[activeStepTab].map((step, i) => (
              <div className="lp-step-card fade-up" key={i} style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="lp-step-num">{step.num}</div>
                <div className="lp-step-icon-wrap" style={{ background: step.bg }}>
                  <span style={{ color: step.color }}>{step.icon}</span>
                </div>
                <h3 className="lp-step-title">{step.title}</h3>
                <p className="lp-step-desc">{step.desc}</p>
                {i < 2 && <div className="lp-step-connector"><ArrowRight size={18}/></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES BENTO ── */}
      <section className="lp-features" id="features">
        <div className="lp-container">
          <div className="lp-section-label fade-up">FEATURES</div>
          <h2 className="lp-section-h2 fade-up">Everything you need.<br/><em>Nothing you don't.</em></h2>

          <div className="lp-bento">

            {/* Big AI card */}
            <div className="lp-bento-card lp-bento-ai fade-up">
              <div className="lp-bento-tag" style={{background:'#ede9fe', color:'#6366f1'}}>
                <Sparkles size={13}/> AI-Powered
              </div>
              <div className="lp-bento-icon" style={{background:'#6366f1'}}>
                <Bot size={28} color="white"/>
              </div>
              <h3>Smart Price Estimator</h3>
              <p>Describe your item. Our Gemini AI analyzes real market data and suggests the exact fair price in seconds — no more guessing.</p>
              <div className="lp-ai-demo">
                <div className="lp-ai-input">
                  <Search size={14} color="#94a3b8"/>
                  <span>iPhone 13 Pro Max, 256GB, good condition...</span>
                </div>
                <div className="lp-ai-output">
                  <Bot size={14} color="#6366f1"/>
                  <div>
                    <div className="lp-ai-out-label">AI Suggested Price</div>
                    <div className="lp-ai-out-price">28,500 <small>EGP</small></div>
                  </div>
                  <CheckCircle size={18} color="#10b981"/>
                </div>
              </div>
            </div>

            {/* Fleet card */}
            <div className="lp-bento-card lp-bento-fleet fade-up" style={{animationDelay:'0.1s'}}>
              <div className="lp-bento-tag" style={{background:'#fef3c7', color:'#b45309'}}>
                <Truck size={13}/> Delivery
              </div>
              <div className="lp-bento-icon" style={{background:'#f59e0b'}}>
                <Truck size={28} color="white"/>
              </div>
              <h3>WinWin Fleet</h3>
              <p>Community-powered delivery. Post a task, set your price, and a verified captain nearby picks it up.</p>
              <div className="lp-fleet-demo">
                <div className="lp-fleet-route">
                  <div className="lp-route-dot from"></div>
                  <div className="lp-route-line"></div>
                  <div className="lp-route-dot to"></div>
                </div>
                <div className="lp-fleet-labels">
                  <span>Maadi</span>
                  <span>Nasr City</span>
                </div>
                <div className="lp-fleet-captain">
                  <div className="lp-captain-av">M</div>
                  <div>
                    <div style={{fontWeight:700, fontSize:'0.82rem'}}>Capt. Mohamed</div>
                    <div style={{color:'#f59e0b', fontSize:'0.75rem', fontWeight:600}}>★ 4.9 · En route</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Secure chat card */}
            <div className="lp-bento-card lp-bento-chat fade-up" style={{animationDelay:'0.15s'}}>
              <div className="lp-bento-tag" style={{background:'#d1fae5', color:'#059669'}}>
                <Lock size={13}/> Secure
              </div>
              <div className="lp-bento-icon" style={{background:'#10b981'}}>
                <MessageSquareLock size={28} color="white"/>
              </div>
              <h3>Private Negotiation</h3>
              <p>Chat and negotiate without revealing your phone number until you're ready.</p>
            </div>

            {/* Community card */}
            <div className="lp-bento-card lp-bento-community fade-up" style={{animationDelay:'0.2s'}}>
              <div className="lp-bento-tag" style={{background:'#fce7f3', color:'#9d174d'}}>
                <Users size={13}/> Community
              </div>
              <div className="lp-bento-icon" style={{background:'#ec4899'}}>
                <Users size={28} color="white"/>
              </div>
              <h3>Trusted Community</h3>
              <p>Verified badges, trust scores, and real seller reviews — know who you're dealing with.</p>
            </div>

            {/* Free card */}
            <div className="lp-bento-card lp-bento-free fade-up" style={{animationDelay:'0.25s'}}>
              <div className="lp-bento-icon" style={{background:'#0ea5e9'}}>
                <Zap size={28} color="white"/>
              </div>
              <h3>100% Free</h3>
              <p>No listing fees. No commissions. No hidden charges. Ever.</p>
              <div className="lp-free-badge">₀ EGP fees</div>
            </div>

          </div>
        </div>
      </section>

      {/* ── COMPARISON ── */}
      <section className="lp-versus">
        <div className="lp-container">
          <div className="lp-section-label fade-up">WHY WINWIN</div>
          <h2 className="lp-section-h2 fade-up">The old way vs. <em>the smart way.</em></h2>

          <div className="lp-versus-grid fade-up">
            <div className="lp-vs-col lp-vs-bad">
              <div className="lp-vs-header bad">
                <XCircle size={22}/> Traditional Markets
              </div>
              <ul>
                {[
                  'Unrealistic, inflated prices',
                  'No way to verify the seller',
                  'You arrange delivery yourself',
                  'Price negotiations via WhatsApp chaos',
                  'No buyer or seller protection',
                ].map((t, i) => (
                  <li key={i}>
                    <span className="lp-vs-x"><XCircle size={16}/></span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lp-vs-divider">
              <div className="lp-vs-vs">VS</div>
            </div>

            <div className="lp-vs-col lp-vs-good">
              <div className="lp-vs-header good">
                <CheckCircle size={22}/> WinWin Platform
              </div>
              <ul>
                {[
                  'AI estimates the exact fair price',
                  'Every seller is verified with a trust score',
                  'Built-in crowd delivery via WinWin Fleet',
                  'Structured in-app negotiation system',
                  'Community reviews & dispute awareness',
                ].map((t, i) => (
                  <li key={i}>
                    <span className="lp-vs-check"><CheckCircle size={16}/></span>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="lp-testi">
        <div className="lp-container">
          <div className="lp-section-label fade-up">TESTIMONIALS</div>
          <h2 className="lp-section-h2 fade-up">Real people. <em>Real wins.</em></h2>

          <div className="lp-testi-grid">
            {[
              { name: 'Ahmed S.', role: 'Software Engineer', init: 'A', color: '#6366f1', bg: '#ede9fe', text: 'The AI pricing saved me so much time. I sold my laptop in 2 hours because the price matched the market perfectly. Would never go back to guessing.' },
              { name: 'Omar T.', role: 'WinWin Fleet Captain', init: 'O', color: '#f59e0b', bg: '#fef3c7', text: "I pick up packages on my way to work every day. My gas money is always covered. It's the smartest side income I've ever had." },
              { name: 'Sarah M.', role: 'Regular Buyer', init: 'S', color: '#10b981', bg: '#d1fae5', text: 'Finally a marketplace that feels safe. The verified badges and community posts make a huge difference in trust. I feel confident buying here.' },
            ].map((t, i) => (
              <div className="lp-testi-card fade-up" key={i} style={{animationDelay:`${i*0.1}s`}}>
                <div className="lp-testi-quote"><Quote size={20}/></div>
                <p>"{t.text}"</p>
                <div className="lp-testi-footer">
                  <div className="lp-testi-av" style={{ background: t.bg, color: t.color }}>{t.init}</div>
                  <div>
                    <div className="lp-testi-name">{t.name}</div>
                    <div className="lp-testi-role">{t.role}</div>
                  </div>
                  <div className="lp-testi-stars">
                    {[...Array(5)].map((_, j) => <Star key={j} size={12} fill="#f59e0b" color="#f59e0b"/>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="lp-faq" id="faq">
        <div className="lp-container">
          <div className="lp-section-label fade-up">FAQ</div>
          <h2 className="lp-section-h2 fade-up">Got questions?<br/><em>We've got answers.</em></h2>

          <div className="lp-faq-list">
            {faqs.map((faq, i) => (
              <div key={i} className={`lp-faq-item fade-up ${faqOpen === i ? 'open' : ''}`} style={{animationDelay:`${i*0.05}s`}}>
                <button className="lp-faq-q" onClick={() => toggleFaq(i)}>
                  <span>{faq.q}</span>
                  <span className="lp-faq-icon">
                    <ChevronDown size={20}/>
                  </span>
                </button>
                <div className="lp-faq-a">
                  <p>{faq.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── BOTTOM CTA ── */}
      <section className="lp-cta-final">
        <div className="lp-container">
          <div className="lp-cta-box fade-up">
            {/* Decorative circles */}
            <div className="lp-cta-circle c1"></div>
            <div className="lp-cta-circle c2"></div>
            <div className="lp-cta-circle c3"></div>

            <div className="lp-cta-inner">
              <div className="lp-cta-icon-wrap">
                <Sparkles size={32} color="white"/>
              </div>
              <h2>Start winning today.</h2>
              <p>Join Egypt's smartest marketplace — free forever, no credit card required.</p>
              <div className="lp-cta-actions">
                {currentUser ? (
                  <button className="lp-cta-white" onClick={() => navigate('/home')}>
                    Go to Dashboard <ArrowRight size={18}/>
                  </button>
                ) : (
                  <>
                    <button className="lp-cta-white" onClick={() => navigate('/register')}>
                      Create free account <ArrowRight size={18}/>
                    </button>
                    <button className="lp-cta-outline" onClick={() => navigate('/market')}>
                      Browse listings
                    </button>
                  </>
                )}
              </div>
              <div className="lp-cta-fine">
                <CheckCircle size={14}/> No credit card
                <CheckCircle size={14}/> Free forever
                <CheckCircle size={14}/> Cancel anytime
              </div>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};

export default LandingPage;