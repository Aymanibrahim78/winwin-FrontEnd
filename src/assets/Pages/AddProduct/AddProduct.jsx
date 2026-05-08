import './AddProduct.css';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  Wand2, Loader2, UploadCloud, X, Plus, Save, ArrowLeft, CheckCircle, AlertCircle, Sparkles
} from 'lucide-react';
import { useAuth } from '../../../context/AuthContext'; 
import { categories } from '../../../Data/categoriesData'; 
import { generateProductDetails } from '../../../aiService';

const AddProduct = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  const [alertModal, setAlertModal] = useState({ show: false, type: '', title: '', message: '', onConfirm: null });

  const [sellerStrapiId, setSellerStrapiId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [aiPrompt, setAiPrompt] = useState('');
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  
  // 🌟 State السعر المقترح من الذكاء الاصطناعي 🌟
  const [suggestedPrice, setSuggestedPrice] = useState(null);

  const [formData, setFormData] = useState({
    title: '', price: '', category: '', condition: '', description: '', specifications: []
  });

  const [selectedFiles, setSelectedFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);

  const conditionsList = ["New", "Like New", "Good", "Fair"];

  useEffect(() => {
    const fetchSellerId = async () => {
      if (!currentUser) return;
      try {
        const res = await axios.get(
          `${apiUrl}/api/sellers?filters[firebaseUID][$eq]=${currentUser.uid}`,
          { headers: { Authorization: `Bearer ${apiToken}` } }
        );
        if (res.data.data.length > 0) {
          setSellerStrapiId(res.data.data[0].id);
        } else {
          setAlertModal({
            show: true, type: 'error', title: 'Profile Incomplete', 
            message: 'Please complete your seller profile first before adding products.',
            onConfirm: () => navigate('/ProfileDetails')
          });
        }
      } catch (error) {
        console.error("Error fetching seller ID", error);
      }
    };
    fetchSellerId();
  }, [currentUser, apiUrl, apiToken, navigate]);

  // 🌟 تحديث دالة الـ AI عشان تستقبل السعر المقترح 🌟
  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) {
      setAlertModal({ show: true, type: 'error', title: 'Missing Info', message: 'Please type a short description first!' });
      return;
    }
    
    setIsGeneratingAI(true);
    setSuggestedPrice(null); // تصفير السعر القديم
    
    try {
      const generatedData = await generateProductDetails(aiPrompt);
      setFormData({
        ...formData,
        title: generatedData.title || formData.title,
        description: generatedData.description || formData.description,
        category: generatedData.category || formData.category,
        condition: generatedData.condition || formData.condition,
        specifications: generatedData.specifications || []
      });
      
      // استقبال السعر المقترح لو الـ AI رجعه
      if (generatedData.suggestedPrice) {
        setSuggestedPrice(generatedData.suggestedPrice);
      }

      setAiPrompt('');
      setAlertModal({ show: true, type: 'success', title: 'Magic Applied! ✨', message: 'Fields have been auto-filled successfully.' });
    } catch (error) {
      setAlertModal({ 
        show: true, type: 'error', title: 'AI Generation Failed', 
        message: 'Google AI quota exceeded or model unavailable. Please fill the form manually for now.' 
      });
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const handleAddSpec = () => setFormData({ ...formData, specifications: [...formData.specifications, { key: '', value: '' }] });
  const handleSpecChange = (index, field, value) => {
    const newSpecs = [...formData.specifications];
    newSpecs[index][field] = value;
    setFormData({ ...formData, specifications: newSpecs });
  };
  const handleRemoveSpec = (index) => {
    const newSpecs = formData.specifications.filter((_, i) => i !== index);
    setFormData({ ...formData, specifications: newSpecs });
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(prev => [...prev, ...files]);
    const previews = files.map(file => URL.createObjectURL(file));
    setImagePreviews(prev => [...prev, ...previews]);
  };
  
  const removeImage = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!sellerStrapiId) {
      setAlertModal({ show: true, type: 'error', title: 'Error', message: 'Seller profile not found.' });
      return;
    }
    if (selectedFiles.length === 0) {
      setAlertModal({ show: true, type: 'error', title: 'Images Required', message: 'Please upload at least one image.' });
      return;
    }

    setIsSubmitting(true);

    try {
      let uploadedImageIds = [];

      if (selectedFiles.length > 0) {
        const imageFormData = new FormData();
        selectedFiles.forEach(file => {
          imageFormData.append('files', file); 
        });

        const uploadRes = await axios.post(`${apiUrl}/api/upload`, imageFormData, {
          headers: { 
            'Authorization': `Bearer ${apiToken}`,
            'Content-Type': 'multipart/form-data' 
          }
        });
        
        uploadedImageIds = uploadRes.data.map(img => img.id);
      }

      const payload = {
        data: {
          title: formData.title,
          price: Number(formData.price), 
          description: formData.description,
          category: formData.category,
          condition: formData.condition,
          isSold: false, 
          specifications: formData.specifications,
          seller: sellerStrapiId, 
          images: uploadedImageIds 
        }
      };

      await axios.post(`${apiUrl}/api/products`, payload, {
        headers: { Authorization: `Bearer ${apiToken}` }
      });

      setAlertModal({ 
        show: true, type: 'success', title: 'Success!', message: 'Product published successfully!',
        onConfirm: () => navigate('/my-listings')
      });

    } catch (error) {
      const strapiError = error.response?.data?.error;
      console.error("❌ Submit Error Details:", strapiError || error);
      
      let errorMessage = 'Failed to publish product. Please check your connection.';
      
      if (strapiError && strapiError.details && strapiError.details.errors) {
        errorMessage = `Validation Error: ${strapiError.details.errors.map(e => e.message).join(', ')}`;
      } else if (strapiError && strapiError.message) {
        errorMessage = `Server says: ${strapiError.message}`;
      }

      setAlertModal({ show: true, type: 'error', title: 'Publish Failed', message: errorMessage });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="ap-wrapper">
      
      {alertModal.show && (
        <div className="pd-modal-overlay" onClick={() => setAlertModal({...alertModal, show: false})}>
          <div className="pd-modal-content animate-pop" onClick={e => e.stopPropagation()}>
            <button className="pd-modal-close" onClick={() => {
              setAlertModal({...alertModal, show: false});
              if(alertModal.onConfirm) alertModal.onConfirm();
            }}><X size={20}/></button>
            <div className={`pd-modal-icon ${alertModal.type}`}>
              {alertModal.type === 'success' ? <CheckCircle size={35}/> : <AlertCircle size={35}/>}
            </div>
            <h3>{alertModal.title}</h3>
            <p>{alertModal.message}</p>
            <button className="pd-modal-btn" onClick={() => {
              setAlertModal({...alertModal, show: false});
              if(alertModal.onConfirm) alertModal.onConfirm();
            }}>Got it</button>
          </div>
        </div>
      )}

      <div className="ap-container">
        <button className="ap-back-btn" onClick={() => navigate(-1)}><ArrowLeft size={20}/> Back</button>

        <div className="ap-header">
          <h1>Post a New Item</h1>
          <p>Fill in the details below to list your item on the marketplace.</p>
        </div>

        <div className="ap-ai-box">
          <div className="ai-box-header">
            <Wand2 size={20} color="#8b5cf6" />
            <h3>AI Auto-Fill & Price Estimator</h3>
          </div>
          <p className="ai-hint">Lazy to write? Describe your item briefly and let our AI generate details and estimate the market price!</p>
          <textarea 
            placeholder="E.g., selling my old iphone 13 pro max, 256gb blue in perfect condition..."
            value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} rows="3"
          />
          <button className="ai-generate-btn" onClick={handleAIGenerate} disabled={isGeneratingAI || !aiPrompt.trim()}>
            {isGeneratingAI ? <Loader2 className="animate-spin" size={18}/> : <Wand2 size={18}/>}
            {isGeneratingAI ? 'Generating Magic...' : 'Generate with AI'}
          </button>
        </div>

        <form className="ap-form-card" onSubmit={handleSubmit}>
          
          <div className="ap-row">
            <div className="ap-group flex-2">
              <label>Product Title *</label>
              <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="E.g., iPhone 13 Pro Max 256GB" />
            </div>
            
            <div className="ap-group flex-1" style={{ position: 'relative' }}>
              <label>Price (EGP) *</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange} required placeholder="0.00" min="0" />
              
              {/* 🌟 السعر المقترح بيظهر هنا 🌟 */}
              {suggestedPrice && (
                <div 
                  className="ai-price-badge" 
                  onClick={() => setFormData({ ...formData, price: suggestedPrice })}
                  title="Click to apply this price"
                >
                  <Sparkles size={14} /> AI Suggests: ~{suggestedPrice} EGP
                </div>
              )}
            </div>
          </div>

          <div className="ap-row">
            <div className="ap-group flex-1">
              <label>Category *</label>
              <select name="category" value={formData.category} onChange={handleChange} required>
                <option value="" disabled>Select Category</option>
                {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
              </select>
            </div>
            <div className="ap-group flex-1">
              <label>Condition *</label>
              <select name="condition" value={formData.condition} onChange={handleChange} required>
                <option value="" disabled>Select Condition</option>
                {conditionsList.map(cond => <option key={cond} value={cond}>{cond}</option>)}
              </select>
            </div>
          </div>

          <div className="ap-group">
            <label>Detailed Description *</label>
            <textarea name="description" value={formData.description} onChange={handleChange} required rows="5" placeholder="Describe the item..."></textarea>
          </div>

          <div className="ap-specs-section">
            <div className="specs-header">
              <label>Specifications (Optional)</label>
              <button type="button" className="add-spec-btn" onClick={handleAddSpec}>
                <Plus size={16}/> Add Detail
              </button>
            </div>
            {formData.specifications.map((spec, index) => (
              <div key={index} className="spec-row">
                <input type="text" placeholder="Feature (e.g., Color)" value={spec.key} onChange={(e) => handleSpecChange(index, 'key', e.target.value)} />
                <input type="text" placeholder="Value (e.g., Black)" value={spec.value} onChange={(e) => handleSpecChange(index, 'value', e.target.value)} />
                <button type="button" className="remove-spec-btn" onClick={() => handleRemoveSpec(index)}><X size={18}/></button>
              </div>
            ))}
          </div>

          <div className="ap-group">
            <label>Product Images *</label>
            <div className="image-upload-area">
              <input type="file" multiple accept="image/*" onChange={handleImageChange} id="file-upload" className="hidden-file-input" />
              <label htmlFor="file-upload" className="upload-placeholder">
                <UploadCloud size={40} color="#94a3b8" />
                <span>Click to browse or drag images here</span>
              </label>
            </div>
            {imagePreviews.length > 0 && (
              <div className="image-previews-grid">
                {imagePreviews.map((src, index) => (
                  <div key={index} className="preview-box">
                    <img src={src} alt="Preview" />
                    <button type="button" className="remove-img-btn" onClick={() => removeImage(index)}><X size={14}/></button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="ap-submit-btn" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="animate-spin" size={20}/> : <Save size={20}/>}
            {isSubmitting ? 'Publishing Product...' : 'Publish Product'}
          </button>

        </form>
      </div>
    </div>
  );
};

export default AddProduct;