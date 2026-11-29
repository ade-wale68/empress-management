import {createRoot} from 'react-dom/client';
import Site from '../app/site';
import '../app/globals.css';

const section = location.pathname.split('/').filter(Boolean)[0] || 'home';
createRoot(document.getElementById('app')!).render(<Site section={section}/>);
