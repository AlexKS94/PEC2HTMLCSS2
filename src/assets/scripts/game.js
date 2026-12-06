import { createIcons, Pencil, Eraser, Check, Trash2, RefreshCw } from 'lucide';

const juego = document.querySelector('[data-juego]');

if (juego) {
  iniciarJuego(juego);
}

// Función para iniciar el juego
function iniciarJuego(contenedor) {
  createIcons({
    icons: { Pencil, Eraser, Check, Trash2, RefreshCw },
    root: contenedor,
  });

  // Seteo las cuadriculas del modelo a imitar y dibujo del jugador.
  const referencia = contenedor.querySelector('[data-referencia]');
  const lienzo = contenedor.querySelector('[data-lienzo]');

  // Seteo los contextos 2D que proporcionan las herramientas para dibujar.
  const contextoReferencia = referencia.getContext('2d');
  const contexto = lienzo.getContext('2d');

  // Seteo los elementos en los que muestro el resultado.
  const puntuacion = contenedor.querySelector('[data-puntuacion]');
  const mensaje = contenedor.querySelector('[data-mensaje]');
  const progreso = contenedor.querySelector('[data-progreso]');
  const barra = contenedor.querySelector('[data-barra]');
  const nombre = contenedor.querySelector('[data-nombre]');

  // Seteo los botones que permiten cambiar entre lápiz y goma.
  const herramientas = contenedor.querySelectorAll('[data-herramienta]');

  // Si el navegador no permite dibujar con Canvas, muestro un aviso.
  if (!contextoReferencia || !contexto) {
    mensaje.textContent = 'Tu navegador no permite utilizar este juego.';
    return;
  }

  // Tamaño sobre el que he diseñado las referencias.
  const TAMANO_INICIAL = 480;

  // Al comparar reduzco las imágenes a 96 × 96 para trabajar
  // con menos píxeles y evitar operaciones innecesarias.
  const TAMANO_FINAL = 96;

  // Valor del rango de aceptación. Se puede aumentar para puntuar más
  const ACEPTACION = 1;

  // Las medidas fijas de grosor de lapiz y goma.
  const GROSOR_LAPIZ = 7;
  const GROSOR_GOMA = 24;

  // El fondo y la tinta son iguales para el modelo y el jugador.
  const COLOR_PAPEL = '#ffffff';
  const COLOR_TINTA = '#111111';

  // Retratos de referencia que que interpretan en PATH2D de la siguiente manera
  // M: mover el punto de inicio sin dibujar.
  // L: dibujar una línea recta.
  // Q: dibujar una curva con un punto de control.
  // C: dibujar una curva con dos puntos de control.
  // A: dibujar un arco.
  // Z: cerrar la figura uniendo el final con el inicio.

  const retos = [
    {
      nombre: 'El sombrero del capitán',
      trazos: [
        'M 135 255 Q 140 140 240 140 Q 340 140 345 255',
        'M 138 235 Q 240 260 342 235',
        'M 135 255 C 40 270 70 325 240 325 C 410 325 440 270 345 255',
        'M 135 255 Q 240 290 345 255',
      ],
    },
    {
      nombre: 'Rumbo a la Grand Line',
      trazos: [
        'M 90 300 L 390 300 L 345 360 L 140 360 Z',
        'M 240 105 L 240 300',
        'M 225 130 L 225 280 L 115 280 Z',
        'M 255 150 L 355 280 L 255 280 Z',
        'M 80 385 Q 120 365 160 385 Q 200 405 240 385 Q 280 365 320 385 Q 360 405 400 385',
      ],
    },
    {
      nombre: 'La calavera pirata',
      trazos: [
        'M 170 290 C 80 205 125 110 240 110 C 355 110 400 205 310 290 L 310 350 L 170 350 Z',
        'M 165 210 A 25 25 0 1 0 215 210 A 25 25 0 1 0 165 210',
        'M 265 210 A 25 25 0 1 0 315 210 A 25 25 0 1 0 265 210',
        'M 240 255 L 225 280 L 255 280 Z',
        'M 170 310 L 310 310',
        'M 205 310 L 205 350 M 240 310 L 240 350 M 275 310 L 275 350',
      ],
    },
    {
      nombre: 'El ancla del barco',
      trazos: [
        'M 215 110 A 25 25 0 1 0 265 110 A 25 25 0 1 0 215 110',
        'M 240 135 L 240 365',
        'M 175 185 L 305 185',
        'M 115 270 C 115 335 175 365 240 365 C 305 365 365 335 365 270',
        'M 90 295 L 115 270 L 140 295',
        'M 340 295 L 365 270 L 390 295',
      ],
    },
    {
      nombre: 'La espada del espadachín',
      trazos: [
        'M 215 295 L 215 145 L 240 85 L 265 145 L 265 295 Z',
        'M 240 120 L 240 295',
        'M 175 295 L 305 295 L 305 320 L 175 320 Z',
        'M 225 320 L 225 385 L 255 385 L 255 320',
        'M 225 340 L 255 350',
        'M 225 360 L 255 370',
        'M 215 385 L 265 385 L 265 405 L 215 405 Z',
      ],
    },
    {
      nombre: 'La brújula del navegante',
      trazos: [
        'M 110 240 A 130 130 0 1 0 370 240 A 130 130 0 1 0 110 240',
        'M 240 110 L 240 135',
        'M 240 345 L 240 370',
        'M 110 240 L 135 240',
        'M 345 240 L 370 240',
        'M 285 165 L 260 260 L 195 315 L 220 220 Z',
        'M 220 220 L 260 260',
      ],
    },
    {
      nombre: 'La bandera de la tripulación',
      trazos: [
        'M 145 100 L 145 385',
        'M 145 120 Q 205 85 265 120 Q 325 155 375 120 L 375 270 Q 325 305 265 270 Q 205 235 145 270',
        'M 230 165 L 300 235',
        'M 300 165 L 230 235',
        'M 110 385 L 185 385',
      ],
    },
    {
      nombre: 'El pez del cocinero',
      trazos: [
        'M 110 240 C 170 145 285 145 340 240 C 285 335 170 335 110 240 Z',
        'M 340 240 L 400 185 L 400 295 Z',
        'M 190 190 Q 225 240 190 290',
        'M 150 225 A 8 8 0 1 0 166 225 A 8 8 0 1 0 150 225',
        'M 230 170 L 265 130 L 290 180',
        'M 235 310 L 270 345 L 290 300',
      ],
    },
  ];

  // Estado actual.
  let retoActual = 0;
  let herramienta = 'lapiz';

  // Guardo el identificador del ratón, dedo o lápiz que dibuja.
  let punteroActivo = null;

  // Última posición del puntero.
  let puntoAnterior = null;

  // Funcion para rellena el lienzo con el color del papel.
  function prepararFondo(contextoDestino) {
    contextoDestino.save();

    contextoDestino.setTransform(1, 0, 0, 1, 0, 0);
    contextoDestino.fillStyle = COLOR_PAPEL;

    contextoDestino.fillRect(0, 0, contextoDestino.canvas.width, contextoDestino.canvas.height);

    contextoDestino.restore();
  }

  // Función para elimina el resultado anterior sin modificar ningún dibujo.
  function reiniciarPuntuacion() {
    puntuacion.textContent = '- / 100';
    progreso.setAttribute('aria-valuenow', '0');
    barra.style.width = '0%';

    mensaje.textContent = 'Cuando acabes el dibujo. Pulsa "valorar dibujo" para saber tu puntuación.';
  }

  // Función para finalizar el trazo y libera la captura del puntero.
  function cancelarTrazo() {
    const identificador = punteroActivo;

    punteroActivo = null;
    puntoAnterior = null;

    if (identificador !== null && lienzo.hasPointerCapture(identificador)) {
      lienzo.releasePointerCapture(identificador);
    }
  }

  // Función para limpiar el dibujo del jugador y su puntuación.
  function borrarDibujo() {
    cancelarTrazo();
    prepararFondo(contexto);
    reiniciarPuntuacion();
  }

  // Función para mostrar el reto a dibujar del modelo.
  function mostrarReferencia() {
    prepararFondo(contextoReferencia);
    contextoReferencia.save();

    contextoReferencia.scale(referencia.width / TAMANO_INICIAL, referencia.height / TAMANO_INICIAL);

    contextoReferencia.strokeStyle = COLOR_TINTA;
    contextoReferencia.lineWidth = GROSOR_LAPIZ;
    contextoReferencia.lineCap = 'round';
    contextoReferencia.lineJoin = 'round';

    const reto = retos[retoActual];

    reto.trazos.forEach((trazo) => {
      contextoReferencia.stroke(new Path2D(trazo));
    });

    contextoReferencia.restore();

    nombre.textContent = reto.nombre;

    referencia.setAttribute('aria-label', `Modelo a copiar: ${reto.nombre}`);
  }

  //Función para  convertir las coordenadas de la pantalla en coordenadas del canvas.
  function obtenerPunto(evento) {
    const limites = lienzo.getBoundingClientRect();

    return {
      x: ((evento.clientX - limites.left) * lienzo.width) / limites.width,
      y: ((evento.clientY - limites.top) * lienzo.height) / limites.height,
    };
  }

  // Función para unir dos posiciones mediante un segmento.
  function pintarSegmento(inicio, final) {
    const esGoma = herramienta === 'goma';

    // La goma pinta con el mismo blanco que el fondo.
    const color = esGoma ? COLOR_PAPEL : COLOR_TINTA;
    const ancho = esGoma ? GROSOR_GOMA : GROSOR_LAPIZ;

    contexto.strokeStyle = color;
    contexto.fillStyle = color;
    contexto.lineWidth = ancho;
    contexto.lineCap = 'round';
    contexto.lineJoin = 'round';

    contexto.beginPath();
    contexto.moveTo(inicio.x, inicio.y);
    contexto.lineTo(final.x, final.y);
    contexto.stroke();

    contexto.beginPath();
    contexto.arc(final.x, final.y, ancho / 2, 0, Math.PI * 2);
    contexto.fill();
  }

  // Al pulsar sobre el lienzo empieza un trazo
  lienzo.addEventListener('pointerdown', (evento) => {
    if (punteroActivo !== null || !evento.isPrimary || evento.button !== 0) {
      return;
    }

    evento.preventDefault();

    punteroActivo = evento.pointerId;
    puntoAnterior = obtenerPunto(evento);

    lienzo.setPointerCapture(punteroActivo);

    reiniciarPuntuacion();
    pintarSegmento(puntoAnterior, puntoAnterior);
  });

  // Dibuja mientras el puntero se mueve con el trazo activo.
  lienzo.addEventListener('pointermove', (evento) => {
    if (evento.pointerId !== punteroActivo || puntoAnterior === null) {
      return;
    }

    const puntoActual = obtenerPunto(evento);

    pintarSegmento(puntoAnterior, puntoActual);
    puntoAnterior = puntoActual;
  });

  // Termina el trazo cuando se suelta o cancela el puntero.
  function terminarTrazo(evento) {
    if (evento.pointerId !== punteroActivo) {
      return;
    }

    cancelarTrazo();
  }

  lienzo.addEventListener('pointerup', terminarTrazo);
  lienzo.addEventListener('pointercancel', terminarTrazo);
  lienzo.addEventListener('lostpointercapture', terminarTrazo);

  window.addEventListener('blur', cancelarTrazo);

  // Activa la herramienta elegida y actualizar su estado accesible.
  herramientas.forEach((boton) => {
    boton.addEventListener('click', () => {
      herramienta = boton.dataset.herramienta;

      herramientas.forEach((opcion) => {
        opcion.setAttribute('aria-pressed', String(opcion === boton));
      });
    });
  });

  // El botón de borrar conserva el reto actual.
  contenedor.querySelector('[data-borrar]').addEventListener('click', borrarDibujo);

  // El botón de nuevo reto avanza por los retos
  contenedor.querySelector('[data-nuevo]').addEventListener('click', () => {
    retoActual = (retoActual + 1) % retos.length;

    mostrarReferencia();
    borrarDibujo();

    mensaje.textContent = `Nuevo reto: ${retos[retoActual].nombre}.`;
  });

  // Función para reducir un lienzo a una cuadrícula de trazos y fondo.
  function obtenerTrazos(canvasOriginal) {
    const copia = document.createElement('canvas');

    copia.width = TAMANO_FINAL;
    copia.height = TAMANO_FINAL;

    const contextoCopia = copia.getContext('2d', {
      willReadFrequently: true,
    });

    contextoCopia.drawImage(canvasOriginal, 0, 0, TAMANO_FINAL, TAMANO_FINAL);

    const pixeles = contextoCopia.getImageData(0, 0, TAMANO_FINAL, TAMANO_FINAL).data;

    const trazos = new Uint8Array(TAMANO_FINAL * TAMANO_FINAL);

    for (let posicion = 0; posicion < trazos.length; posicion += 1) {
      const indice = posicion * 4;

      const luminosidad = (pixeles[indice] + pixeles[indice + 1] + pixeles[indice + 2]) / 3;

      trazos[posicion] = luminosidad < 200 ? 1 : 0;
    }

    return trazos;
  }

  // Función que calcula qué proporción de los trazos del reto
  // tiene un trazo cercano en el dibujo del jugador.
  function calcularCoincidencia(origen, destino) {
    let total = 0;
    let coincidencias = 0;

    for (let posicion = 0; posicion < origen.length; posicion += 1) {
      if (!origen[posicion]) {
        continue;
      }

      total += 1;

      const x = posicion % TAMANO_FINAL;
      const y = Math.floor(posicion / TAMANO_FINAL);
      let encontrado = false;

      for (let desplazamientoY = -ACEPTACION; desplazamientoY <= ACEPTACION && !encontrado; desplazamientoY += 1) {
        for (let desplazamientoX = -ACEPTACION; desplazamientoX <= ACEPTACION; desplazamientoX += 1) {
          const vecinoX = x + desplazamientoX;
          const vecinoY = y + desplazamientoY;

          const dentroDelLienzo = vecinoX >= 0 && vecinoX < TAMANO_FINAL && vecinoY >= 0 && vecinoY < TAMANO_FINAL;

          if (dentroDelLienzo && destino[vecinoY * TAMANO_FINAL + vecinoX]) {
            encontrado = true;
            break;
          }
        }
      }

      if (encontrado) {
        coincidencias += 1;
      }
    }

    return total === 0 ? 0 : coincidencias / total;
  }

  // Función para evaluar el dibujo y actualizar el texto y la barra de puntuación.
  function valorarDibujo() {
    cancelarTrazo();

    const modelo = obtenerTrazos(referencia);
    const dibujo = obtenerTrazos(lienzo);

    const cantidadDibujo = dibujo.reduce((total, valor) => total + valor, 0);

    if (cantidadDibujo === 0) {
      reiniciarPuntuacion();
      mensaje.textContent = 'El lienzo está vacío. Dibuja antes de valorar.';
      return;
    }

    const precision = calcularCoincidencia(dibujo, modelo);

    const cobertura = calcularCoincidencia(modelo, dibujo);

    const parecido = precision + cobertura === 0 ? 0 : (2 * precision * cobertura) / (precision + cobertura);

    const puntos = Math.min(100, Math.max(1, Math.round(parecido * 100)));

    puntuacion.textContent = `${puntos} / 100`;
    progreso.setAttribute('aria-valuenow', String(puntos));
    barra.style.width = `${puntos}%`;

    let comentario = 'Fíjate en el tamaño y la posición de las formas.';

    if (puntos >= 80) {
      comentario = '¡Buen trabajo! Tu dibujo se acerca mucho al reto.';
    } else if (puntos >= 50) {
      comentario = 'Vas por buen camino. Revisa los detalles.';
    }

    mensaje.textContent = `${puntos} puntos de 100. ${comentario}`;
  }

  contenedor.querySelector('[data-evaluar]').addEventListener('click', valorarDibujo);

  mostrarReferencia();
  borrarDibujo();
}
