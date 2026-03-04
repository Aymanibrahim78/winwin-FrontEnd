import './CompleteProfile.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import axios from 'axios';
import { 
  Camera, User, Phone, MessageCircle, 
  MapPin, Home, FileText, ArrowRight, Loader 
} from 'lucide-react';

const CompleteProfile = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  // Environment Variables
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  // States
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(currentUser?.photoURL || null);
  
  // البيانات الجديدة (مطابقة للـ JSON بتاعك)
  const [formData, setFormData] = useState({
    fullName: currentUser?.displayName || '',
    phoneNumber: '',
    whatsappNumber: '',
    governorate: 'Cairo',
    address: '',
    bio: ''
  });

  // قائمة المحافظات
  const governorates = ["Cairo", "Giza", "Alexandria", "Dakahlia", "Sharqia", "Monufia", "Qalyubia", "Beheira", "Gharbia", "Damietta", "Port Said", "Ismailia", "Suez", "Fayoum", "Beni Suef", "Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan", "Red Sea", "New Valley", "Matrouh", "North Sinai", "South Sinai"];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
        let avatarId = null;

        // 1. رفع الصورة لو تم اختيارها
        if (imageFile) {
            const uploadData = new FormData();
            uploadData.append('files', imageFile);
            const uploadRes = await axios.post(`${apiUrl}/api/upload`, uploadData, {
                headers: { Authorization: `Bearer ${apiToken}` }
            });
            avatarId = uploadRes.data[0].id;
        }

        // 2. تجهيز البيانات للإرسال (نفس أسماء الحقول في Strapi)
        const sellerData = {
            fullName: formData.fullName,
            email: currentUser.email,
            firebaseUID: currentUser.uid, // مفتاح الربط
            
            phoneNumber: formData.phoneNumber,
            whatsappNumber: formData.whatsappNumber, // الجديد
            
            governorate: formData.governorate,
            address: formData.address, // الجديد (بدل City)
            
            bio: formData.bio,
            
            avatar: avatarId, // ID الصورة
            
            // قيم افتراضية
            joinDate: new Date(),
            isVerified: false,
            reviewsCount: 0,
            soldItems: 0,
            averageRating: 0
        };

        // 3. إرسال لـ Strapi
        await axios.post(`${apiUrl}/api/sellers`, { data: sellerData }, {
            headers: { Authorization: `Bearer ${apiToken}` }
        });

        navigate('/market');

    } catch (error) {
        console.error("Error creating profile:", error);
        alert("Something went wrong. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="complete-profile-container">
      <div className="bg-blob blob-1"></div>
      <div className="bg-blob blob-2"></div>

      <div className="profile-card">
        <div className="profile-header">
          <h1 className="profile-title">Setup Profile</h1>
          <p className="profile-subtitle">Complete your info to start selling safely.</p>
        </div>

        <form onSubmit={handleSubmit} className="form-grid">
          
          {/* Avatar Section */}
          <div className="avatar-section">
            <label className="avatar-wrapper">
              {preview ? (
                <img src={preview} alt="Avatar" className="avatar-img" />
              ) : (
                <div className="avatar-img" style={{display:'flex', alignItems:'center', justifyContent:'center', color:'#94a3b8'}}>
                    <User size={48} />
                </div>
              )}
              <div className="avatar-btn"><Camera size={18} /></div>
              <input type="file" accept="image/*" onChange={handleImageChange} hidden />
            </label>
          </div>

          {/* Full Name */}
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <div className="input-wrapper">
                <User className="field-icon" size={20} />
                <input 
                  type="text" name="fullName" placeholder="Your Name" required
                  className="profile-input"
                  value={formData.fullName} onChange={handleChange}
                />
            </div>
          </div>

          {/* Contact Info Row */}
          <div className="form-row">
            <div className="input-group">
                <label className="input-label">Phone Number</label>
                <div className="input-wrapper">
                    <Phone className="field-icon" size={20} />
                    <input 
                      type="tel" name="phoneNumber" placeholder="01xxxxxxxxx" required
                      className="profile-input"
                      value={formData.phoneNumber} onChange={handleChange}
                    />
                </div>
            </div>
            <div className="input-group">
                <label className="input-label">WhatsApp</label>
                <div className="input-wrapper">
                    <MessageCircle className="field-icon" size={20} />
                    <input 
                      type="tel" name="whatsappNumber" placeholder="01xxxxxxxxx" required
                      className="profile-input"
                      value={formData.whatsappNumber} onChange={handleChange}
                    />
                </div>
            </div>
          </div>

          {/* Location Row */}
          <div className="form-row">
             <div className="input-group">
                <label className="input-label">Governorate</label>
                <div className="input-wrapper">
                    <MapPin className="field-icon" size={20} />
                    <select 
                        name="governorate" className="profile-select"
                        value={formData.governorate} onChange={handleChange}
                    >
                        {governorates.map(gov => <option key={gov} value={gov}>{gov}</option>)}
                    </select>
                </div>
            </div>
            {/* Address Field (بدل City) */}
             <div className="input-group">
                <label className="input-label">Address</label>
                <div className="input-wrapper">
                    <Home className="field-icon" size={20} />
                    <input 
                      type="text" name="address" placeholder="Street, Area..." required
                      className="profile-input"
                      value={formData.address} onChange={handleChange}
                    />
                </div>
            </div>
          </div>

          {/* Bio */}
          <div className="input-group">
            <label className="input-label">Bio (Optional)</label>
            <div className="input-wrapper" style={{alignItems: 'flex-start'}}>
                <FileText className="field-icon" size={20} style={{top:'16px'}} />
                <textarea 
                  name="bio" rows="3" placeholder="Tell buyers about you..."
                  className="profile-textarea"
                  value={formData.bio} onChange={handleChange}
                ></textarea>
            </div>
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn-submit" disabled={loading}>
            {loading ? <Loader className="animate-spin" /> : <>Save & Continue <ArrowRight size={20}/></>}
          </button>

        </form>
      </div>
    </div>
  );
};

export default CompleteProfile;