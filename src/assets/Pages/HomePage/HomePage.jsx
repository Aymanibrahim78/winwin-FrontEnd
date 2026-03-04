import ProductCardInHome from '../../components/ProductCardInHome/ProductCardInHome';
import HeroSection from '../../components/HeroSection/HeroSection';
import CategoriesInHome from '../../components/CategoriesInHome/CategoriesInHome';
import CategoryRow from '../../components/CategoryRow/CategoryRow';
import { categories } from '../../../Data/categoriesData'; 
const HomePage = () => {
  return (
    <> 
 
  <HeroSection/>
  <div className='container'>

  <CategoriesInHome />
  <ProductCardInHome/>



<div className="home-categories-rows" style={{ maxWidth: '1400px', margin: '0 auto', marginTop: '60px' }}>
        {categories.map((cat) => (
          <CategoryRow key={cat.id} category={cat} />
        ))}
      </div>

  </div>

      555
    </>
  );
};

export default HomePage;