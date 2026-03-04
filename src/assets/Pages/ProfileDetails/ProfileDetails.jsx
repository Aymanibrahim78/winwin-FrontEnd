import './ProfileDetails.css';
import { useState, useEffect } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  User, Package, MessageSquare, Heart, LogOut, 
  MapPin, Camera, Save, CheckCircle, Loader, 
  Star, Calendar, AlertTriangle, Check, ShieldCheck, Upload, Eye, EyeOff, Lock, Trash2, X
} from 'lucide-react';
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential, deleteUser } from "firebase/auth";

const ProfileDetails = () => {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  
  const apiUrl = import.meta.env.VITE_STRAPI_URL;
  const apiToken = import.meta.env.VITE_STRAPI_API_TOKEN;

  // ============ 1. حارس البوابة (The Auth Guard) ============
  useEffect(() => {
    // لو مفيش مستخدم مسجل، ابعته لصفحة اللوجن فوراً
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  // ============ States ============
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [strapiId, setStrapiId] = useState(null);
  const [modal, setModal] = useState({ show: false, type: '', title: '', message: '' });
  
  const [showPassword, setShowPassword] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [confirmPasswordForDelete, setConfirmPasswordForDelete] = useState('');

  const [files, setFiles] = useState({ avatar: null, cover: null, nationalId: null });
  const [previews, setPreviews] = useState({ avatar: null, cover: null, nationalId: null });

  const [formData, setFormData] = useState({
    fullName: '', phoneNumber: '', whatsappNumber: '', governorate: 'Cairo', address: '', bio: ''
  });

  const [readOnlyData, setReadOnlyData] = useState({
    email: '', isVerified: false, verificationStatus: 'Not Started', joinDate: '', activeListings: 0, reviewsCount: 0, averageRating: 0
  });

  const governorates = [
    "Cairo", "Giza", "Alexandria", "Dakahlia", "Red Sea", "Beheira", "Fayoum", 
    "Gharbiya", "Ismailia", "Menofia", "Minya", "Qaliubiya", "New Valley", 
    "Suez", "Aswan", "Assiut", "Beni Suef", "Port Said", "Damietta", "Sharkia", 
    "South Sinai", "Kafr Al Sheikh", "Matrouh", "Luxor", "Qena", "North Sinai", "Sohag"
  ];

  const getSafeImageUrl = (mediaField) => {
    if (!mediaField || !mediaField.data) return null;
    const dataItem = Array.isArray(mediaField.data) ? mediaField.data[0] : mediaField.data;
    if (!dataItem || !dataItem.attributes || !dataItem.attributes.url) return null;
    const url = dataItem.attributes.url;
    return url.startsWith('http') ? url : `${apiUrl}${url}`;
  };

  // ============ 2. جلب البيانات ============
  useEffect(() => {
    const fetchProfile = async () => {
      // نتأكد تاني إن اليوزر موجود قبل ما نبعت أي Request لـ Strapi
      if (!currentUser) return;
      
      try {
        const res = await axios.get(`${apiUrl}/api/sellers?filters[firebaseUID][$eq]=${currentUser.uid}&populate=*`, {
             headers: { Authorization: `Bearer ${apiToken}` }
        });

        if (res.data.data && res.data.data.length > 0) {
            const item = res.data.data[0];
            const attr = item.attributes;
            const currentStrapiId = item.id;
            setStrapiId(currentStrapiId);

            const reviewsRes = await axios.get(`${apiUrl}/api/reviews?filters[seller][id][$eq]=${currentStrapiId}`, {
                headers: { Authorization: `Bearer ${apiToken}` }
            });
            const realReviewsCount = reviewsRes.data.data?.length || 0;
            const realAvgRating = realReviewsCount > 0 
                ? (reviewsRes.data.data.reduce((sum, r) => sum + (r.attributes?.rating || 0), 0) / realReviewsCount).toFixed(1)
                : 0;

            const productsRes = await axios.get(`${apiUrl}/api/products?filters[seller][id][$eq]=${currentStrapiId}`, {
                headers: { Authorization: `Bearer ${apiToken}` }
            });
            const realProductsCount = productsRes.data.data?.length || 0;

            setPreviews({
                avatar: getSafeImageUrl(attr.avatar),
                cover: getSafeImageUrl(attr.cover),
                nationalId: getSafeImageUrl(attr.nationalIdImage)
            });

            setFormData({
                fullName: attr.fullName || '',
                phoneNumber: attr.phoneNumber || '',
                whatsappNumber: attr.whatsappNumber || '',
                governorate: attr.governorate || 'Cairo',
                address: attr.address || '',
                bio: attr.bio || ''
            });

            setReadOnlyData({
                email: currentUser.email || '', 
                isVerified: attr.isVerified || false,
                verificationStatus: attr.verificationStatus || 'Not Started',
                joinDate: attr.createdAt ? new Date(attr.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short' }) : 'Recently',
                activeListings: realProductsCount,
                reviewsCount: realReviewsCount,
                averageRating: realAvgRating
            });
        } else {
            setReadOnlyData(prev => ({ ...prev, email: currentUser.email || '', joinDate: 'Today' }));
        }
      } catch (error) {
        console.error("❌ Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [currentUser, apiUrl, apiToken]);

  // دالة الحفظ والدوال الأخرى (نفس اللي عملناها)
  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  
  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (file) {
        setFiles(prev => ({ ...prev, [type]: file }));
        setPreviews(prev => ({ ...prev, [type]: URL.createObjectURL(file) }));
    }
  };

  const uploadImageToStrapi = async (file) => {
    const uploadData = new FormData();
    uploadData.append('files', file);
    const res = await axios.post(`${apiUrl}/api/upload`, uploadData, {
        headers: { 'Authorization': `Bearer ${apiToken}`, 'Content-Type': 'multipart/form-data' }
    });
    return res.data[0].id;
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
        let avatarId, coverId, nationalIdImgId;
        if (files.avatar) avatarId = await uploadImageToStrapi(files.avatar);
        if (files.cover) coverId = await uploadImageToStrapi(files.cover);
        if (files.nationalId) nationalIdImgId = await uploadImageToStrapi(files.nationalId);

        const payload = {
            ...formData,
            email: currentUser.email,
            firebaseUID: currentUser.uid,
            ...(avatarId && { avatar: avatarId }),
            ...(coverId && { cover: coverId }),
            ...(nationalIdImgId && { nationalIdImage: nationalIdImgId, verificationStatus: 'Pending' }),
            publishedAt: new Date()
        };

        if (strapiId) {
            await axios.put(`${apiUrl}/api/sellers/${strapiId}`, { data: payload }, {
                headers: { 'Authorization': `Bearer ${apiToken}` }
            });
            setModal({ show: true, type: 'success', title: 'Updated!', message: 'Profile updated successfully.' });
        } else {
            const createRes = await axios.post(`${apiUrl}/api/sellers`, { data: payload }, {
                headers: { 'Authorization': `Bearer ${apiToken}` }
            });
            setStrapiId(createRes.data.data.id);
            setModal({ show: true, type: 'success', title: 'Welcome!', message: 'Profile created successfully.' });
        }
    } catch (error) {
        setModal({ show: true, type: 'error', title: 'Save Failed', message: 'Something went wrong.' });
    } finally { setSaving(false); }
  };

  // دوال الأمان (تغيير كلمة السر وحذف الحساب)
  const reauthenticate = async (currentPassword) => {
    const credential = EmailAuthProvider.credential(currentUser.email, currentPassword);
    return reauthenticateWithCredential(currentUser, credential);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      setModal({ show: true, type: 'error', title: 'Error', message: 'Passwords do not match!' });
      return;
    }
    setSaving(true);
    try {
      await reauthenticate(passwords.current);
      await updatePassword(currentUser, passwords.new);
      setPasswords({ current: '', new: '', confirm: '' });
      setModal({ show: true, type: 'success', title: 'Security', message: 'Password changed successfully!' });
    } catch (error) {
      setModal({ show: true, type: 'error', title: 'Failed', message: 'Incorrect current password or session expired.' });
    } finally { setSaving(false); }
  };

  const handleDeleteAccount = async () => {
    if (!confirmPasswordForDelete) return;
    setSaving(true);
    try {
      await reauthenticate(confirmPasswordForDelete);
      if (strapiId) {
        await axios.delete(`${apiUrl}/api/sellers/${strapiId}`, { headers: { 'Authorization': `Bearer ${apiToken}` } });
      }
      await deleteUser(currentUser);
      navigate('/login');
    } catch (error) {
      setModal({ show: true, type: 'error', title: 'Error', message: 'Could not delete account. Check password.' });
    } finally { setSaving(false); }
  };

  // لو لسه بيعمل تشيك على اليوزر أو بيحمل، نعرض لودينج
  if (loading || !currentUser) return (
    <div className="loading-screen">
      <Loader className="animate-spin" size={40} color="#00B4D8" />
    </div>
  );

  return (
    <div className="profile-dashboard">
      <aside className="profile-sidebar">
        <div className="sidebar-item active"><User size={20}/> My Profile</div>
        <div className="sidebar-item" onClick={() => navigate('/my-listings')}><Package size={20}/> My Listings</div>
        <div className="sidebar-item" onClick={() => navigate('/saved-items')}><Heart size={20}/> Saved Items</div>
        <div className="sidebar-item logout" onClick={() => { logout(); navigate('/login'); }}><LogOut size={20}/> Logout</div>
      </aside>

      <main className="profile-content">
        {/* Header Card */}
        <div className="profile-header-card">
            <div className="cover-wrapper">
                {previews.cover ? <img src={previews.cover} alt="Cover" className="cover-img" /> : <div className="cover-placeholder"></div>}
                <label className="edit-btn cover-btn" style={{zIndex: 10, cursor: 'pointer'}}>
                    <Camera size={16} /> <span>Change Cover</span>
                    <input type="file" accept="image/*" hidden onChange={(e) => handleFileChange(e, 'cover')} />
                </label>
            </div>
            <div className="user-info-row">
                <div className="avatar-wrapper">
                    <img src={previews.avatar || "https://i.top4top.io/p_3707p8j3x1.png"} alt="Avatar" className="avatar-img" />
                    <label className="edit-btn avatar-btn" style={{zIndex: 10, cursor: 'pointer'}}>
                        <Camera size={14} />
                        <input type="file" accept="image/*" hidden onChange={(e) => handleFileChange(e, 'avatar')} />
                    </label>
                </div>
                <div className="info-text">
                    <div className="name-verify">
                        <h1>{formData.fullName || "New User"}</h1>
                        {readOnlyData.isVerified && <CheckCircle className="verify-badge" size={22} />}
                    </div>
                    <div className="sub-info">
                        <span><MapPin size={14}/> {formData.governorate}</span>
                        <span><Calendar size={14}/> Joined {readOnlyData.joinDate}</span>
                    </div>
                </div>
                {strapiId && (
                  <button type="button" className="view-public-btn" onClick={() => navigate(`/seller/${strapiId}`)}>
                      <Eye size={16} /> View Public Profile
                  </button>
                )}
            </div>
        </div>

        {/* Stats */}
        <div className="stats-container">
            <div className="stat-card">
                <div className="stat-icon bg-blue"><Package size={24}/></div>
                <div><h3>{readOnlyData.activeListings}</h3><p>Active Ads</p></div>
            </div>
            <div className="stat-card">
                <div className="stat-icon bg-yellow"><Star size={24}/></div>
                <div><h3>{readOnlyData.averageRating}</h3><p>Rating</p></div>
            </div>
            <div className="stat-card">
                <div className="stat-icon bg-purple"><MessageSquare size={24}/></div>
                <div><h3>{readOnlyData.reviewsCount}</h3><p>Reviews</p></div>
            </div>
        </div>

        {/* Edit Form */}
        <div className="form-card">
            <h3 className="section-title">Account Information</h3>
            <form onSubmit={handleUpdate} className="form-grid">
                <div className="input-group">
                    <label>Full Name</label>
                    <input type="text" name="fullName" value={formData.fullName} onChange={handleChange} required />
                </div>
                <div className="input-group">
                    <label>Email</label>
                    <input type="email" value={readOnlyData.email} disabled className="disabled-input" />
                </div>
                <div className="input-group">
                    <label>Phone</label>
                    <input type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} required />
                </div>
                <div className="input-group">
                    <label>WhatsApp</label>
                    <input type="tel" name="whatsappNumber" value={formData.whatsappNumber} onChange={handleChange} />
                </div>
                <div className="input-group">
                    <label>Governorate</label>
                    <select name="governorate" value={formData.governorate} onChange={handleChange}>
                        {governorates.map(gov => <option key={gov} value={gov}>{gov}</option>)}
                    </select>
                </div>
                <div className="input-group">
                    <label>Address</label>
                    <input type="text" name="address" value={formData.address} onChange={handleChange} />
                </div>
                <div className="input-group full-width">
                    <label>Bio</label>
                    <textarea name="bio" rows="3" value={formData.bio} onChange={handleChange}></textarea>
                </div>

                <div className="input-group full-width verification-section">
                    <label className="flex items-center gap-2"><ShieldCheck size={18}/> National ID Verification</label>
                    <div className="id-upload-box">
                        {previews.nationalId ? (
                            <div className="id-preview-container">
                                <img src={previews.nationalId} alt="National ID" className="id-preview-img" />
                                <div className="id-status-badge">{readOnlyData.verificationStatus}</div>
                            </div>
                        ) : (
                            <div className="upload-placeholder"><p>Upload National ID for verification.</p></div>
                        )}
                        <label className="upload-btn-secondary">
                            <Upload size={16}/> {previews.nationalId ? "Change Photo" : "Upload ID"}
                            <input type="file" accept="image/*" hidden onChange={(e) => handleFileChange(e, 'nationalId')} />
                        </label>
                    </div>
                </div>

                <button type="submit" className="save-btn" disabled={saving}>
                    {saving ? <Loader className="animate-spin" /> : <Save size={20}/>}
                    {saving ? "Saving..." : "Save Changes"}
                </button>
            </form>
        </div>

        {/* Security Section */}
        <div className="form-card security-section">
          <h3 className="section-title"><Lock size={18}/> Password & Security</h3>
          <form onSubmit={handleChangePassword} className="security-form">
            <div className="pass-input-row">
              <div className="input-group">
                <label>Current Password</label>
                <div className="pass-wrapper">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    value={passwords.current} 
                    onChange={(e) => setPasswords({...passwords, current: e.target.value})} 
                    required 
                  />
                  <button type="button" onClick={() => setShowPassword(!showPassword)}>
                    {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                  </button>
                </div>
              </div>
              <div className="input-group">
                <label>New Password</label>
                <input 
                  type="password" 
                  value={passwords.new} 
                  onChange={(e) => setPasswords({...passwords, new: e.target.value})} 
                  required 
                />
              </div>
              <div className="input-group">
                <label>Confirm New Password</label>
                <input 
                  type="password" 
                  value={passwords.confirm} 
                  onChange={(e) => setPasswords({...passwords, confirm: e.target.value})} 
                  required 
                />
              </div>
            </div>
            <button type="submit" className="change-pass-btn" disabled={saving}>Change Password</button>
          </form>

          <div className="danger-zone">
            <div className="danger-text">
              <h4>Delete Account</h4>
              <p>Once you delete your account, there is no going back. Please be certain.</p>
            </div>
            <button type="button" className="delete-acc-btn" onClick={() => setShowDeleteModal(true)}>
              <Trash2 size={18}/> Delete Account
            </button>
          </div>
        </div>
      </main>

      {/* Delete Modal */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content delete-modal animate-pop" onClick={e => e.stopPropagation()}>
            <div className="modal-icon error"><AlertTriangle size={40}/></div>
            <h3>Delete Account?</h3>
            <p>This action is permanent. Enter your <b>current password</b> to confirm.</p>
            <input 
              type="password" 
              className="confirm-delete-input" 
              placeholder="Your Password"
              value={confirmPasswordForDelete}
              onChange={(e) => setConfirmPasswordForDelete(e.target.value)}
            />
            <div className="modal-actions-row">
              <button className="btn-cancel" onClick={() => setShowDeleteModal(false)}>Cancel</button>
              <button 
                className="btn-confirm-delete" 
                onClick={handleDeleteAccount} 
                disabled={saving || !confirmPasswordForDelete}
              >
                {saving ? "Processing..." : "Delete Forever"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* General Modal */}
      {modal.show && (
        <div className="modal-overlay" onClick={() => setModal({ ...modal, show: false })}>
            <div className="modal-content animate-pop" onClick={e => e.stopPropagation()}>
                <div className={`modal-icon ${modal.type}`}>
                    {modal.type === 'success' ? <Check size={32}/> : <AlertTriangle size={32}/>}
                </div>
                <h3>{modal.title}</h3>
                <p>{modal.message}</p>
                <button onClick={() => setModal({ ...modal, show: false })} className="btn-modal-primary">OK</button>
            </div>
        </div>
      )}
    </div>
  );
};

export default ProfileDetails;