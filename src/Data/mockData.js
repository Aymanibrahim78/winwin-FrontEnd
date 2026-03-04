// src/data/mockData.js

export const products = [
  {
    id: 1,
    title: "iPhone 13 Pro Max - 256GB - Sierra Blue",
    price: 25000,
    currency: "EGP",
    condition: "Used - Like New", // الحالة
    category: "Electronics",
    description: "موبايل ايفون 13 برو ماكس مساحة 256 جيجا، لون أزرق، بطارية 90%. الجهاز معاه العلبة والشاحن الأصلي. استعمال خفيف جداً مفيهوش خدش واحد.",
    location: "Nasr City, Cairo",
    postedAt: "2024-01-15T10:30:00", // عشان نحسب الوقت
    views: 120,
    
    // صور المنتج (مصفوفة عشان نعمل Slider في صفحة المنتج)
    images: [
      "https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&w=800",
      "https://snd.ps/thumb/730x400/uploads/images/2023/09/EABEG.jpg", // صورة تانية للتجربة
    ],

    // بيانات البائع (مهمة جداً في صفحة المنتج)
    seller: {
      id: 101,
      name: "Ahmed Mohamed",
      avatar: "https://i.pravatar.cc/150?u=101",
      rating: 4.8,
      joinDate: "Member since 2023",
      responseRate: "95%" // سرعة الرد
    },

    // جدول المواصفات
    specifications: {
      Brand: "Apple",
      Model: "iPhone 13 Pro Max",
      Storage: "256GB",
      Color: "Sierra Blue",
      Battery: "90%",
      Warranty: "Expired"
    }
  },
  {
    id: 2,
    title: "PlayStation 5 (Disc Edition) + 2 Controllers",
    price: 18500,
    currency: "EGP",
    condition: "New",
    category: "Gaming",
    description: "بلايستيشن 5 نسخة الاسطوانات، جديد متفتحش (Zaro Seal). معاه دراعين ولعبة فيفا 24 هدية. الفاتورة موجودة والضمان ساري.",
    location: "Dokki, Giza",
    postedAt: "2024-01-16T14:20:00",
    views: 85,
    images: [
      "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?auto=format&fit=crop&w=800",
      "https://images.unsplash.com/photo-1607853202273-797f1c22a38e?auto=format&fit=crop&w=800"
    ],
    seller: {
      id: 102,
      name: "Game Store",
      avatar: "https://i.pravatar.cc/150?u=102",
      rating: 5.0,
      joinDate: "Member since 2022",
      responseRate: "100%"
    },
    specifications: {
      Brand: "Sony",
      Platform: "PS5",
      Edition: "Disc Version",
      Controllers: "2 DualSense",
      Warranty: "1 Year Local"
    }
  },
  {
    id: 3,
    title: "Canon EOS R50 Mirrorless Camera",
    price: 32000,
    currency: "EGP",
    condition: "Used - Good",
    category: "Cameras",
    description: "كاميرا كانون R50 بحالة جيدة، معاها عدسة الكيت 18-45mm. الشاتر كاونت 5000 صورة بس. فيها خبطة بسيطة في البودي مش مأثرة على الأداء.",
    location: "Alexandria",
    postedAt: "2024-01-14T09:00:00",
    views: 210,
    images: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800",
    ],
    seller: {
      id: 103,
      name: "Sarah Ali",
      avatar: "https://i.pravatar.cc/150?u=103",
      rating: 4.5,
      joinDate: "Member since 2024",
      responseRate: "80%"
    },
    specifications: {
      Brand: "Canon",
      Model: "EOS R50",
      Lens: "18-45mm",
      Resolution: "24.2 MP",
      Video: "4K 30fps"
    }
  },
  {
    id: 4,
    title: "Modern IKEA Sofa - Grey",
    price: 8000,
    currency: "EGP",
    condition: "Used",
    category: "Furniture",
    description: "كنبة ايكيا 3 مقاعد، لون رمادي. الفرش بيتفك ويتغسل. سبب البيع التجديد. المعاينة في التجمع الخامس.",
    location: "New Cairo",
    postedAt: "2024-01-10T18:00:00",
    views: 45,
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800",
    ],
    seller: {
      id: 104,
      name: "Karim Wael",
      avatar: "https://i.pravatar.cc/150?u=104",
      rating: 4.0,
      joinDate: "Member since 2023",
      responseRate: "60%"
    },
    specifications: {
      Brand: "IKEA",
      Color: "Grey",
      Seats: "3 Persons",
      Material: "Fabric",
      Dimensions: "200x90 cm"
    }
  }
];

// ضيف الجزء ده في آخر الملف خالص
export const getProductById = (id) => {
  return products.find(product => product.id === parseInt(id));
};