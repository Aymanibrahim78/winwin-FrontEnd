import './Footer.css';
import { Link } from 'react-router-dom';
import { 
  Facebook, Twitter, Instagram, Linkedin, 
  MapPin, Phone, Mail, ChevronRight 
} from 'lucide-react';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-container">
        
        {/* الجزء العلوي: الأعمدة */}
        <div className="footer-grid">
          
          {/* العمود 1: عن الموقع */}
          <div className="footer-col">
            <div style={{display:'flex', alignItems:'center', marginBottom:'20px'}}>
                {/* 🌟 اللوجو بتاعك 🌟 */}
                <img 
                  src="https://i.top4top.io/p_3708xxo351.png" 
                  alt="WinWin Logo" 
                  style={{ height: '85px', objectFit: 'contain' }} 
                />
            </div>
            <p className="footer-desc">
              The smartest way to buy and sell used items. 
              Secure, fast, and local. Join our community today and give items a second life.
            </p>
            <div className="social-icons">
              <a href="#" className="social-btn"><Facebook size={20}/></a>
              <a href="#" className="social-btn"><Instagram size={20}/></a>
              <a href="#" className="social-btn"><Twitter size={20}/></a>
              <a href="#" className="social-btn"><Linkedin size={20}/></a>
            </div>
          </div>

          {/* العمود 2: روابط سريعة */}
          <div className="footer-col">
            <h3>Quick Links</h3>
            <ul className="footer-links">
              <li><Link to="/"><ChevronRight size={16}/> Home</Link></li>
              <li><Link to="/market"><ChevronRight size={16}/> Market</Link></li>
              <li><Link to="/sell"><ChevronRight size={16}/> Sell Now</Link></li>
              <li><Link to="/about"><ChevronRight size={16}/> About Us</Link></li>
            </ul>
          </div>

          {/* العمود 3: المساعدة */}
          <div className="footer-col">
            <h3>Support</h3>
            <ul className="footer-links">
              <li><Link to="/safety"><ChevronRight size={16}/> Safety Tips</Link></li>
              <li><Link to="/Contact"><ChevronRight size={16}/> Contact</Link></li>
              <li><Link to="/FAQ"><ChevronRight size={16}/> FAQ</Link></li>
            </ul>
          </div>

          {/* العمود 4: تواصل معنا */}
          <div className="footer-col">
            <h3>Contact Us</h3>
            <div className="contact-item">
              <MapPin size={20} color="#00B4D8" style={{flexShrink:0}} />
              <span>123 University Street, Beni Suef, Egypt</span>
            </div>
            <div className="contact-item">
              <Phone size={20} color="#00B4D8" style={{flexShrink:0}} />
              <span>+20 123 456 7890</span>
            </div>
            <div className="contact-item">
              <Mail size={20} color="#00B4D8" style={{flexShrink:0}} />
              <span>support@winwin.com</span>
            </div>
          </div>

        </div>

        {/* الجزء السفلي: الحقوق */}
        <div className="footer-bottom">
          <p>© 2026 WinWin Project. All rights reserved.</p>
          <p>Designed with ❤️ by You</p>
        </div>

      </div>
      
      {/* مسافة إضافية للموبايل عشان الفوتر ميتغطاش بالبار السفلي */}
      <div className="md:hidden" style={{height: '80px'}}></div>
    </footer>
  );
};

export default Footer;