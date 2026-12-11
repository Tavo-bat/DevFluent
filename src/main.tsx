import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import {setupPwaUpdateHandlers} from './hooks/usePWA.ts';
import './index.css';

setupPwaUpdateHandlers();

createRoot(document.getElementById('root')!).render(<App />);
