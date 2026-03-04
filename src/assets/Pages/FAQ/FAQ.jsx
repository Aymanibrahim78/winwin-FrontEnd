import './FAQ.css';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, ChevronDown, ShoppingBag, 
  Tag, ShieldCheck, HelpCircle, MessageCircle 
} from 'lucide-react';

const FAQ = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('General');
  const [openQuestion, setOpenQuestion] = useState(null);

  // 🌟 داتا الأسئلة متقسمة باحترافية 🌟
  const faqData = [
    {
      category: 'General',
      icon: HelpCircle,
      questions: [
        { id: 'g1', q: "What is WinWin?", a: "WinWin is a premium marketplace connecting buyers and sellers in a safe, fast, and seamless environment." },
        { id: 'g2', q: "How do I create an account?", a: "Simply click on the 'Login' button at the top right, choose 'Sign Up', and you can register using your email or Google account." },
        { id: 'g3', q: "Is it free to use?", a: "Yes! Browsing, contacting sellers, and posting basic ads are completely free of charge." }
      ]
    },
    {
      category: 'Buying',
      icon: ShoppingBag,
      questions: [
        { id: 'b1', q: "How do I contact a seller?", a: "Once you find an item you like, click on it and use the 'Chat' button to instantly message the seller within our platform." },
        { id: 'b2', q: "Can I save items for later?", a: "Absolutely. Click the heart icon on any product card to save it to your 'Saved Items' list for easy access later." },
        { id: 'b3', q: "How do I pay for an item?", a: "Payment is arranged directly between you and the seller. We highly recommend inspecting the item in person before making any payments." }
      ]
    },
    {
      category: 'Selling',
      icon: Tag,
      questions: [
        { id: 's1', q: "How do I post an ad?", a: "Click the 'Sell' button in the navigation bar, fill in the details, upload clear photos, and publish! It takes less than a minute." },
        { id: 's2', q: "How can I edit or delete my listing?", a: "Go to your Profile, select 'My Listings', and you'll find options to edit, delete, or mark your items as sold." },
        { id: 's3', q: "Why was my ad rejected?", a: "Ads may be rejected if they violate our safety guidelines, contain inappropriate content, or lack clear images." }
      ]
    },
    {
      category: 'Safety',
      icon: ShieldCheck,
      questions: [
        { id: 'sf1', q: "What should I do if I suspect a scammer?", a: "Stop communication immediately and use the 'Report' button on their profile or ad. Our 24/7 team will investigate." },
        { id: 'sf2', q: "Does WinWin verify sellers?", a: "Yes, sellers can verify their accounts using their National ID. Look for the blue verification badge on their profile for added trust." }
      ]
    }
  ];

  // 🌟 فلترة الأسئلة بناءً على البحث 🌟
  const allQuestions = faqData.flatMap(c => c.questions);
  const searchResults = allQuestions.filter(item => 
    item.q.toLowerCase().includes(searchQuery.toLowerCase()) || 
    item.a.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleQuestion = (id) => {
    setOpenQuestion(openQuestion === id ? null : id);
  };

  return (
    <div className="faq-wrapper">
      
      {/* 🌟 Hero & Search Section 🌟 */}
      <section className="faq-hero">
        <div className="hero-content">
          <div className="badge-glow">Help Center</div>
          <h1>How Can We <span className="text-cyan">Help You?</span></h1>
          
          <div className="faq-search-box">
            <Search className="search-icon" size={22} />
            <input 
              type="text" 
              placeholder="Search for answers (e.g., How to sell?)" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
      </section>

      {/* 🌟 Main FAQ Content 🌟 */}
      <section className="faq-main">
        
        {/* لو اليوزر بيبحث، هنعرض النتائج مباشرة */}
        {searchQuery ? (
          <div className="search-results-container">
            <h3 className="results-title">Search Results for "{searchQuery}"</h3>
            {searchResults.length > 0 ? (
              <div className="accordion-wrapper">
                {searchResults.map((item) => (
                  <div key={item.id} className={`accordion-item ${openQuestion === item.id ? 'active' : ''}`}>
                    <button className="accordion-header" onClick={() => toggleQuestion(item.id)}>
                      {item.q}
                      <ChevronDown className="accordion-arrow" size={20} />
                    </button>
                    <div className="accordion-body">
                      <div className="accordion-content">{item.a}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-results">
                <HelpCircle size={50} color="#cbd5e1" />
                <p>No answers found for your search. Try different keywords.</p>
              </div>
            )}
          </div>
        ) : (
          
          /* لو مفيش بحث، هنعرض الأقسام (Layout فخم) */
          <div className="faq-layout">
            
            {/* Sidebar للكاتيجوري */}
            <aside className="faq-sidebar">
              {faqData.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button 
                    key={cat.category}
                    className={`category-btn ${activeCategory === cat.category ? 'active' : ''}`}
                    onClick={() => { setActiveCategory(cat.category); setOpenQuestion(null); }}
                  >
                    <Icon size={20} /> {cat.category}
                  </button>
                );
              })}
            </aside>

            {/* محتوى الأسئلة للكاتيجوري المختار */}
            <div className="faq-content">
              {faqData.map((cat) => (
                cat.category === activeCategory && (
                  <div key={cat.category} className="category-section animate-fade-in">
                    <h2 className="category-title">{cat.category} Questions</h2>
                    <div className="accordion-wrapper">
                      {cat.questions.map((item) => (
                        <div key={item.id} className={`accordion-item ${openQuestion === item.id ? 'active' : ''}`}>
                          <button className="accordion-header" onClick={() => toggleQuestion(item.id)}>
                            {item.q}
                            <ChevronDown className="accordion-arrow" size={20} />
                          </button>
                          <div className="accordion-body">
                            <div className="accordion-content">{item.a}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )
              ))}
            </div>
          </div>
        )}
      </section>

      {/* 🌟 Call to Action (Support) 🌟 */}
      <section className="faq-cta-section">
        <div className="cta-box">
          <div className="cta-icon-wrapper"><MessageCircle size={40} color="#26bad4" /></div>
          <h2>Still have questions?</h2>
          <p>Can't find the answer you're looking for? Our support team is here to help.</p>
          <Link to="/contact" className="support-btn">Contact Support</Link>
        </div>
      </section>

    </div>
  );
};

export default FAQ;