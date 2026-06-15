import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Configuração do Firebase — preencha estes valores no arquivo .env
// (veja .env.example). Esses valores ficam disponíveis publicamente no
// app, então não precisam ser "secretos" — mas o controle de acesso
// real deve ficar nas Regras de Segurança do Firestore.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const app = initializeApp(firebaseConfig);

// IMPORTANTE: chamamos getFirestore(app) SEM um segundo parâmetro de
// "databaseId". Isso usa o banco padrão "(default)" do projeto.
// Se você usar o Gemini no AI Studio para editar este arquivo, ATENÇÃO:
// ele às vezes adiciona automaticamente um segundo parâmetro tipo
// getFirestore(app, "algum-id"), o que quebra a conexão se esse banco
// não existir no seu projeto Firebase. Se isso acontecer, volte para
// getFirestore(app) (sem o segundo argumento).
export const db = getFirestore(app);
