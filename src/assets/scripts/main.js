/**
 * Import dependencies from node_modules
 * see commented examples below
 */

// import 'some-node-module';
// import SomeModule from 'some-node-module';

import 'bootstrap';
import GLightbox from 'glightbox';
import 'glightbox/dist/css/glightbox.min.css';
import './game.js';
/**
 * Write any other JavaScript below
 */

const paginaActual = window.location.pathname.split('/').pop() || 'index.html';

const enlacesImagenes = document.querySelectorAll('[data-ampliar-imagen]');

if (enlacesImagenes.length > 0) {
  enlacesImagenes.forEach((enlace) => {
    const imagen = enlace.querySelector('img');

    if (imagen) {
      enlace.href = imagen.currentSrc || imagen.src;
    }
  });

  GLightbox({
    selector: '[data-ampliar-imagen]',
    touchNavigation: true,
    loop: false,
  });
}
