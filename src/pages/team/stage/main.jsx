import './base.js';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';
import './styles/app.css';
import './styles/screens.css';
import './styles/embed.css';

createRoot(document.getElementById('root')).render(<App />);
