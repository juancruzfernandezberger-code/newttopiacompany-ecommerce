import { useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { useAuthStore } from '../store/useAuthStore';

export const useAuth = () => {
  const { setUser, setAdmin, logout } = useAuthStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setUser(user);
        
        // Verificar si es admin
        try {
          const adminDoc = doc(db, 'admins', user.uid);
          const adminSnapshot = await getDoc(adminDoc);
          setAdmin(adminSnapshot.exists());
        } catch (error) {
          console.error('Error al verificar admin:', error);
          setAdmin(false);
        }
      } else {
        logout();
      }
    });

    return () => unsubscribe();
  }, [setUser, setAdmin, logout]);
};