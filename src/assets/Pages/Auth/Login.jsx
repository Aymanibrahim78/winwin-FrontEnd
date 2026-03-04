import './Auth.css';
import { useState } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { AlertTriangle, X } from 'lucide-react';

const Login = () => {
  const { login, googleSignIn } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // 🌟 State المودال الخاص بالأخطاء 🌟
  const [errorModal, setErrorModal] = useState({ show: false, message: '' });

  // 🌟 الدالة السحرية لترجمة أخطاء فايربيس للغة بشرية 🌟
  const getFriendlyErrorMessage = (errorCode) => {
    switch (errorCode) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'Invalid email or password. Please double-check and try again.';
      case 'auth/invalid-email':
        return 'The email format is invalid. Please enter a valid email address.';
      case 'auth/network-request-failed':
        return 'Network connection error. Please check your internet and try again.';
      case 'auth/too-many-requests':
        return 'Too many failed attempts. Please take a break and try again later.';
      case 'auth/popup-closed-by-user':
        return 'Google sign-in was canceled. Please try again if you wish to log in.';
      case 'auth/email-already-in-use':
        return 'An account with this email already exists. Try logging in instead.';
      default:
        return 'An unexpected error occurred. Please try again later.';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErrorModal({ show: false, message: '' });
      setLoading(true);
      await login(email, password);
      navigate('/'); // توجيه للمتجر بعد الدخول
    } catch (err) {
      // بنبعت كود الخطأ للدالة عشان تترجمه
      const friendlyMessage = getFriendlyErrorMessage(err.code);
      setErrorModal({ show: true, message: friendlyMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    try {
      setLoading(true);
      await googleSignIn();
      navigate('/market');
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
        <h2 className="auth-title">Welcome Back</h2>
        <p className="auth-subtitle">Enter your credentials to access your account</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <input 
                type="email" placeholder="Email Address" className="auth-input"
                value={email} onChange={(e) => setEmail(e.target.value)} required 
            />
          </div>
          <div className="input-group">
            <input 
                type="password" placeholder="Password" className="auth-input"
                value={password} onChange={(e) => setPassword(e.target.value)} required 
            />
          </div>

          <button disabled={loading} type="submit" className="btn-auth">
            {loading ? 'Logging In...' : 'Sign In'}
          </button>
        </form>

        <div className="divider">OR</div>

        <button onClick={handleGoogle} className="btn-google" disabled={loading}>
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" width="20" />
          Continue with Google
        </button>

        <div className="auth-footer">
          Don't have an account? <Link to="/signup" className="auth-link">Sign Up</Link>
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
            <h3>Login Failed</h3>
            <p>{errorModal.message}</p>
            <button 
              className="btn-modal-primary" 
              style={{ background: '#ef4444' }}
              onClick={() => setErrorModal({ show: false, message: '' })}
            >
              Try Again
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default Login;