import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx'; 
import { WishlistProvider } from './context/WishlistContext'; // 👈 تأكد من مسار الفولدر بتاعك
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AuthProvider>

      <BrowserRouter>
     <WishlistProvider>
          <App />
        </WishlistProvider>
      </BrowserRouter>


    </AuthProvider>
  </React.StrictMode>,
);