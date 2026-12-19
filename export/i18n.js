/*
 * Padennis export page: English, Spanish, French, Italian and Portuguese text.
 * English text is the key; t() gives the text in the current language, or the
 * English text when a string has no translation. The page starts in the phone's
 * language (English when the phone's language is not one of these), and the
 * language button changes it. Pure logic, runs in Node tests too.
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
    'Beach volleyball': 'Vóley playa',
    'Table tennis': 'Tenis de mesa',
    'Single game': 'Un juego',
    'Best of 7': 'Al mejor de 7',
    'G (table tennis)': 'J',
    'GAMES (table tennis)': 'JUEGOS',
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
    'Dark': 'Oscuro', 'Light': 'Claro', 'Gear': 'Material', 'Table': 'Mesa', 'Session': 'Sesión', 'MATCHES': 'PARTIDOS',
    ' won': ' ganados', ' won (one)': ' ganado', ' lost': ' perdidos', ' lost (one)': ' perdido',
    ' drawn': ' empatados', ' drawn (one)': ' empatado',
    'GAMES HELD ON SERVE': 'JUEGOS GANADOS AL SAQUE', 'BREAKS OF SERVE': 'ROTURAS DE SAQUE',
    'MOST POINTS IN A ROW': 'MÁS PUNTOS SEGUIDOS',
    'WON ON OWN SERVE': 'PUNTOS GANADOS AL SAQUE', 'BIGGEST LEAD': 'MAYOR VENTAJA',
    'Court': 'Pista', 'Bold': 'Intenso',
    'Match card, $1 template, $2 style': 'Tarjeta del partido, plantilla $1, estilo $2',
    '$1 style': 'Estilo $1',
    'Language': 'Idioma'
  };

  var FR = {
    // Page
    'Padennis match card': 'Carte de match Padennis',
    'Your match card': 'Ta carte de match',
    'Match card': 'Carte de match',
    'Template': 'Modèle',
    'Style': 'Style',
    'Save image': 'Enregistrer l’image',
    'Share': 'Partager',
    'This page stores nothing and sends nothing. Your match data stays in the link.':
      'Cette page n’enregistre et n’envoie rien. Les données du match restent dans le lien.',
    'Open this page from the Padennis notification on your phone. You can also':
      'Ouvre cette page depuis la notification Padennis sur ton téléphone. Tu peux aussi',
    'see an example card': 'voir un exemple de carte',
    'Image saved. If nothing downloaded, press and hold the card to save it.':
      'Image enregistrée. Si rien n’a été téléchargé, appuie longuement sur la carte pour l’enregistrer.',
    'Sharing did not work here. Use Save image instead.':
      'Le partage ne fonctionne pas ici. Utilise Enregistrer l’image.',
    'Could not make the image': 'Impossible de créer l’image',
    'No match data in the link': 'Aucune donnée de match dans le lien',
    'This link was made by a newer version of Padennis':
      'Ce lien vient d’une version plus récente de Padennis',
    'The link is damaged': 'Le lien est endommagé',
    'Language': 'Langue',

    // Templates
    'Result': 'Résultat',
    'Minimal': 'Minimal',
    'Match stats': 'Statistiques',
    'Sets': 'Sets',
    'Time': 'Temps',
    'Fitness': 'Forme',
    'Full': 'Complète',

    // Card
    'Padel': 'Padel',
    'Tennis': 'Tennis',
    'Beach volleyball': 'Beach-volley',
    'Table tennis': 'Tennis de table',
    'Single game': 'Une manche',
    'Best of 7': 'Au meilleur des 7',
    'G (table tennis)': 'M',
    'GAMES (table tennis)': 'MANCHES',
    'Doubles': 'Double',
    'Singles': 'Simple',
    'Single set': 'Un set',
    'Best of 3': 'Au meilleur des 3',
    'Best of 5': 'Au meilleur des 5',
    'Advantage': 'Avantage',
    'Golden point': 'Point en or',
    'Star point': 'Star point',
    'No-ad': 'Sans avantage',
    'GOLDEN POINTS': 'POINTS EN OR',
    'STAR POINTS': 'STAR POINTS',
    'DECIDING POINTS': 'POINTS DÉCISIFS',
    'WON': 'GAGNÉ',
    'LOST': 'PERDU',
    'DRAW': 'ÉGALITÉ',
    'US': 'NOUS',
    'THEM': 'EUX',
    ' beat ': ' battent ',
    ' and ': ' et ',
    ' drew': ' à égalité',
    'MATCH': 'SETS',
    'POINTS': 'POINTS',
    'GAMES': 'JEUX',
    'PLAY': 'JEU',
    'REST': 'REPOS',
    'Games': 'Jeux',
    'Points': 'Points',
    'TOTAL TIME': 'TEMPS TOTAL',
    'Warm-up': 'Échauffement',
    'Play': 'Jeu',
    'Rest': 'Repos',
    'Average rest': 'Repos moyen',
    'AVG HEART RATE': 'FC MOYENNE',
    'MAX HR': 'FC MAX',
    'HR DROP IN REST': 'BAISSE FC AU REPOS',
    'DISTANCE': 'DISTANCE',
    'by': 'par',
    'AVG': 'MOY',
    'JAN': 'JANV', 'FEB': 'FÉVR', 'MAR': 'MARS', 'APR': 'AVR', 'MAY': 'MAI', 'JUN': 'JUIN',
    'JUL': 'JUIL', 'AUG': 'AOÛT', 'SEP': 'SEPT', 'OCT': 'OCT', 'NOV': 'NOV', 'DEC': 'DÉC',
    'Dark': 'Sombre', 'Light': 'Clair', 'Gear': 'Matériel', 'Table': 'Table', 'Session': 'Session', 'MATCHES': 'MATCHS',
    ' won': ' gagnés', ' won (one)': ' gagné', ' lost': ' perdus', ' lost (one)': ' perdu',
    ' drawn': ' nuls', ' drawn (one)': ' nul',
    'GAMES HELD ON SERVE': 'JEUX GAGNÉS AU SERVICE', 'BREAKS OF SERVE': 'BREAKS',
    'MOST POINTS IN A ROW': 'PLUS LONGUE SÉRIE DE POINTS',
    'WON ON OWN SERVE': 'POINTS GAGNÉS AU SERVICE', 'BIGGEST LEAD': 'PLUS GRAND ÉCART',
    'Court': 'Terrain', 'Bold': 'Vif',
    'Match card, $1 template, $2 style': 'Carte de match, modèle $1, style $2',
    '$1 style': 'Style $1'
  };

  var IT = {
    // Page
    'Padennis match card': 'Scheda partita Padennis',
    'Your match card': 'La tua scheda partita',
    'Match card': 'Scheda partita',
    'Template': 'Modello',
    'Style': 'Stile',
    'Save image': 'Salva immagine',
    'Share': 'Condividi',
    'This page stores nothing and sends nothing. Your match data stays in the link.':
      'Questa pagina non salva e non invia nulla. I dati della partita restano nel link.',
    'Open this page from the Padennis notification on your phone. You can also':
      'Apri questa pagina dalla notifica di Padennis sul telefono. Puoi anche',
    'see an example card': 'vedere una scheda di esempio',
    'Image saved. If nothing downloaded, press and hold the card to save it.':
      'Immagine salvata. Se non è stato scaricato nulla, tieni premuta la scheda per salvarla.',
    'Sharing did not work here. Use Save image instead.':
      'La condivisione non funziona qui. Usa Salva immagine.',
    'Could not make the image': 'Impossibile creare l’immagine',
    'No match data in the link': 'Nessun dato della partita nel link',
    'This link was made by a newer version of Padennis':
      'Questo link viene da una versione più recente di Padennis',
    'The link is damaged': 'Il link è danneggiato',
    'Language': 'Lingua',

    // Templates
    'Result': 'Risultato',
    'Minimal': 'Minimale',
    'Match stats': 'Statistiche',
    'Sets': 'Set',
    'Time': 'Tempo',
    'Fitness': 'Forma fisica',
    'Full': 'Completa',

    // Card
    'Padel': 'Padel',
    'Tennis': 'Tennis',
    'Beach volleyball': 'Beach volley',
    'Table tennis': 'Tennistavolo',
    'Single game': 'Un set',
    'Best of 7': 'Al meglio dei 7',
    'G (table tennis)': 'S',
    'GAMES (table tennis)': 'SET',
    'Doubles': 'Doppio',
    'Singles': 'Singolare',
    'Single set': 'Un set',
    'Best of 3': 'Al meglio dei 3',
    'Best of 5': 'Al meglio dei 5',
    'Advantage': 'Vantaggi',
    'Golden point': 'Punto d’oro',
    'Star point': 'Star point',
    'No-ad': 'Senza vantaggi',
    'GOLDEN POINTS': 'PUNTI D’ORO',
    'STAR POINTS': 'STAR POINT',
    'DECIDING POINTS': 'PUNTI DECISIVI',
    'WON': 'VINTA',
    'LOST': 'PERSA',
    'DRAW': 'PAREGGIO',
    'US': 'NOI',
    'THEM': 'LORO',
    ' beat ': ' battono ',
    ' and ': ' e ',
    ' drew': ' pareggiano',
    'MATCH': 'SET',
    'POINTS': 'PUNTI',
    'GAMES': 'GAME',
    'PLAY': 'GIOCO',
    'REST': 'PAUSA',
    'Games': 'Game',
    'Points': 'Punti',
    'TOTAL TIME': 'TEMPO TOTALE',
    'Warm-up': 'Riscaldamento',
    'Play': 'Gioco',
    'Rest': 'Pausa',
    'Average rest': 'Pausa media',
    'AVG HEART RATE': 'FC MEDIA',
    'MAX HR': 'FC MAX',
    'HR DROP IN REST': 'CALO FC IN PAUSA',
    'DISTANCE': 'DISTANZA',
    'by': 'di',
    'AVG': 'MEDIA',
    'JAN': 'GEN', 'FEB': 'FEB', 'MAR': 'MAR', 'APR': 'APR', 'MAY': 'MAG', 'JUN': 'GIU',
    'JUL': 'LUG', 'AUG': 'AGO', 'SEP': 'SET', 'OCT': 'OTT', 'NOV': 'NOV', 'DEC': 'DIC',
    'Dark': 'Scuro', 'Light': 'Chiaro', 'Gear': 'Attrezzi', 'Table': 'Tavolo', 'Session': 'Sessione', 'MATCHES': 'PARTITE',
    ' won': ' vinte', ' won (one)': ' vinta', ' lost': ' perse', ' lost (one)': ' persa',
    ' drawn': ' pareggiate', ' drawn (one)': ' pareggiata',
    'GAMES HELD ON SERVE': 'GAME VINTI AL SERVIZIO', 'BREAKS OF SERVE': 'BREAK',
    'MOST POINTS IN A ROW': 'PIÙ PUNTI DI FILA',
    'WON ON OWN SERVE': 'PUNTI VINTI AL SERVIZIO', 'BIGGEST LEAD': 'VANTAGGIO MASSIMO',
    'Court': 'Campo', 'Bold': 'Intenso',
    'Match card, $1 template, $2 style': 'Scheda partita, modello $1, stile $2',
    '$1 style': 'Stile $1'
  };

  var PT = {
    // Page
    'Padennis match card': 'Cartão do jogo Padennis',
    'Your match card': 'O teu cartão do jogo',
    'Match card': 'Cartão do jogo',
    'Template': 'Modelo',
    'Style': 'Estilo',
    'Save image': 'Guardar imagem',
    'Share': 'Partilhar',
    'This page stores nothing and sends nothing. Your match data stays in the link.':
      'Esta página não guarda nem envia nada. Os dados do jogo ficam no link.',
    'Open this page from the Padennis notification on your phone. You can also':
      'Abre esta página a partir da notificação do Padennis no telemóvel. Também podes',
    'see an example card': 'ver um cartão de exemplo',
    'Image saved. If nothing downloaded, press and hold the card to save it.':
      'Imagem guardada. Se nada foi transferido, mantém o cartão premido para o guardar.',
    'Sharing did not work here. Use Save image instead.':
      'A partilha não funciona aqui. Usa Guardar imagem.',
    'Could not make the image': 'Não foi possível criar a imagem',
    'No match data in the link': 'Não há dados do jogo no link',
    'This link was made by a newer version of Padennis':
      'Este link é de uma versão mais recente do Padennis',
    'The link is damaged': 'O link está danificado',
    'Language': 'Idioma',

    // Templates
    'Result': 'Resultado',
    'Minimal': 'Mínimo',
    'Match stats': 'Estatísticas',
    'Sets': 'Sets',
    'Time': 'Tempo',
    'Fitness': 'Forma física',
    'Full': 'Completo',

    // Card
    'Padel': 'Padel',
    'Tennis': 'Ténis',
    'Beach volleyball': 'Vólei de praia',
    'Table tennis': 'Ténis de mesa',
    'Single game': 'Um jogo',
    'Best of 7': 'À melhor de 7',
    'G (table tennis)': 'J',
    'GAMES (table tennis)': 'JOGOS',
    'Doubles': 'Pares',
    'Singles': 'Singulares',
    'Single set': 'Um set',
    'Best of 3': 'À melhor de 3',
    'Best of 5': 'À melhor de 5',
    'Advantage': 'Vantagem',
    'Golden point': 'Ponto de ouro',
    'Star point': 'Star point',
    'No-ad': 'Sem vantagem',
    'GOLDEN POINTS': 'PONTOS DE OURO',
    'STAR POINTS': 'STAR POINTS',
    'DECIDING POINTS': 'PONTOS DECISIVOS',
    'WON': 'GANHO',
    'LOST': 'PERDIDO',
    'DRAW': 'EMPATE',
    'US': 'NÓS',
    'THEM': 'ELES',
    ' beat ': ' vencem ',
    ' and ': ' e ',
    ' drew': ' empatam',
    'MATCH': 'SETS',
    'POINTS': 'PONTOS',
    'GAMES': 'JOGOS',
    'PLAY': 'JOGO',
    'REST': 'DESCANSO',
    'Games': 'Jogos',
    'Points': 'Pontos',
    'TOTAL TIME': 'TEMPO TOTAL',
    'Warm-up': 'Aquecimento',
    'Play': 'Jogo',
    'Rest': 'Descanso',
    'Average rest': 'Descanso médio',
    'AVG HEART RATE': 'FC MÉDIA',
    'MAX HR': 'FC MÁX',
    'HR DROP IN REST': 'DESCIDA FC NO DESCANSO',
    'DISTANCE': 'DISTÂNCIA',
    'by': 'por',
    'AVG': 'MÉDIA',
    'JAN': 'JAN', 'FEB': 'FEV', 'MAR': 'MAR', 'APR': 'ABR', 'MAY': 'MAI', 'JUN': 'JUN',
    'JUL': 'JUL', 'AUG': 'AGO', 'SEP': 'SET', 'OCT': 'OUT', 'NOV': 'NOV', 'DEC': 'DEZ',
    'Dark': 'Escuro', 'Light': 'Claro', 'Gear': 'Material', 'Table': 'Mesa', 'Session': 'Sessão', 'MATCHES': 'JOGOS',
    ' won': ' ganhos', ' won (one)': ' ganho', ' lost': ' perdidos', ' lost (one)': ' perdido',
    ' drawn': ' empatados', ' drawn (one)': ' empatado',
    'GAMES HELD ON SERVE': 'JOGOS GANHOS NO SERVIÇO', 'BREAKS OF SERVE': 'BREAKS',
    'MOST POINTS IN A ROW': 'MAIS PONTOS SEGUIDOS',
    'WON ON OWN SERVE': 'PONTOS GANHOS NO SERVIÇO', 'BIGGEST LEAD': 'MAIOR VANTAGEM',
    'Court': 'Campo', 'Bold': 'Intenso',
    'Match card, $1 template, $2 style': 'Cartão do jogo, modelo $1, estilo $2',
    '$1 style': 'Estilo $1'
  };

  var TABLES = { es: ES, fr: FR, it: IT, pt: PT };
  // The language button's list, each name in its own language.
  var LANGUAGES = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'fr', name: 'Français' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' }
  ];

  var lang = 'en';
  var table = null;

  function supported(code) {
    return code === 'en' || Object.prototype.hasOwnProperty.call(TABLES, code);
  }
  function set(code) {
    lang = supported(code) ? code : 'en';
    table = TABLES[lang] || null;
  }
  function get() { return lang; }
  function t(s) {
    if (!table) return s;
    var v = table[s];
    return v === undefined ? s : v;
  }
  // The phone's language: the first of its languages that the page has, else English.
  function fromBrowser(languages) {
    var list = languages || [];
    for (var i = 0; i < list.length; i++) {
      var code = String(list[i] || '').slice(0, 2).toLowerCase();
      if (supported(code)) return code;
    }
    return 'en';
  }

  var api = {
    set: set, get: get, t: t, fromBrowser: fromBrowser, supported: supported,
    LANGUAGES: LANGUAGES, TABLES: TABLES, ES: ES
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PadennisI18n = api;
})(this);
