import './Auth.css';
import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, X } from 'lucide-react';

const Signup = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // 🌟 State المودال الخاص بالأخطاء 🌟
  const [errorModal, setErrorModal] = useState({ show: false, message: '' });

  // 🌟 دالة ترجمة أخطاء فايربيس للمستخدم الجديد 🌟
  const getFriendlyErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/email-already-in-use':
        return 'This email is already registered. Please log in instead or use a different email.';
      case 'auth/weak-password':
        return 'Your password is too weak. Please use at least 6 characters for better security.';
      case 'auth/invalid-email':
        return 'The email format is invalid. Please double-check your email address.';
      case 'auth/network-request-failed':
        return 'Network connection error. Please check your internet and try again.';
      default:
        return 'An unexpected error occurred while creating your account. Please try again later.';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // هندلة خطأ عدم تطابق الباسوورد جوه المودال الجديد
    if (password !== confirmPassword) {
        return setErrorModal({ 
          show: true, 
          message: "Passwords do not match. Please make sure both fields are identical." 
        });
    }

    try {
      setErrorModal({ show: false, message: '' });
      setLoading(true);
      await signup(email, password);
      
      // التوجيه لصفحة إكمال البروفايل اللي عملناها
      navigate('/ProfileDetails'); 
    } catch (err) {
      const friendlyMessage = getFriendlyErrorMessage(err.code);
      setErrorModal({ show: true, message: friendlyMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h2 className="auth-title">Create Account</h2>
        <p className="auth-subtitle">Join us and start selling today</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <input 
                type="email" placeholder="Email Address" className="auth-input"
                value={email} onChange={(e) => setEmail(e.target.value)} required 
            />
          </div>
          <div className="input-group">
            <input 
                type="password" placeholder="Password (min 6 chars)" className="auth-input"
                value={password} onChange={(e) => setPassword(e.target.value)} required 
            />
          </div>
          <div className="input-group">
            <input 
                type="password" placeholder="Confirm Password" className="auth-input"
                value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required 
            />
          </div>

          <button disabled={loading} type="submit" className="btn-auth">
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login" className="auth-link">Log In</Link>
        </div>
      </div>

      {/* 🌟 مودال الخطأ الاحترافي 🌟 */}
      {errorModal.show && (
        <div className="modal-overlay" onClick={() => setErrorModal({ show: false, message: '' })}>
          <div className="modal-content animate-pop" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setErrorModal({ show: false, message: '' })}>
              <X size={20} />
            </button>
            <div className="modal-icon error">
              <AlertTriangle size={40} color="#ef4444" />
            </div>
            <h3>Registration Failed</h3>
            <p>{errorModal.message}</p>
            <button 
              className="btn-modal-primary" 
              style={{ background: '#ef4444' }}
              onClick={() => setErrorModal({ show: false, message: '' })}
            >
              Got it
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Signup;