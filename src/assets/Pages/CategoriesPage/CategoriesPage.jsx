import './CategoriesPage.css';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, LayoutGrid } from 'lucide-react';

// 👈 تأكد إن مسار ملف الداتا ده صح حسب هيكل مشروعك
import { categories } from '../../../Data/categoriesData'; 

const CategoriesPage = () => {
  // تمرير الشاشة لأعلى أول ما الصفحة تفتح
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="all-cat-wrapper">
      <div className="all-cat-container">
        
        {/* شريط التنقل العلوي (Breadcrumbs) */}
        <nav className="all-cat-nav">
          <Link to="/">Home</Link> <ChevronRight size={14}/>
          <span className="active">All Categories</span>
        </nav>

        {/* عنوان الصفحة */}
        <div className="all-cat-header">
          <div className="all-cat-title-row">
            <div className="all-cat-icon-bg">
              <LayoutGrid size={32} color="#00B4D8" />
            </div>
            <div>
              <h1>All Categories</h1>
              <p>Explore our wide range of products by category</p>
            </div>
          </div>
        </div>

        {/* شبكة الأقسام (Grid) */}
        <div className="all-cat-grid">
          {categories.map((cat) => {
            const IconComponent = cat.icon; // تحويل الأيقونة لـ Component
            
            return (
              <Link 
                to={`/category/${cat.name.toLowerCase()}`} 
                key={cat.id} 
                className="all-cat-card"
              >
                {/* بوكس الأيقونة الملون */}
                <div className="all-cat-card-icon" style={{ color: cat.color || '#00B4D8' }}>
                  <IconComponent size={45} strokeWidth={1.5} />
                </div>
                
                {/* اسم القسم */}
                <h3 className="all-cat-card-name">{cat.name}</h3>
                
                {/* زرار استكشاف صغير بيظهر بشكل شيك */}
                <span className="all-cat-explore">
                  Explore <ChevronRight size={16} />
                </span>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
};

export default CategoriesPage;