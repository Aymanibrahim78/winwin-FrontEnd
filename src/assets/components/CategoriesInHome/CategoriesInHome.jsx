import './CategoriesInHome.css';
import { Link } from 'react-router-dom';
import { categories } from '../../../Data/categoriesData'; // استدعاء الداتا

const CategoriesInHome = () => {
  return (
    <section className="categories-section">
      
      {/* 1. العنوان + زر عرض الكل */}
      <div className="categories-title">
        <span>Top Categories</span>
        <Link to="/categories" className="view-all">See All</Link>
      </div>

      {/* 2. شريط السكرول */}
      <div className="categories-scroll-container">
        {categories.map((cat) => {
          const IconComponent = cat.icon; // عشان نستخدم الأيقونة كـ Component
          
          return (
            <Link to={`/category/${cat.name.toLowerCase()}`} key={cat.id} className="cat-card">
              
              {/* بوكس الأيقونة */}
              <div className="cat-icon-box">
                {/* بنلون الأيقونة بلونها المميز، أو رمادي لو مش عايز ألوان كتير */}
                <IconComponent size={28} color={cat.color} />
              </div>
              
              {/* اسم القسم */}
              <span className="cat-name">{cat.name}</span>
            
            </Link>
          );
        })}
      </div>

    </section>
  );
};

export default CategoriesInHome;