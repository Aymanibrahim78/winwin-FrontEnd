import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { db } from '../firebase'; // تأكد من مسار الفايربيس بتاعك
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [savedItems, setSavedItems] = useState([]);

  // جلب قائمة المفضلة من فايربيس أول ما المستخدم يسجل دخول
  useEffect(() => {
    if (!currentUser) {
      setSavedItems([]);
      return;
    }
    const fetchWishlist = async () => {
      const docRef = doc(db, 'users', currentUser.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists() && docSnap.data().savedProducts) {
        setSavedItems(docSnap.data().savedProducts);
      }
    };
    fetchWishlist();
  }, [currentUser]);

  // دالة الإضافة والإزالة (Toggle)***************************************
  const toggleSave = async (productId) => {
    if (!currentUser) {
      alert("Please login to save items.");
      return;
    }

    const docRef = doc(db, 'users', currentUser.uid);
    const isSaved = savedItems.includes(productId);

    // 1. تحديث الشاشة فوراً (Optimistic UI) عشان العميل ميحسش ببطء
    if (isSaved) {
      setSavedItems(prev => prev.filter(id => id !== productId));
    } else {
      setSavedItems(prev => [...prev, productId]);
    }

    // 2. تحديث قاعدة البيانات في الخلفية
    try {
      const docSnap = await getDoc(docRef);
      if (!docSnap.exists()) {
        await setDoc(docRef, { savedProducts: isSaved ? [] : [productId] });
      } else {
        await updateDoc(docRef, {
          savedProducts: isSaved ? arrayRemove(productId) : arrayUnion(productId)
        });
      }
    } catch (error) {
      console.error("Error updating wishlist", error);
      // لو حصل خطأ في النت، بنرجع شكل القلب زي ما كان
      if (isSaved) {
        setSavedItems(prev => [...prev, productId]);
      } else {
        setSavedItems(prev => prev.filter(id => id !== productId));
      }
    }
  };


  return (
    <WishlistContext.Provider value={{ savedItems, toggleSave }}>
      {children}
    </WishlistContext.Provider>
  );
};