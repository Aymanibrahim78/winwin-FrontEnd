import './CategoriesInHome.css';
import { Link } from 'react-router-dom';
import { categories } from '../../../Data/categoriesData'; 
import { ArrowRight } from 'lucide-react'; // ضفنا سهم شيك لزرار عرض الكل

const CategoriesInHome = () => {
  return (
    <section className="premium-categories-section">
      
      {/* 🌟 1. Header Section 🌟 */}
      <div className="cat-header-wrapper">
        <h2 className="cat-section-title">Explore Categories</h2>
        <Link to="/categories" className="cat-view-all-btn">
          See All <ArrowRight size={16} />
        </Link>
      </div>

      {/* 🌟 2. Smooth Snap Scrolling Container 🌟 */}
      <div className="cat-scroll-track">
        {categories.map((cat) => {
          const IconComponent = cat.icon;
          
          return (
            <Link 
              to={`/category/${cat.name.toLowerCase()}`} 
              key={cat.id} 
              className="cat-modern-card"
              // بنبعت لون القسم للـ CSS عشان نعمل بيه تأثيرات ديناميكية
              style={{ '--cat-color': cat.color || '#26bad4' }} 
            >
              
              <div className="cat-icon-squircle">
                <div className="cat-icon-bg-glow"></div>
                <IconComponent size={30} className="cat-icon-svg" />
              </div>
              
              <span className="cat-name-text">{cat.name}</span>
            
            </Link>
          );
        })}
      </div>

    </section>
  );
};

export default CategoriesInHome;