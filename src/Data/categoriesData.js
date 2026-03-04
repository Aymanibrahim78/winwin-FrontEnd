// src/data/categoriesData.js
import { 
  Smartphone, Laptop, Shirt, Home, Car, 
  Gamepad2, BookOpen, Baby, Watch, Headphones, 
  Briefcase, Gift
} from 'lucide-react';

export const categories = [
  { id: 1, name: "Mobiles", icon: Smartphone, color: "#3b82f6" },     // أزرق
  { id: 2, name: "Electronics", icon: Laptop, color: "#ef4444" },    // أحمر
  { id: 3, name: "Fashion", icon: Shirt, color: "#eab308" },         // أصفر
  { id: 4, name: "Home & Furniture", icon: Home, color: "#10b981" }, // أخضر
  { id: 5, name: "Vehicles", icon: Car, color: "#f97316" },          // برتقالي
  { id: 6, name: "Gaming", icon: Gamepad2, color: "#8b5cf6" },       // بنفسجي
  { id: 7, name: "Books", icon: BookOpen, color: "#64748b" },        // رمادي
  { id: 8, name: "Kids", icon: Baby, color: "#ec4899" },             // بينك
  { id: 9, name: "Accessories", icon: Watch, color: "#06b6d4" },     // سماوي
  { id: 10, name: "Audio", icon: Headphones, color: "#14b8a6" },     // تيل
  { id: 11, name: "Jobs", icon: Briefcase, color: "#6366f1" },       // نيلي
  { id: 12, name: "Services", icon: Gift, color: "#f43f5e" },        // وردي
];