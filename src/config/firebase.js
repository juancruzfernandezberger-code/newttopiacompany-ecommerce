import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Configuración de Firebase - REEMPLAZA con tus credenciales
const firebaseConfig = {
  apiKey: "AIzaSyDukidc6uto-7CmLVDw1oyjWM8cdzYus9w",
  authDomain: "newttopiacompany.firebaseapp.com",
  projectId: "newttopiacompany",
  storageBucket: "newttopiacompany.firebasestorage.app",
  messagingSenderId: "91125689057",
  appId: "1:91125689057:web:0d219b701fa47d375b25a0"
};
// Inicializar Firebase
const app = initializeApp(firebaseConfig);

// Inicializar servicios
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;