import './MyListings.css';
import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  User, Package, Heart, LogOut, ShoppingBag, Check,
  Edit3, Trash2, Loader2, PlusCircle, AlertCircle, X
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

const MyListings = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // State لحذف المنتج
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, title: '' });
  const [isDeleting, setIsDeleting] = useState(false);

  const getSafeImageUrl = (mediaField) => {
    if (!mediaField || !mediaField.data) return "https://via.placeholder.com/300x200";
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    if (!dataItem || !dataItem.attributes || !dataItem.attributes.url) return "https://via.placeholder.com/300x200";
    const url = dataItem.attributes.url;
    return url.startsWith('http') ? url : `${apiUrl}${url}`;
  };

  // جلب المنتجات
  useEffect(() => {
    const fetchMyProducts = async () => {
      if (!currentUser) return;
      setLoading(true);
      try {
        const res = await axios.get(
          `${apiUrl}/api/products?filters[seller][firebaseUID][$eq]=${currentUser.uid}&populate=*&sort=createdAt:desc`,
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        setProducts(res.data.data || []);
      } catch (error) {
        console.error("❌ Error fetching my listings:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMyProducts();
  }, [currentUser, apiUrl, apiToken]);

  // 🌟 دالة تحديث حالة المنتج (مباع أم لا) 🌟
  const handleMarkAsSold = async (productId, currentStatus) => {
    try {
      await axios.put(`${apiUrl}/api/products/${productId}`, {
        data: { isSold: !currentStatus }
      }, {
        headers: { Authorization: `Bearer ${apiToken}` }
      });
      
      // تحديث الحالة في الواجهة فوراً
      setProducts(products.map(p => 
        p.id === productId ? { ...p, attributes: { ...p.attributes, isSold: !currentStatus } } : p
      ));
    } catch (error) {
      console.error("❌ Error updating product status:", error);
    }
  };

  // دالة الحذف النهائي
  const confirmDelete = async () => {
    setIsDeleting(true);
    try {
      await axios.delete(`${apiUrl}/api/products/${deleteModal.id}`, {
        headers: { Authorization: `Bearer ${apiToken}` }
      });
      setProducts(products.filter(p => p.id !== deleteModal.id));
      setDeleteModal({ show: false, id: null, title: '' });
    } catch (error) {
      console.error("❌ Error deleting product:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) return <div className="ml-loader"><Loader2 className="animate-spin" size={50} color="#00B4D8"/></div>;

  return (
    <div className="profile-dashboard">
      
      <aside className="profile-sidebar">
        <div className="sidebar-item" onClick={() => navigate('/ProfileDetails')}><User size={20}/> My Profile</div>
        <div className="sidebar-item active"><Package size={20}/> My Listings</div>
        <div className="sidebar-item" onClick={() => navigate('/saved-items')}><Heart size={20}/> Saved Items</div>
        <div className="sidebar-item logout" onClick={() => { logout(); navigate('/login'); }}><LogOut size={20}/> Logout</div>
      </aside>

      <main className="profile-content">
        <div className="ml-header-flex">
          <h2>My Listings ({products.length})</h2>
          <Link to="/sell"><button className="ml-add-btn"><PlusCircle size={18}/> Add New Item</button></Link> 
        </div>

        {products.length === 0 ? (
          <div className="ml-empty-state">
            <Package size={60} color="#cbd5e1" />
            <h3>You haven't posted any items yet</h3>
            <p>Start selling your items today to reach thousands of buyers.</p>
          </div>
        ) : (
          <div className="ml-grid">
            {products.map(prod => {
              const isSold = prod.attributes.isSold;
              return (
                <div key={prod.id} className={`ml-card ${isSold ? 'ml-card-sold' : ''}`}>
                  <div className="ml-img-wrapper">
                    <img src={getSafeImageUrl(prod.attributes.images)} alt={prod.attributes.title} className="ml-card-img" />
                    {isSold && <div className="ml-sold-badge">SOLD</div>}
                  </div>
                  
                  <div className="ml-card-body">
                    <h4 className="ml-card-title">{prod.attributes.title}</h4>
                    <p className="ml-card-price">{prod.attributes.price?.toLocaleString()} EGP</p>
                    <span className="ml-card-date">Posted on: {new Date(prod.attributes.createdAt).toLocaleDateString()}</span>
                  </div>
                  
                  <div className="ml-card-actions">
                    {/* زرار تم البيع */}
                    <button 
                      className={`ml-btn-sold ${isSold ? 'active' : ''}`}
                      onClick={() => handleMarkAsSold(prod.id, isSold)}
                      title={isSold ? "Mark as Available" : "Mark as Sold"}
                    >
                      {isSold ? <Check size={16}/> : <ShoppingBag size={16}/>}
                      <span>{isSold ? 'Sold' : 'Mark as Sold'}</span>
                    </button>

                    <button className="ml-btn-edit" onClick={() => navigate(`/edit-listing/${prod.id}`)}><Edit3 size={16}/></button>
                    <button className="ml-btn-delete" onClick={() => setDeleteModal({ show: true, id: prod.id, title: prod.attributes.title })}><Trash2 size={16}/></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* مودال تأكيد الحذف */}
      {deleteModal.show && (
        <div className="ml-modal-overlay" onClick={() => setDeleteModal({ show: false, id: null, title: '' })}>
          <div className="ml-modal-content" onClick={e => e.stopPropagation()}>
            <div className="ml-modal-icon"><AlertCircle size={40} color="#ef4444" /></div>
            <h3>Delete Item?</h3>
            <p>Are you sure you want to delete <strong>{deleteModal.title}</strong>? This action cannot be undone.</p>
            <div className="ml-modal-buttons">
              <button className="ml-btn-cancel" onClick={() => setDeleteModal({ show: false, id: null, title: '' })}>Cancel</button>
              <button className="ml-btn-confirm" onClick={confirmDelete} disabled={isDeleting}>
                {isDeleting ? <Loader2 className="animate-spin" size={18} /> : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyListings;