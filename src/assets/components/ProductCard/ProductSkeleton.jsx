import './ProductCard.css';

const ProductSkeleton = () => {
  return (
    <div className="skeleton-card">
      {/* 1. مكان الصورة */}
      <div className="skeleton skeleton-image"></div>
      
      {/* 2. مكان العنوان */}
      <div className="skeleton skeleton-text long" style={{marginTop: '8px'}}></div>
      
      {/* 3. مكان السعر */}
      <div className="skeleton skeleton-text short"></div>
      
      {/* 4. مكان الموقع والوقت */}
      <div className="skeleton skeleton-text long" style={{marginTop: '4px'}}></div>
    </div>
  );
};

export default ProductSkeleton;