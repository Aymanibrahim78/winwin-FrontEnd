import './Contact.css';
import { useEffect } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { Mail, Phone, MapPin, Send, CheckCircle, Clock } from 'lucide-react';

const Contact = () => {
  const [state, handleSubmit] = useForm("xvzbddoq");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="contact-wrapper">
      
      {/* 🌟 هيرو الصفحة 🌟 */}
      <section className="contact-hero">
        <div className="hero-content">
          <div className="badge-glow">Get In Touch</div>
          <h1>We'd Love to <span className="text-cyan">Hear From You</span></h1>
          <p>
            Whether you have a question about features, pricing, or anything else, 
            our team is ready to answer all your questions.
          </p>
        </div>
      </section>

      {/* 🌟 المحتوى الرئيسي (معلومات + الفورم) 🌟 */}
      <section className="contact-main">
        <div className="contact-container">
          
          {/* الجانب الأيسر: معلومات التواصل */}
          <div className="contact-info">
            <h2>Let's talk about everything!</h2>
            <p className="info-desc">
              Don't like filling up forms? Send us an email or drop us a line on our official channels.
            </p>

            <div className="info-cards">
              <div className="info-item">
                <div className="info-icon"><Mail size={24}/></div>
                <div>
                  <h4>Email Us</h4>
                  <p>support@winwin.com</p>
                </div>
              </div>
              
              <div className="info-item">
                <div className="info-icon"><Phone size={24}/></div>
                <div>
                  <h4>Call Us</h4>
                  <p>+20 100 123 4567</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon"><MapPin size={24}/></div>
                <div>
                  <h4>Visit Us</h4>
                  <p>Giza, Egypt</p>
                </div>
              </div>

              <div className="info-item">
                <div className="info-icon"><Clock size={24}/></div>
                <div>
                  <h4>Working Hours</h4>
                  <p>Mon - Fri: 9:00 AM - 6:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* الجانب الأيمن: الفورم السحرية */}
          <div className="contact-form-box">
            {state.succeeded ? (
              // رسالة النجاح بتظهر في نفس المربع بدل الفورم
              <div className="success-message animate-pop">
                <CheckCircle size={60} color="#26bad4" />
                <h3>Message Sent Successfully!</h3>
                <p>Thank you for reaching out. Our team will get back to you within 24 hours.</p>
                <button className="btn-return" onClick={() => window.location.reload()}>Send Another Message</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="contact-form">
                <h3>Send us a Message</h3>
                
                <div className="input-group">
                  <label htmlFor="name">Full Name</label>
                  <input id="name" type="text" name="name" placeholder="E.g. Ayman" required />
                  <ValidationError prefix="Name" field="name" errors={state.errors} />
                </div>

                <div className="input-group">
                  <label htmlFor="email">Email Address</label>
                  <input id="email" type="email" name="email" placeholder="you@example.com" required />
                  <ValidationError prefix="Email" field="email" errors={state.errors} />
                </div>

                <div className="input-group">
                  <label htmlFor="subject">Subject</label>
                  <input id="subject" type="text" name="subject" placeholder="How can we help?" required />
                </div>

                <div className="input-group">
                  <label htmlFor="message">Your Message</label>
                  <textarea id="message" name="message" rows="5" placeholder="Tell us more about your inquiry..." required />
                  <ValidationError prefix="Message" field="message" errors={state.errors} />
                </div>

                <button type="submit" className="submit-btn" disabled={state.submitting}>
                  {state.submitting ? 'Sending...' : 'Send Message'}
                  {!state.submitting && <Send size={18} />}
                </button>
              </form>
            )}
          </div>

        </div>
      </section>
    </div>
  );
};

export default Contact;