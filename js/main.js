/* ============================================
   main.js
   Punto de entrada de la aplicación.
   Escucha los cambios de hash y delega en el
   router la renderización de cada vista.
   ============================================ */

import { render } from './router.js';
import { seedUsers } from './store.js';

seedUsers();

window.addEventListener('hashchange', render);
render();