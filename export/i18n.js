/*
 * Padennis export page: English and Spanish text.
 * English text is the key; t() gives the Spanish text when Spanish is on.
 * The card follows the watch app's language (lg=es in the link); without match
 * data the page follows the phone's language. Pure logic, runs in Node tests too.
 */
(function (root) {
  'use strict';

  var ES = {
    // Page
    'Padennis match card': 'Tarjeta de partido Padennis',
    'Your match card': 'Tu tarjeta del partido',
    'Match card': 'Tarjeta del partido',
    'Template': 'Plantilla',
    'Style': 'Estilo',
    'Save image': 'Guardar imagen',
    'Share': 'Compartir',
    'This page stores nothing and sends nothing. Your match data stays in the link.':
      'Esta página no guarda ni envía nada. Los datos del partido se quedan en el enlace.',
    'Open this page from the Padennis notification on your phone. You can also':
      'Abre esta página desde la notificación de Padennis en tu móvil. También puedes',
    'see an example card': 'ver una tarjeta de ejemplo',
    'Image saved. If nothing downloaded, press and hold the card to save it.':
      'Imagen guardada. Si no se ha descargado, mantén pulsada la tarjeta para guardarla.',
    'Sharing did not work here. Use Save image instead.':
      'Compartir no funciona aquí. Usa Guardar imagen.',
    'Could not make the image': 'No se pudo crear la imagen',
    'No match data in the link': 'No hay datos del partido en el enlace',
    'This link was made by a newer version of Padennis':
      'Este enlace es de una versión más nueva de Padennis',
    'The link is damaged': 'El enlace está dañado',

    // Templates
    'Result': 'Resultado',
    'Minimal': 'Mínima',
    'Match stats': 'Estadísticas',
    'Sets': 'Sets',
    'Time': 'Tiempo',
    'Fitness': 'Forma física',
    'Full': 'Completa',

    // Card
    'Padel': 'Pádel',
    'Tennis': 'Tenis',
    'Doubles': 'Dobles',
    'Singles': 'Individual',
    'Single set': 'Un set',
    'Best of 3': 'Al mejor de 3',
    'Best of 5': 'Al mejor de 5',
    'Advantage': 'Ventaja',
    'Golden point': 'Punto de oro',
    'Star point': 'Star point',
    'No-ad': 'Sin ventaja',
    'GOLDEN POINTS': 'PUNTOS DE ORO',
    'STAR POINTS': 'STAR POINTS',
    'DECIDING POINTS': 'PUNTOS DECISIVOS',
    'WON': 'GANADO',
    'LOST': 'PERDIDO',
    'DRAW': 'EMPATE',
    'US': 'NOS',
    'THEM': 'ELLOS',
    ' beat ': ' ganan a ',
    ' and ': ' y ',
    ' drew': ' empatan',
    'MATCH': 'SETS',
    'POINTS': 'PUNTOS',
    'GAMES': 'JUEGOS',
    'PLAY': 'JUEGO',
    'REST': 'DESCANSO',
    'Games': 'Juegos',
    'Points': 'Puntos',
    'TOTAL TIME': 'TIEMPO TOTAL',
    'Warm-up': 'Calentamiento',
    'Play': 'Juego',
    'Rest': 'Descanso',
    'Average rest': 'Descanso medio',
    'AVG HEART RATE': 'FC MEDIA',
    'MAX HR': 'FC MÁX',
    'HR DROP IN REST': 'BAJADA FC DESCANSO',
    'DISTANCE': 'DISTANCIA',
    'by': 'por',
    'AVG': 'MEDIA',
    'JAN': 'ENE', 'APR': 'ABR', 'AUG': 'AGO', 'DEC': 'DIC',
    'Dark': 'Oscuro', 'Light': 'Claro', 'Court': 'Pista', 'Bold': 'Intenso',
    'Match card, $1 template, $2 style': 'Tarjeta del partido, plantilla $1, estilo $2',
    '$1 style': 'Estilo $1'
  };

  var lang = 'en';

  function set(code) { lang = code === 'es' ? 'es' : 'en'; }
  function get() { return lang; }
  function t(s) {
    if (lang !== 'es') return s;
    var v = ES[s];
    return v === undefined ? s : v;
  }
  // The phone's language, for the page before any match data is read.
  function fromBrowser(languages) {
    var list = languages || [];
    return list.length && /^es\b/i.test(list[0]) ? 'es' : 'en';
  }

  var api = { set: set, get: get, t: t, fromBrowser: fromBrowser, ES: ES };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PadennisI18n = api;
})(this);
