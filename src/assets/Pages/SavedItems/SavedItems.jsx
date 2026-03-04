import './SavedItems.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  User, Package, Heart, LogOut, 
  Loader2, SearchX
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useWishlist } from '../../../context/WishlistContext';
import ProductCard from '../../components/ProductCard/ProductCard'; // تأكد من المسار

const SavedItems = () => {
  const { currentUser, logout } = useAuth();
  const { savedItems } = useWishlist(); // بنجيب مصفوفة الأرقام المحفوظة من الفايربيس
  const navigate = useNavigate();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const getSafeImageUrl = (mediaField) => {
    if (!mediaField || !mediaField.data) return "https://via.placeholder.com/300x200";
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    if (!dataItem || !dataItem.attributes || !dataItem.attributes.url) return "https://via.placeholder.com/300x200";
    const url = dataItem.attributes.url;
    return url.startsWith('http') ? url : `${apiUrl}${url}`;
  };

  useEffect(() => {
    const fetchSavedProducts = async () => {
      // لو مفيش منتجات محفوظة، مفيش داعي نكلم الباك إند
      if (!savedItems || savedItems.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        // بنبني رابط ذكي لـ Strapi عشان يجيبلي المنتجات اللي أرقامها في المصفوفة بس
        const queryParams = savedItems.map((id, index) => `filters[id][$in][${index}]=${id}`).join('&');
        
        const res = await axios.get(
          `${apiUrl}/api/products?${queryParams}&populate[seller][populate]=*&populate[images]=*`,
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        
        setProducts(res.data.data || []);
      } catch (error) {
        console.error("❌ Error fetching saved items:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedProducts();
  }, [savedItems, apiUrl, apiToken]);

  if (loading && savedItems.length > 0) return <div className="si-loader"><Loader2 className="animate-spin" size={50} color="#00B4D8"/></div>;

  return (
    <div className="profile-dashboard">
      
      {/* 🌟 Sidebar 🌟 */}
      <aside className="profile-sidebar">
        <div className="sidebar-item" onClick={() => navigate('/ProfileDetails')}><User size={20}/> My Profile</div>
        <div className="sidebar-item" onClick={() => navigate('/my-listings')}><Package size={20}/> My Listings</div>
        <div className="sidebar-item active"><Heart size={20}/> Saved Items</div>
        <div className="sidebar-item logout" onClick={() => { logout(); navigate('/login'); }}><LogOut size={20}/> Logout</div>
      </aside>

      <main className="profile-content">
        <div className="si-header">
          <h2>Saved Items ({savedItems.length})</h2>
          <p>Products you have wishlisted to buy later.</p>
        </div>

        {savedItems.length === 0 || products.length === 0 ? (
          <div className="si-empty-state">
            <SearchX size={60} color="#cbd5e1" />
            <h3>Your wishlist is empty</h3>
            <p>You haven't saved any items yet. Start exploring and save what you like!</p>
            <button className="si-explore-btn" onClick={() => navigate('/')}>Explore Products</button>
          </div>
        ) : (
          <div className="si-grid">
            {products.map(prod => (
              <ProductCard 
                key={prod.id}
                product={{
                  id: prod.id,
                  title: prod.attributes.title,
                  price: prod.attributes.price,
                  image: getSafeImageUrl(prod.attributes.images),
                  location: prod.attributes.seller?.data?.attributes?.governorate || "Egypt",
                  timeAgo: new Date(prod.attributes.createdAt).toLocaleDateString(),
                  condition: prod.attributes.condition
                }}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default SavedItems;