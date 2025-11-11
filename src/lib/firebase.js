import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Configuración provista por el usuario
const firebaseConfig = {
  apiKey: 'AIzaSyBHAKDECfzjVld5GAKatV87f5t1iE_-dDw',
  authDomain: 'svelte-proyect.firebaseapp.com',
  projectId: 'svelte-proyect',
  storageBucket: 'svelte-proyect.firebasestorage.app',
  messagingSenderId: '1003587682465',
  appId: '1:1003587682465:web:730b6c5901ec114050b0e0',
  measurementId: 'G-RTYZLW2JCG'
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);