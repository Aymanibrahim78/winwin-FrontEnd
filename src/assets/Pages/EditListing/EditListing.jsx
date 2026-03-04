import './EditListing.css';
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Loader2, Save, ArrowLeft, CheckCircle } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';

//  استدعاء الداتا المركزية للأقسام 
import { categories } from '../../../Data/categoriesData'; 

const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    price: '',
    description: '',
    category: '',
    condition: ''
  });

  // الحالات الثابتة للمنتج
  const conditions = ["New", "Like New", "Good", "Fair"];

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        const res = await axios.get(`${apiUrl}/api/products/${id}`, {
          headers: { Authorization: `Bearer ${apiToken}` }
        });
        const attr = res.data.data.attributes;
        setFormData({
          title: attr.title || '',
          price: attr.price || '',
          description: attr.description || '',
          category: attr.category || '',
          condition: attr.condition || ''
        });
      } catch (error) {
        console.error("❌ Error fetching product:", error);
        alert("Failed to load product details.");
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
  }, [id, apiUrl, apiToken]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put(`${apiUrl}/api/products/${id}`, {
        data: {
          title: formData.title,
          price: Number(formData.price),
          description: formData.description,
          category: formData.category,
          condition: formData.condition
        }
      }, {
        headers: { Authorization: `Bearer ${apiToken}` }
      });
      
      setSuccessMsg('Product updated successfully!');
      setTimeout(() => navigate('/my-listings'), 2000); 
    } catch (error) {
      console.error("❌ Error updating product:", error);
      alert("Failed to update product.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="el-loader"><Loader2 className="animate-spin" size={50} color="#00B4D8"/></div>;

  return (
    <div className="el-wrapper">
      <div className="el-container">
        <button className="el-back-btn" onClick={() => navigate('/my-listings')}>
          <ArrowLeft size={20}/> Back to My Listings
        </button>
        
        <div className="el-card">
          <h2>Edit Listing</h2>
          
          {successMsg && (
            <div className="el-success-msg">
              <CheckCircle size={20}/> {successMsg}
            </div>
          )}

          <form onSubmit={handleUpdate} className="el-form">
            <div className="el-form-group">
              <label>Product Title</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} required />
            </div>

            <div className="el-form-group">
              <label>Price (EGP)</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange} required />
            </div>

            <div className="el-row">
              <div className="el-form-group">
                <label>Category</label>
                <select name="category" value={formData.category} onChange={handleChange} required>
                  <option value="" disabled>Select Category</option>
                  
                  {/* 🌟 استخدام الداتا المركزية هنا 🌟 */}
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                  
                </select>
              </div>

              <div className="el-form-group">
                <label>Condition</label>
                <select name="condition" value={formData.condition} onChange={handleChange} required>
                  <option value="" disabled>Select Condition</option>
                  {conditions.map(cond => <option key={cond} value={cond}>{cond}</option>)}
                </select>
              </div>
            </div>

            <div className="el-form-group">
              <label>Description</label>
              <textarea name="description" value={formData.description} onChange={handleChange} rows="5" required />
            </div>

            <button type="submit" className="el-submit-btn" disabled={saving}>
              {saving ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>}
              {saving ? 'Saving Changes...' : 'Save Changes'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditListing;