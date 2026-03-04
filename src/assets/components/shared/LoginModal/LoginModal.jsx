import React from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Rocket, UserPlus, LogIn } from 'lucide-react';
import './LoginModal.css';

const LoginModal = ({ onClose }) => {
  const navigate = useNavigate();

  return (
    <div className="space-overlay" onClick={onClose}>
      <div className="space-card" onClick={(e) => e.stopPropagation()}>
        
        {/* Close Button */}
        <button className="btn-close-space" onClick={onClose}>
          <X size={20} />
        </button>

        {/* Floating Icon (Rocket) */}
        <div className="icon-wrapper">
          <Rocket size={40} strokeWidth={2} fill="rgba(255,255,255,0.15)" />
        </div>

        {/* Text Content */}
        <h2 className="space-title">Join the Win Win!</h2>
        <p className="space-desc">
          Log in to unlock the full experience. Buy, sell, chat, and connect with the community securely.
        </p>

        {/* Action Buttons */}
        <div className="btn-group">
          <button className="btn-space-primary" onClick={() => { navigate('/login'); onClose(); }}>
            <LogIn size={20} /> Login Now
          </button>
          
          <button className="btn-space-secondary" onClick={() => { navigate('/signup'); onClose(); }}>
            <UserPlus size={20} /> Create New Account
          </button>
        </div>

      </div>
    </div>
  );
};

export default LoginModal;