/* Innovating Kids — Programación con bloques
   Juego para guiar al héroe armando un programa con bloques.
   Sin librerías: arrastrar y soltar con Pointer Events, o tocar un bloque para agregarlo. */
(function () {
  'use strict';

  // Capítulos: cada uno introduce una idea nueva de programación
  // Otras páginas pueden usar este mismo juego con sus propios niveles: window.IK_BLOQUES_CONFIG
  var CFG = window.IK_BLOQUES_CONFIG || null;
  var CHAPTERS = [
    { name: 'Secuencias', desc: 'Dar instrucciones en orden' },
    { name: 'Ciclos', desc: 'Repetir sin escribir de más' },
    { name: 'Condicionales', desc: 'Decidir según lo que pasa' },
    { name: 'Gran reto', desc: 'Usa todo lo que aprendiste' },
    { name: 'Trucos', desc: 'Crea tus propios bloques (funciones)', session: true },
    { name: 'Patrullas', desc: 'Trucos que deciden solos', session: true },
    { name: 'Expedición', desc: 'Mapas gigantes con todo', session: true }
  ];
  var B_MOVE = ['right', 'left', 'up', 'down'];
  var B_ATK = B_MOVE.concat(['attack']);
  var B_LOOP = B_ATK.concat(['repeat']);
  var B_IF = B_LOOP.concat(['ifEnemy']);
  var B_UNTIL = B_IF.concat(['untilGoal']);
  var B_ALL = B_UNTIL.concat(['ifPath']);
  var B_FN1 = B_LOOP.concat(['defFn', 'callFn']);
  var B_FN2 = B_ALL.concat(['defFn', 'callFn']);
  var B_ALLFN = B_FN2;

  // ---------- Niveles ----------
  // Leyenda: . camino  # obstáculo  H héroe  G gema  E slime  F bandera
  var LEVELS = [
    // Capítulo 1: Secuencias
    { ch: 0, name: 'Primeros pasos', goal: 'Lleva al héroe hasta la bandera.',
      hint: 'Arrastra el bloque "mover derecha" a tu programa (o tócalo) y presiona Ejecutar.',
      map: ['########', '########', '#H...F##', '########', '########', '########'], blocks: B_MOVE, best: 4 },
    { ch: 0, name: 'La vuelta', goal: 'El camino da vuelta. Llega a la bandera sin chocar.',
      hint: 'Cuenta los cuadros: primero a la derecha, luego hacia abajo y otra vez a la derecha.',
      map: ['########', '#H..####', '###.####', '###...F#', '########', '########'], blocks: B_MOVE, best: 7 },
    { ch: 0, name: 'Hacia arriba', goal: 'Esta vez la bandera está arriba. ¡Encuentra el camino!',
      hint: 'Usa "mover arriba" antes de ir a la derecha.',
      map: ['########', '#...F###', '#.######', '#H######', '########', '########'], blocks: B_MOVE, best: 5 },
    { ch: 0, name: 'Cazador de gemas', goal: 'Recoge todas las gemas y después llega a la bandera.',
      hint: 'Para recoger una gema solo pasa por encima de ella.',
      map: ['########', '#H.G.###', '####.###', '#F.G.###', '########', '########'], blocks: B_MOVE, best: 8 },
    { ch: 0, name: '¡Un slime!', goal: 'Un slime bloquea el camino. Derrótalo y llega a la bandera.',
      hint: 'Ponte junto al slime, mirando hacia él, y usa el bloque "atacar".',
      map: ['########', '########', '#H.E..F#', '########', '########', '########'], blocks: B_ATK, best: 6 },
    { ch: 0, name: 'Zigzag', goal: 'Recoge las gemas, derrota al slime y llega a la bandera.',
      hint: 'Divide el camino en partes: derecha, abajo, y otra vez derecha. El slime está al final.',
      map: ['########', '#H.G####', '###.####', '###.GEF#', '########', '########'], blocks: B_ATK, best: 8 },

    // Capítulo 2: Ciclos
    { ch: 1, name: 'El pasillo largo', goal: 'Llega a la bandera usando muy pocos bloques.',
      hint: 'El bloque "repetir" hace lo mismo varias veces. Mete "mover derecha" dentro y elige cuántas veces.',
      map: ['########', '########', 'H......F', '########', '########', '########'], blocks: B_LOOP, best: 2 },
    { ch: 1, name: 'La escalera', goal: 'Baja la escalera hasta la bandera.',
      hint: 'Busca el patrón que se repite: derecha, abajo, derecha, abajo…',
      map: ['H.######', '#..#####', '##..####', '###..###', '####..##', '#####.F#'], blocks: B_LOOP, best: 4 },
    { ch: 1, name: 'La vuelta al cuadro', goal: 'Recoge las 2 gemas y llega a la bandera con pocos bloques.',
      hint: 'Usa un "repetir" para cada lado: derecha, abajo, izquierda y arriba.',
      map: ['########', '#H...G##', '#F###.##', '#.###.##', '#G....##', '########'], blocks: B_LOOP, best: 8 },
    { ch: 1, name: 'Montaña', goal: 'Baja y luego sube hasta la bandera.',
      hint: 'Dos "repetir": uno con derecha y abajo, otro con derecha y arriba.',
      map: ['H.####F#', '#..##..#', '##....##', '###..###', '########', '########'], blocks: B_LOOP, best: 6 },
    { ch: 1, name: 'Fila de slimes', goal: 'Los slimes están en orden. Derrótalos con un "repetir".',
      hint: 'El patrón es: mover derecha, atacar, mover derecha. Al final da un paso más.',
      map: ['########', '########', 'H.E.E.EF', '########', '########', '########'], blocks: B_LOOP, best: 5 },
    { ch: 1, name: 'Escalones dobles', goal: 'Cada escalón tiene 2 pasos. Llega a la bandera.',
      hint: 'Dentro de un "repetir": derecha, derecha, abajo, abajo. ¿Cuántas veces se repite?',
      map: ['H..#####', '##.#####', '##...###', '####.###', '####..F#', '########'], blocks: B_LOOP, best: 7 },
    { ch: 1, name: 'Gemas en el techo', goal: 'Sube por cada gema y regresa al pasillo.',
      hint: 'Patrón: derecha, arriba, abajo, derecha. Repítelo 3 veces y da un paso más.',
      map: ['########', '#G#G#G##', 'H......F', '########', '########', '########'], blocks: B_LOOP, best: 6 },
    { ch: 1, name: 'Repetir dentro de repetir', goal: 'Las gemas están al fondo de cada cueva. ¡Recógelas todas!',
      hint: 'Puedes poner un "repetir" dentro de otro: derecha, sube 2, baja 2, derecha.',
      map: ['########', '#G#G#G##', '#.#.#.##', 'H......F', '########', '########'], blocks: B_LOOP, best: 8 },

    // Capítulo 3: Condicionales
    { ch: 2, name: 'Patrulla de slimes', goal: 'Hay slimes en el camino, pero no sabes dónde. Llega a la bandera.',
      hint: 'Dentro de "repetir": "si hay enemigo enfrente" con "atacar" adentro, y después "mover derecha".',
      map: ['########', '########', 'H.E..E.F', '########', '########', '########'], blocks: B_IF, best: 4 },
    { ch: 2, name: 'Slimes sorpresa', goal: 'Más slimes y una gema. El mismo programa sirve para todo el pasillo.',
      hint: 'Repite 7 veces: si hay enemigo enfrente, atacar; luego mover derecha.',
      map: ['########', '########', 'HE.EEG.F', '########', '########', '########'], blocks: B_IF, best: 4 },
    { ch: 2, name: 'Hasta la meta', goal: 'Un pasillo muy largo. Usa el bloque nuevo "repetir hasta llegar a la meta".',
      hint: 'Este bloque repite lo de adentro hasta que el héroe llega a la bandera. No tienes que contar.',
      map: ['##########', '##########', 'H........F', '##########', '##########'], blocks: B_UNTIL, best: 2 },
    { ch: 2, name: 'Escalera sin contar', goal: 'Baja la escalera sin contar los escalones.',
      hint: '"Repetir hasta llegar a la meta" con "mover derecha" y "mover abajo" adentro.',
      map: ['H.######', '#..#####', '##..####', '###..###', '####..##', '#####F##'], blocks: B_UNTIL, best: 3 },
    { ch: 2, name: 'El camino decide', goal: 'El camino cambia. Usa "si hay camino… si no…" para decidir.',
      hint: 'Repetir hasta la meta: si hay camino a la derecha, mover derecha; si no, mover abajo.',
      map: ['H..#####', '##.#####', '##....##', '#####.##', '#####..F', '########'], blocks: B_ALL, best: 4 },
    { ch: 2, name: 'Laberinto de gemas', goal: 'Recoge las gemas del laberinto con el mismo programa.',
      hint: 'El programa del nivel anterior funciona aquí. ¡Las gemas se recogen solas al pasar!',
      map: ['H.G#####', '##.#####', '##G..###', '####.###', '####G..F', '########'], blocks: B_ALL, best: 4 },
    { ch: 2, name: 'Slimes en el laberinto', goal: 'Ahora hay slimes en el laberinto. Combina las dos condiciones.',
      hint: 'Dentro de "repetir hasta la meta": primero "si hay enemigo enfrente → atacar", después "si hay camino a la derecha… si no…".',
      map: ['H.E#####', '##.#####', '##..E.##', '#####.##', '#####..F', '########'], blocks: B_ALL, best: 6 },
    { ch: 2, name: 'Laberinto al revés', goal: 'La bandera está arriba a la izquierda. ¡Cambia las direcciones!',
      hint: 'Si hay camino a la izquierda, mover izquierda; si no, mover arriba.',
      map: ['########', 'F..#####', '##.#####', '##....##', '#####.##', '#####..H'], blocks: B_ALL, best: 4 },

    // Capítulo 4: Gran reto
    { ch: 3, name: 'La gran aventura', goal: 'Recoge las gemas, derrota a los slimes y llega a la bandera.',
      hint: 'Divide el problema en partes: primero el camino de arriba, luego baja y regresa por abajo.',
      map: ['H.G.E..#', '######.#', '#F.E.G.#', '########', '########', '########'], blocks: B_ALL, best: 10 },
    { ch: 3, name: 'Fortaleza de slimes', goal: 'Un camino largo con gemas y slimes. Un solo programa para todo.',
      hint: 'Repetir hasta la meta: si hay enemigo, atacar; si hay camino a la derecha, avanzar; si no, bajar.',
      map: ['H.G.E.####', '#####.####', '#####G.E.#', '########.#', '########F#', '##########'], blocks: B_ALL, best: 6 },
    { ch: 3, name: 'El pozo', goal: 'Baja por el pozo derrotando a los slimes.',
      hint: 'Repetir hasta la meta: si hay enemigo enfrente, atacar; luego mover abajo.',
      map: ['###H####', '###.####', '###E####', '###.####', '###E####', '###G####', '###F####'], blocks: B_ALL, best: 4 },
    { ch: 3, name: 'Laberinto de cristal', goal: 'Un laberinto más grande. ¿Tu programa sigue funcionando?',
      hint: 'Si hay camino a la derecha, avanza; si no, baja. Repite hasta la meta.',
      map: ['HG..######', '###.######', '###.G..###', '######.###', '######G..F', '##########'], blocks: B_ALL, best: 4 },
    { ch: 3, name: 'Hacia la cima', goal: 'Empiezas abajo. Sube hasta la bandera.',
      hint: 'Prefiere subir: si hay camino arriba, mover arriba; si no, mover derecha.',
      map: ['########', '#####..F', '#####.##', '##....##', '##.#####', 'H..#####'], blocks: B_ALL, best: 4 },
    { ch: 3, name: 'Cuevas profundas', goal: 'Cada cueva tiene una gema al fondo. ¡Recógelas todas!',
      hint: 'Repite 3 veces: derecha, sube 3, baja 3, derecha. Al final, un paso más.',
      map: ['#G#G#G##', '#.#.#.##', '#.#.#.##', 'H......F', '########', '########'], blocks: B_ALL, best: 8 },
    { ch: 3, name: 'Mega laberinto', goal: 'El laberinto más largo, con gemas y slimes.',
      hint: 'El programa de "Fortaleza de slimes" te puede servir.',
      map: ['H.E..#####', '####.#####', '####G.E.##', '#######.##', '#######.##', '#######G.F', '##########'], blocks: B_ALL, best: 6 },
    { ch: 3, name: 'Gran final', goal: 'El último reto: sube, derrota a los slimes y recoge las gemas.',
      hint: 'Repetir hasta la meta: si hay enemigo, atacar; si hay camino arriba, subir; si no, avanzar a la derecha.',
      map: ['##########', '######G..F', '######.###', '###..E.###', '###G######', '###.######', 'H.E.######'], blocks: B_ALL, best: 6 },
    // Capítulo 5: Trucos (funciones) — sesión de 45 min
    { ch: 4, name: 'Mi primer truco', goal: "Hay 3 cuevas con gemas. Crea un truco para entrar y salir de una cueva.",
      hint: "Mete \"mover arriba, arriba, abajo, abajo\" en \"definir truco\". Luego usa \"hacer truco\" frente a cada cueva.",
      map: ['########', '##G#GG##', '##.#..##', 'H......F', '########', '########'], blocks: B_FN1, best: 15 },
    { ch: 4, name: 'Cuevas de abajo', goal: "Ahora las cuevas están abajo. Cambia tu truco.",
      hint: "El truco es: abajo, abajo, arriba, arriba. Úsalo en cada cueva.",
      map: ['########', 'H......F', '#.#.##.#', '#G#G##G#', '########', '########'], blocks: B_FN1, best: 15 },
    { ch: 4, name: 'El truco del slime', goal: "Los slimes aparecen sin orden. Haz un truco para derrotar y avanzar.",
      hint: "Truco: atacar, mover derecha, mover derecha. Úsalo cuando tengas un slime enfrente.",
      map: ['##########', '##########', 'HE..E.E..F', '##########', '##########'], blocks: B_FN1, best: 10 },
    { ch: 4, name: 'Torres de gemas', goal: "Torres altas con gemas en la punta. ¡Un truco te ahorra muchos bloques!",
      hint: "Truco: sube 3 y baja 3. Las torres están en distintos lugares: cuenta los pasos entre ellas.",
      map: ['#GG##G##', '#..##.##', '#..##.##', 'H......F', '########', '########'], blocks: B_FN1, best: 17 },
    { ch: 4, name: 'Repetir dentro del truco', goal: "Torres de 4 pisos. Usa \"repetir\" dentro del truco.",
      hint: "Dentro de \"definir truco\": repetir 4 veces subir y repetir 4 veces bajar.",
      map: ['##GG##G#', '##..##.#', '##..##.#', '##..##.#', 'H......F', '########'], blocks: B_FN1, best: 15 },
    { ch: 4, name: 'Slimes en las cuevas', goal: "Cada cueva tiene un slime cuidando la gema.",
      hint: "Truco: baja, ataca, baja 2, sube 3. Úsalo en cada cueva.",
      map: ['########', 'H......F', '#.##.#.#', '#E##E#E#', '#G##G#G#', '########'], blocks: B_FN1, best: 18 },
    { ch: 4, name: 'Puente de slimes', goal: "Un puente largo lleno de slimes. ¡Que tu truco haga el trabajo!",
      hint: "Truco: atacar y mover derecha. Úsalo cada vez que haya un slime junto a ti.",
      map: ['###########', '###########', 'H.E.EE..E.F', '###########', '###########'], blocks: B_FN1, best: 13 },
    { ch: 4, name: 'Reto de trucos', goal: "Cuevas, gemas y un slime. Usa todo lo que aprendiste de trucos.",
      hint: "Truco para las cuevas: arriba, arriba, abajo, abajo. No olvides atacar al slime.",
      map: ['##G#G##G##', '##.#.##.##', 'H.....E..F', '##########', '##########', '##########'], blocks: B_FN1, best: 18 },

    // Capítulo 6: Patrullas inteligentes — sesión de 45 min
    { ch: 5, name: 'Truco inteligente', goal: "Un truco que decide solo: si hay slime, ataca; luego avanza.",
      hint: "Truco: \"si hay enemigo enfrente → atacar\" y \"mover derecha\". Programa: \"repetir hasta la meta\" con \"hacer truco\".",
      map: ['############', '############', 'H.E..EE.E..F', '############', '############'], blocks: B_FN2, best: 6 },
    { ch: 5, name: 'Escalera vigilada', goal: "Una escalera con slimes. El truco revisa antes de cada paso.",
      hint: "Truco: si hay enemigo enfrente, atacar; mover derecha. Programa: repetir hasta la meta: hacer truco 2 veces y bajar 2.",
      map: ['H.E#####', '##.#####', '##..E###', '####.###', '####..E#', '######.#', '######F#'], blocks: B_FN2, best: 9 },
    { ch: 5, name: 'Laberinto con truco', goal: "Sigue el camino: el truco decide hacia dónde ir.",
      hint: "Truco: si hay camino a la derecha, mover derecha; si no, mover abajo. Repite hasta la meta.",
      map: ['H..#######', '##.#######', '##....####', '#####.####', '#####....#', '########.F'], blocks: B_FN2, best: 6 },
    { ch: 5, name: 'Gemas del laberinto', goal: "El laberinto tiene gemas y slimes. Mejora tu truco.",
      hint: "Truco: primero \"si hay enemigo → atacar\", luego \"si hay camino a la derecha… si no…\".",
      map: ['H.G#######', '##.#######', '##E.G.####', '#####.####', '#####E.G.#', '########.F'], blocks: B_FN2, best: 8 },
    { ch: 5, name: 'Cuevas en el laberinto', goal: "Hay cuevas con gemas a la mitad del camino.",
      hint: "Recorre el pasillo: en cada cueva usa el truco de subir y bajar. Puedes combinar trucos con \"repetir\".",
      map: ['#G##G#####', '#.##.#####', 'H.......##', '#######.##', '#######..F', '##########'], blocks: B_FN2, best: 18 },
    { ch: 5, name: 'El castillo de slimes', goal: "Un camino largo hacia abajo con slimes en las esquinas.",
      hint: "Truco: si hay enemigo, atacar; si hay camino abajo, bajar; si no, avanzar a la derecha.",
      map: ['H.E.######', '###.######', '###E######', '###.G.E.##', '#######.##', '#######.##', '#######F##'], blocks: B_FN2, best: 8 },
    { ch: 5, name: 'Patrulla final', goal: "Combina trucos y condiciones en el laberinto más largo del capítulo.",
      hint: "El truco de \"El castillo de slimes\" te puede servir. Primero ataca, luego decide.",
      map: ['H.E.G.####', '#####.####', '#####E####', '#####.G..#', '########.#', '########E#', '########.#', '########F#'], blocks: B_FN2, best: 8 },

    // Capítulo 7: Expedición final — sesión de 45 min
    { ch: 6, name: 'Expedición: el río', goal: "Cruza el gran mapa: recoge todo y llega a la meta.",
      hint: "Divide el mapa en partes: pasillo de arriba, bajada y pasillo de abajo hacia la izquierda.",
      map: ['H.G.E.G.E.#', '#########.#', '#F.G.E.G..#', '###########', '###########', '###########'], blocks: B_ALLFN, best: 15 },
    { ch: 6, name: 'Expedición: las torres', goal: "Muchas torres con gemas en un mapa gigante.",
      hint: "Un truco para cada torre (sube 2 y baja 2) y avanza entre ellas.",
      map: ['#G#G##G#G##G', '#.#.##.#.##.', 'H..........F', '############', '############', '############'], blocks: B_ALLFN, best: 21 },
    { ch: 6, name: 'Expedición: la mina', goal: "Una mina con caminos que bajan. Encuentra la salida.",
      hint: "Repite hasta la meta: si hay enemigo atacar; si hay camino abajo, bajar; si no, derecha.",
      map: ['H..E#######', '###.#######', '###.G.E####', '######.####', '######.G.##', '########.##', '########F##'], blocks: B_ALLFN, best: 8 },
    { ch: 6, name: 'Expedición: ida y vuelta', goal: "Ve por la gema del fondo y regresa por el otro camino.",
      hint: "Primero baja por la izquierda, recorre el fondo y sube por la derecha.",
      map: ['H#######F#', '.#######.#', '.#######.#', '..GE..GE.#', '##########', '##########'], blocks: B_ALLFN, best: 12 },
    { ch: 6, name: 'Expedición: el laberinto', goal: "El laberinto más grande. ¡Tu mejor programa!",
      hint: "Combina un truco con \"repetir hasta la meta\" y las dos condiciones.",
      map: ['H.E..#######', '####.#######', '####..G.E###', '########.###', '########..G#', '##########.#', '##########.F'], blocks: B_ALLFN, best: 8 },
    { ch: 6, name: 'Expedición: el tesoro final', goal: "El gran final: gemas, slimes, cuevas y un camino largo.",
      hint: "Usa un truco para las cuevas y \"repetir\" para el pasillo con slimes.",
      map: ['##G##G##G###', '##.##.##.###', 'H..........#', '##########.#', '#F.E.E.E...#', '############'], blocks: B_ALLFN, best: 27 }
  ];

  if (CFG) { CHAPTERS = CFG.chapters; LEVELS = CFG.levels; }

  var DIRS = {
    right: { dx: 1, dy: 0 },
    left: { dx: -1, dy: 0 },
    up: { dx: 0, dy: -1 },
    down: { dx: 0, dy: 1 }
  };

  var BLOCKS = {
    right: { label: 'mover derecha', icon: '→', cls: 'b-move', code: 'heroe.mover_derecha()' },
    left: { label: 'mover izquierda', icon: '←', cls: 'b-move', code: 'heroe.mover_izquierda()' },
    up: { label: 'mover arriba', icon: '↑', cls: 'b-move', code: 'heroe.mover_arriba()' },
    down: { label: 'mover abajo', icon: '↓', cls: 'b-move', code: 'heroe.mover_abajo()' },
    attack: { label: 'atacar', icon: '⚔', cls: 'b-act', code: 'heroe.atacar()' },
    repeat: { label: 'repetir', icon: '↻', cls: 'b-loop', container: true },
    ifEnemy: { label: 'si hay enemigo enfrente', icon: '?', cls: 'b-if', container: true, code: 'if heroe.hay_enemigo_enfrente():' },
    untilGoal: { label: 'repetir hasta llegar a la meta', icon: '⟳', cls: 'b-loop', container: true, code: 'while not heroe.en_la_meta():' },
    ifPath: { label: 'si hay camino … si no', icon: '?', cls: 'b-if', container: true, hasElse: true },
    defFn: { label: 'definir truco', icon: '★', cls: 'b-fn', container: true, code: 'def truco():' },
    callFn: { label: 'hacer truco', icon: '★', cls: 'b-fn', code: 'truco()' }
  };
  var SHORT = { right: 'derecha', left: 'izquierda', up: 'arriba', down: 'abajo', attack: 'atacar', repeat: 'repetir',
    ifEnemy: 'si enemigo', untilGoal: 'hasta la meta', ifPath: 'si hay camino', defFn: 'definir truco', callFn: 'hacer truco' };
  var SHORT_WORLD = { navidad: { attack: 'bola de nieve', ifEnemy: 'si muñeco' }, parque: { attack: 'espantar' }, jurasico: { attack: 'rugir', ifEnemy: 'si raptor', untilGoal: 'hasta el nido' }, criaturas: { attack: 'dar baya', ifEnemy: 'si nubarrón', untilGoal: 'hasta el campamento' }, ia: { attack: 'reparar', ifEnemy: 'si hay bug', untilGoal: 'hasta la base' } };
  // Nombres del código Python en algunos mundos (solo en la vista de código)
  var CODE_WORDS = { ia: [[/heroe\./g, ''], [/atacar\(\)/g, 'reparar()'], [/hay_enemigo_enfrente/g, 'hay_bug_enfrente'], [/en_la_meta/g, 'en_la_base']], criaturas: [[/heroe\./g, ''], [/atacar\(\)/g, 'dar_baya()'], [/hay_enemigo_enfrente/g, 'hay_nubarron_enfrente'], [/en_la_meta/g, 'en_el_campamento']], jurasico: [[/heroe\./g, ''], [/atacar\(\)/g, 'rugir()'], [/hay_enemigo_enfrente/g, 'hay_raptor_enfrente'], [/en_la_meta/g, 'en_el_nido']] };
  function codeWords(t) { var l = CODE_WORDS[prefs.world]; if (l) l.forEach(function (r) { t = t.replace(r[0], r[1]); }); return t; }
  function shortLabel(t) { var w = SHORT_WORLD[prefs.world]; return (w && w[t]) || SHORT[t] || t; }
  var PATH_DIRS = [['right', 'derecha', 'derecha'], ['left', 'izquierda', 'izquierda'], ['up', 'arriba', 'arriba'], ['down', 'abajo', 'abajo']];

  var MAX_BLOCKS = 40;
  var MAX_ACTIONS = 300;
  var STORE_KEY = (CFG && CFG.storeKey) || 'ik-bloques-v2';
  var TEACHER = /[?&]profe=1\b/.test(location.search);

  // ---------- Elementos ----------
  var $ = function (id) { return document.getElementById(id); };
  var canvas = $('game-canvas');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var paletteEl = $('palette');
  var workspace = $('workspace');
  var levelsEl = $('game-levels');
  var statusEl = $('game-status');
  var overlay = $('game-overlay');
  var runBtn = $('btn-run');
  var resetBtn = $('btn-reset');
  var clearBtn = $('btn-clear');
  var countEl = $('block-count');
  var codeOut = $('code-out');
  var hudEl = $('game-hud');
  var goalsEl = $('level-goals');
  var speedBtn = $('btn-speed');
  var fast = false;
  var indicator = document.createElement('div');
  indicator.className = 'ws-indicator';
  indicator.hidden = true;

  // ---------- Progreso (solo en este navegador) ----------
  var progress = {};
  try { progress = JSON.parse(localStorage.getItem(STORE_KEY) || '{}') || {}; } catch (e) { progress = {}; }
  function saveProgress() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) { /* sin almacenamiento */ }
    // Si el alumno entró al portal, js/progreso.js guarda esto en su cuenta
    document.dispatchEvent(new CustomEvent('ik:progreso', { detail: { juego: (CFG && CFG.juego) || 'bloques', niveles: progress, total: LEVELS.length } }));
  }
  // Avance guardado en el portal: se combina con el de este navegador (gana la mejor puntuación)
  document.addEventListener('ik:progreso-remoto', function (e) {
    var remoto = (e.detail && e.detail.niveles) || {}, cambio = false, subir = false;
    Object.keys(remoto).forEach(function (k) {
      var v = +remoto[k] || 0;
      if (v > (progress[k] || 0)) { progress[k] = v; cambio = true; }
    });
    Object.keys(progress).forEach(function (k) { if ((progress[k] || 0) > (+remoto[k] || 0)) subir = true; });
    if (cambio) { try { localStorage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (er) { /* sin almacenamiento */ } }
    if (subir) saveProgress();
    if (cambio && levelsEl) renderLevels();
  });
  var sfx = function (n) { if (window.IKAudio) window.IKAudio.play(n); };
  function isUnlocked(i) { return TEACHER || i === 0 || !!progress[i - 1]; }

  // ---------- Mundos, héroes y sprites (pixel art original) ----------
  var SPRITES = {
    piloto: {
      pal: { w: '#F4F7FA', k: '#1B2434', c: '#5FD3F3', o: '#F07A2A', O: '#C85A14', y: '#FFD23F', b: '#3A2A20' },
      rows: ['....wwww....', '...wwwwww...', '..wwkkkkww..', '..wwkcckww..', '..wwkkkkww..', '...wwwwww...',
        '..oooooooo..', '.ooyooooOoo.', '.oo.oooo.oo.', '....oooo....', '...oo..oo...', '...bb..bb...']
    },
    astronauta: {
      pal: { w: '#FFFFFF', W: '#C9D3DE', b: '#1F63C6', c: '#9FE3FF', r: '#E53935', g: '#8A97A8', k: '#2B3442' },
      rows: ['...wwwwww...', '..wwwwwwww..', '.wwbbbbbbww.', '.wwbcbbbbww.', '.wwbbbbbbww.', '..wwwwwwww..',
        '.gwwwrwwwWg.', '.gwwwwwwwWg.', '..wwwwwwww..', '...ww..ww...', '...ww..ww...', '...kk..kk...']
    },
    robot: {
      pal: { t: '#00A3AD', T: '#007A82', y: '#D9FBFF', k: '#0B2545', r: '#FF6B5B', g: '#8A97A8' },
      rows: ['.....rr.....', '.....kk.....', '...tttttt...', '..tyyyyyyt..', '..tykyykyt..', '..tyyyyyyt..',
        '...tttttt...', '..gTTTTTTg..', '.gg.TrrT.gg.', '....TTTT....', '...kk..kk...', '...kk..kk...']
    },
    caballero: {
      pal: { p: '#7E57C2', P: '#4B2A8A', g: '#FFD23F', k: '#1B1030', r: '#E53935', b: '#1F63C6', y: '#FFFFFF' },
      rows: ['.....rr.....', '....rr......', '...pppppp...', '..pggggggp..', '..pkkkkkkp..', '..pppppppp..',
        '.bbbPppPpp..', 'bbybbpppppp.', 'bbbbbpppp.p.', '.bbb.pPPp...', '....pp..pp..', '....kk..kk..']
    },
    droide: {
      pal: { r: '#D81B60', R: '#9C1047', w: '#FFFFFF', k: '#1B1B1B', y: '#FFD23F' },
      rows: ['..k......k..', '...k....k...', '...rrrrrr...', '..rrrrrrrr..', '.rrwwrrwwrr.', '.rrwkrrwkrr.',
        '.rrrrrrrrrr.', '.RrrryyrrrR.', '.R.rrrrrr.R.', '.R.R....R.R.', '...k....k...']
    },
    cristal: {
      pal: { c: '#4FC3F7', m: '#E040FB', w: '#FFFFFF', d: '#7B1FA2' },
      rows: ['.....cc.....', '....cmmc....', '...cmwmmc...', '..cmwmmmmc..', '..cmmmmmdc..', '...cmmmdc...', '....cmdc....', '.....cc.....']
    }
  };
  if (window.IK_SPRITES) Object.keys(window.IK_SPRITES).forEach(function (k) { if (!SPRITES[k]) SPRITES[k] = window.IK_SPRITES[k]; });
  var HEROES = [
    { id: 'ik', name: 'Héroe Innovating Kids' },
    { id: 'perro', name: 'Perrito' },
    { id: 'gato', name: 'Gatito' },
    { id: 'pirata', name: 'Pirata' },
    { id: 'ninja', name: 'Ninja' },
    { id: 'vikinga', name: 'Guerrera vikinga' },
    { id: 'elfo', name: 'Elfo' },
    { id: 'dino', name: 'Dino bebé' },
    { id: 'tricera', name: 'Triceratops' },
    { id: 'exploradora', name: 'Exploradora' },
    { id: 'explorador', name: 'Explorador' },
    { id: 'ajolin', name: 'Ajolín' },
    { id: 'byte', name: 'Byte, robot agente' },
    { id: 'chip', name: 'Chip, robot agente' },
    { id: 'xolin', name: 'Xolín' },
    { id: 'reno', name: 'Reno' },
    { id: 'piloto', name: 'Piloto espacial' },
    { id: 'astronauta', name: 'Astronauta' },
    { id: 'robot', name: 'Robot explorador' },
    { id: 'caballero', name: 'Caballero galáctico' }
  ];
  var WORLDS = [
    { id: 'bosque', name: 'Bosque' },
    { id: 'espacio', name: 'Espacio' },
    { id: 'parque', name: 'Parque' },
    { id: 'pirata', name: 'Isla pirata' },
    { id: 'castillo', name: 'Castillo' },
    { id: 'navidad', name: 'Navidad' },
    { id: 'jurasico', name: 'Jurásico' },
    { id: 'criaturas', name: 'Valle de criaturas' },
    { id: 'ia', name: 'Ciudad digital' }
  ];
  // Héroe que se elige solo al cambiar de mundo (si el niño no había elegido otro)
  var WORLD_HERO = { parque: 'perro', pirata: 'pirata', castillo: 'vikinga', espacio: 'astronauta', bosque: 'ik', navidad: 'elfo', jurasico: 'dino', criaturas: 'exploradora', ia: 'byte' };
  if (CFG && CFG.heroes) HEROES = HEROES.filter(function (h) { return CFG.heroes.indexOf(h.id) > -1; });
  if (CFG && CFG.world) WORLDS = WORLDS.filter(function (w) { return w.id === CFG.world; });
  var PREFS_KEY = (CFG && CFG.prefsKey) || 'ik-bloques-prefs';
  var prefs = { world: WORLDS[0].id === 'bosque' ? 'bosque' : WORLDS[0].id, hero: WORLD_HERO[WORLDS[0].id] || HEROES[0].id };
  try {
    var savedPrefs = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
    if (WORLDS.some(function (w) { return w.id === savedPrefs.world; })) prefs.world = savedPrefs.world;
    if (HEROES.some(function (h) { return h.id === savedPrefs.hero; })) prefs.hero = savedPrefs.hero;
  } catch (e) { /* sin almacenamiento */ }
  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch (e) { /* sin almacenamiento */ }
  }
  function space() { return prefs.world === 'espacio'; }

  // En el mundo espacial cambian los nombres: gemas → cristales, slimes → droides, bandera → portal
  var SPACE_WORDS = [
    [/todas las gemas/g, 'todos los cristales'], [/las gemas/g, 'los cristales'], [/una gema/g, 'un cristal'],
    [/gemas/g, 'cristales'], [/gema/g, 'cristal'], [/encima de ella/g, 'encima de él'],
    [/Gemas/g, 'Cristales'], [/Gema/g, 'Cristal'], [/Slimes/g, 'Droides'], [/Slime/g, 'Droide'],
    [/slimes/g, 'droides'], [/slime/g, 'droide'],
    [/a la bandera/g, 'al portal'], [/la bandera/g, 'el portal'], [/bandera/g, 'portal'],
    [/los árboles/g, 'los asteroides'], [/árboles/g, 'asteroides']
  ];
  var WORDS = {
    espacio: SPACE_WORDS,
    parque: [
      [/todas las gemas/g, 'todos los huesos'], [/las gemas/g, 'los huesos'], [/Las gemas/g, 'Los huesos'], [/una gema/g, 'un hueso'],
      [/las (\d+) gemas/g, 'los $1 huesos'], [/gemas/g, 'huesos'], [/gema/g, 'hueso'], [/encima de ella/g, 'encima de él'],
      [/Gemas/g, 'Huesos'], [/Gema/g, 'Hueso'], [/Slimes/g, 'Abejorros'], [/Slime/g, 'Abejorro'], [/slimes/g, 'abejorros'], [/slime/g, 'abejorro'],
      [/a la bandera/g, 'a la casita'], [/la bandera/g, 'la casita'], [/La bandera/g, 'La casita'], [/bandera/g, 'casita'],
      [/Derrótalo/g, 'Espántalo'], [/derrótalo/g, 'espántalo'], [/Derrota/g, 'Espanta'], [/derrota/g, 'espanta'],
      [/Derrotados/g, 'Espantados'], [/atacar/g, 'espantar'],
      [/los árboles/g, 'los arbustos'], [/árboles/g, 'arbustos']
    ],
    pirata: [
      [/gemas/g, 'monedas'], [/gema/g, 'moneda'], [/Gemas/g, 'Monedas'], [/Gema/g, 'Moneda'],
      [/Slimes/g, 'Cangrejos'], [/Slime/g, 'Cangrejo'], [/slimes/g, 'cangrejos'], [/slime/g, 'cangrejo'],
      [/hasta la bandera/g, 'hasta el cofre del tesoro'], [/a la bandera/g, 'al cofre del tesoro'], [/la bandera/g, 'el cofre'], [/La bandera/g, 'El cofre'], [/bandera/g, 'cofre'],
      [/los árboles/g, 'las rocas'], [/árboles/g, 'rocas']
    ],
    castillo: [
      [/gemas/g, 'llaves'], [/gema/g, 'llave'], [/Gemas/g, 'Llaves'], [/Gema/g, 'Llave'],
      [/Slimes/g, 'Murciélagos'], [/Slime/g, 'Murciélago'], [/slimes/g, 'murciélagos'], [/slime/g, 'murciélago'],
      [/a la bandera/g, 'a la puerta'], [/la bandera/g, 'la puerta'], [/La bandera/g, 'La puerta'], [/bandera/g, 'puerta'],
      [/los árboles/g, 'los muros'], [/árboles/g, 'muros']
    ],
    ia: [
      [/Recoge las gemas/g, 'Reúne los datos'], [/todas las gemas/g, 'todos los datos'], [/las gemas/g, 'los datos'], [/Las gemas/g, 'Los datos'], [/una gema/g, 'un dato'],
      [/las (\d+) gemas/g, 'los $1 datos'], [/gemas/g, 'datos'], [/gema/g, 'dato'], [/Gemas/g, 'Datos'], [/Gema/g, 'Dato'], [/encima de ella/g, 'encima de él'],
      [/Derrota a los slimes/g, 'Repara los bugs'], [/Derrótalo/g, 'Repáralo'], [/derrótalo/g, 'repáralo'], [/Derrota/g, 'Repara'], [/derrota/g, 'repara'], [/Derrotados/g, 'Reparados'],
      [/Slimes/g, 'Bugs'], [/Slime/g, 'Bug'], [/slimes/g, 'bugs'], [/slime/g, 'bug'],
      [/hasta la bandera/g, 'hasta la base'], [/a la bandera/g, 'a la base'], [/la bandera/g, 'la base'], [/La bandera/g, 'La base'], [/bandera/g, 'base'],
      [/si hay enemigo enfrente/g, 'si hay bug enfrente'], [/atacar/g, 'reparar'],
      [/los árboles/g, 'los servidores'], [/árboles/g, 'servidores']
    ],
    criaturas: [
      [/Recoge las gemas/g, 'Hazte amigo de las criaturas'], [/todas las gemas/g, 'todas las criaturas'], [/las gemas/g, 'las criaturas'], [/Las gemas/g, 'Las criaturas'], [/una gema/g, 'una criatura'],
      [/gemas/g, 'criaturas'], [/gema/g, 'criatura'], [/Gemas/g, 'Criaturas'], [/Gema/g, 'Criatura'],
      [/Derrota a los slimes/g, 'Alegra a los nubarrones'], [/Derrótalo/g, 'Dale una baya'], [/derrota/g, 'alegra'],
      [/Slimes/g, 'Nubarrones'], [/Slime/g, 'Nubarrón'], [/slimes/g, 'nubarrones'], [/slime/g, 'nubarrón'],
      [/hasta la bandera/g, 'hasta el campamento'], [/a la bandera/g, 'al campamento'], [/la bandera/g, 'el campamento'], [/La bandera/g, 'El campamento'], [/bandera/g, 'campamento'],
      [/si hay enemigo enfrente/g, 'si hay nubarrón enfrente'], [/atacar/g, 'dar baya'],
      [/los árboles/g, 'los árboles'], [/árboles/g, 'árboles']
    ],
    jurasico: [
      [/todas las gemas/g, 'todos los huevos'], [/las gemas/g, 'los huevos'], [/Las gemas/g, 'Los huevos'], [/una gema/g, 'un huevo'],
      [/las (\d+) gemas/g, 'los $1 huevos'], [/gemas/g, 'huevos'], [/gema/g, 'huevo'], [/encima de ella/g, 'encima de él'], [/Gemas/g, 'Huevos'], [/Gema/g, 'Huevo'],
      [/Derrota a los slimes/g, 'Asusta a los raptores'], [/Derrótalo/g, 'Asústalo'], [/derrota/g, 'asusta'],
      [/Slimes/g, 'Raptores'], [/Slime/g, 'Raptor'], [/slimes/g, 'raptores'], [/slime/g, 'raptor'],
      [/hasta la bandera/g, 'hasta el nido'], [/a la bandera/g, 'al nido'], [/la bandera/g, 'el nido'], [/La bandera/g, 'El nido'], [/bandera/g, 'nido'],
      [/si hay enemigo enfrente/g, 'si hay raptor enfrente'], [/atacar/g, 'rugir'],
      [/los árboles/g, 'las rocas'], [/árboles/g, 'rocas']
    ],
    navidad: [
      [/todas las gemas/g, 'todos los regalos'], [/las gemas/g, 'los regalos'], [/Las gemas/g, 'Los regalos'], [/una gema/g, 'un regalo'],
      [/las (\d+) gemas/g, 'los $1 regalos'], [/gemas/g, 'regalos'], [/gema/g, 'regalo'], [/encima de ella/g, 'encima de él'], [/Gemas/g, 'Regalos'], [/Gema/g, 'Regalo'],
      [/Derrota a los slimes/g, 'Detén a los muñecos de nieve'], [/Derrótalo/g, 'Lánzale una bola de nieve'], [/derrota/g, 'detén'],
      [/Slimes/g, 'Muñecos de nieve'], [/Slime/g, 'Muñeco de nieve'], [/slimes/g, 'muñecos de nieve'], [/slime/g, 'muñeco de nieve'],
      [/hasta la bandera/g, 'hasta el trineo'], [/a la bandera/g, 'al trineo'], [/la bandera/g, 'el trineo'], [/La bandera/g, 'El trineo'], [/bandera/g, 'trineo'],
      [/si hay enemigo enfrente/g, 'si hay muñeco enfrente'], [/atacar/g, 'lanzar bola de nieve'],
      [/los árboles/g, 'los pinos'], [/árboles/g, 'pinos']
    ]
  };
  function tr(text) {
    var list = WORDS[prefs.world];
    if (!list) return text;
    list.forEach(function (r) { text = text.replace(r[0], r[1]); });
    return text;
  }

  // ---------- Estado ----------
  var levelIndex = 0;
  var program = [];
  var selectedId = null; // contenedor elegido para agregar bloques con un toque
  var selectedBranch = 'body'; // 'body' o 'else' (rama "si no")
  var nextId = 1;
  var running = false;
  var timer = null;
  var game = null;
  var anim = null;
  var effects = [];

  // ---------- Programa (árbol de bloques) ----------
  function newNode(type) {
    var n = { id: 'b' + (nextId++), type: type };
    if (BLOCKS[type].container) n.body = [];
    if (type === 'repeat') n.n = 3;
    if (type === 'ifPath') { n.dir = 'right'; n.elseBody = []; }
    return n;
  }
  function kids(n) { return (n.body || []).concat(n.elseBody || []); }
  function branchList(n, branch) { return branch === 'else' ? n.elseBody : n.body; }
  function find(id, list, parent) {
    list = list || program;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return { list: list, index: i, node: list[i], parent: parent || null };
      var lists = [list[i].body, list[i].elseBody];
      for (var j = 0; j < 2; j++) {
        if (!lists[j]) continue;
        var r = find(id, lists[j], list[i]);
        if (r) return r;
      }
    }
    return null;
  }
  function countBlocks(list) {
    var c = 0;
    (list || program).forEach(function (n) { c += 1 + countBlocks(kids(n)); });
    return c;
  }
  function contains(node, id) {
    return kids(node).some(function (c) { return c.id === id || contains(c, id); });
  }

  // ---------- Paleta ----------
  function renderPalette() {
    paletteEl.innerHTML = '';
    LEVELS[levelIndex].blocks.forEach(function (type) {
      var def = BLOCKS[type];
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'pblk ' + def.cls + (def.container ? ' is-container' : '');
      b.dataset.type = type;
      b.innerHTML = '<span class="blk-icon" aria-hidden="true">' + def.icon + '</span><span class="pblk-long">' + tr(def.label) + (type === 'repeat' ? ' … veces' : '') + '</span><span class="pblk-short" aria-hidden="true">' + shortLabel(type) + '</span>';
      b.setAttribute('aria-label', 'Agregar bloque ' + tr(def.label));
      b.addEventListener('pointerdown', function (e) { pointerDown(e, { type: type }, b); });
      b.addEventListener('click', function () {
        if (justDragged) return;
        sfx('click');
        addBlock(type);
      });
      paletteEl.appendChild(b);
    });
  }

  function findType(type, list) {
    list = list || program;
    for (var i = 0; i < list.length; i++) {
      if (list[i].type === type) return list[i];
      var k = findType(type, kids(list[i]));
      if (k) return k;
    }
    return null;
  }
  function addBlock(type) {
    if (running) return;
    if (type === 'defFn' && findType('defFn')) { say('Ya tienes un truco. Mete los bloques dentro de "definir truco".'); return; }
    if (countBlocks() >= MAX_BLOCKS) { say('Tu programa ya tiene ' + MAX_BLOCKS + ' bloques. Prueba con "repetir".'); return; }
    var node = newNode(type);
    var target = program;
    if (type === 'defFn') { program.unshift(node); selectedId = node.id; selectedBranch = 'body'; renderWorkspace(); return; }
    if (selectedId) {
      var loc = find(selectedId);
      if (loc && loc.node.body) target = branchList(loc.node, selectedBranch) || loc.node.body; else selectedId = null;
    }
    target.push(node);
    renderWorkspace();
  }

  // ---------- Área de trabajo ----------
  function renderWorkspace() {
    workspace.innerHTML = '';
    if (!program.length) {
      var empty = document.createElement('p');
      empty.className = 'ws-empty';
      empty.textContent = 'Arrastra aquí los bloques o tócalos para agregarlos.';
      workspace.appendChild(empty);
    }
    program.forEach(function (n) { workspace.appendChild(renderNode(n)); });
    workspace.appendChild(indicator);
    var c = countBlocks();
    countEl.textContent = c + (c === 1 ? ' bloque' : ' bloques');
    renderGoals();
    var ordered = program.filter(function (n) { return n.type === 'defFn'; }).concat(program.filter(function (n) { return n.type !== 'defFn'; }));
    codeOut.textContent = codeWords(toCode(ordered, '')) || '# Tu programa está vacío';
    if (window.IKBloques) emit('change');
  }

  function renderNode(node) {
    var def = BLOCKS[node.type];
    var el = document.createElement('div');
    el.className = 'blk ' + def.cls + (def.container ? ' is-container' : '') + (node.id === selectedId && selectedBranch === 'body' ? ' is-selected' : '');
    el.dataset.id = node.id;

    var head = document.createElement('div');
    head.className = 'blk-head';
    var grip = document.createElement('span');
    grip.className = 'blk-label';
    grip.innerHTML = '<span class="blk-icon" aria-hidden="true">' + def.icon + '</span><span>' + (node.type === 'ifPath' ? 'si hay camino hacia' : tr(def.label)) + '</span>';
    head.appendChild(grip);

    if (node.type === 'ifPath') {
      var dsel = document.createElement('select');
      dsel.className = 'blk-num blk-dir';
      dsel.setAttribute('aria-label', 'Dirección del camino');
      PATH_DIRS.forEach(function (d) {
        var o = document.createElement('option');
        o.value = d[0]; o.textContent = d[1];
        if (d[0] === node.dir) o.selected = true;
        dsel.appendChild(o);
      });
      dsel.addEventListener('change', function () { node.dir = dsel.value; renderWorkspace(); });
      dsel.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      head.appendChild(dsel);
    }

    if (node.type === 'repeat') {
      var sel = document.createElement('select');
      sel.className = 'blk-num';
      sel.setAttribute('aria-label', 'Número de veces');
      for (var i = 2; i <= 10; i++) {
        var o = document.createElement('option');
        o.value = i; o.textContent = i;
        if (i === node.n) o.selected = true;
        sel.appendChild(o);
      }
      sel.addEventListener('change', function () { node.n = parseInt(sel.value, 10); renderWorkspace(); });
      sel.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      head.appendChild(sel);
      var veces = document.createElement('span');
      veces.textContent = 'veces';
      head.appendChild(veces);
    }

    var del = document.createElement('button');
    del.type = 'button';
    del.className = 'blk-del';
    del.setAttribute('aria-label', 'Quitar bloque ' + def.label);
    del.innerHTML = '<span aria-hidden="true">×</span>';
    del.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    del.addEventListener('click', function () { if (!running) removeNode(node.id); });
    head.appendChild(del);

    head.addEventListener('pointerdown', function (e) { pointerDown(e, { id: node.id }, el); });
    if (def.container) {
      head.addEventListener('click', function (e) {
        if (justDragged || e.target.closest('select, button')) return;
        selectedId = selectedId === node.id && selectedBranch === 'body' ? null : node.id;
        selectedBranch = 'body';
        renderWorkspace();
        if (selectedId) say('Los bloques que toques se agregarán dentro de "' + (node.type === 'ifPath' ? 'si hay camino' : def.label) + '". Toca otra vez para salir.');
      });
    }
    el.appendChild(head);

    if (def.container) {
      el.appendChild(renderSlot(node, 'body'));
      if (def.hasElse) {
        var mid = document.createElement('div');
        mid.className = 'blk-mid' + (node.id === selectedId && selectedBranch === 'else' ? ' is-selected' : '');
        mid.innerHTML = '<span>si no</span>';
        mid.addEventListener('pointerdown', function (e) { pointerDown(e, { id: node.id }, el); });
        mid.addEventListener('click', function () {
          if (justDragged) return;
          var same = selectedId === node.id && selectedBranch === 'else';
          selectedId = same ? null : node.id;
          selectedBranch = 'else';
          renderWorkspace();
          if (!same) say('Los bloques que toques se agregarán en "si no". Toca otra vez para salir.');
        });
        el.appendChild(mid);
        el.appendChild(renderSlot(node, 'else'));
      }
      var foot = document.createElement('div');
      foot.className = 'blk-foot';
      el.appendChild(foot);
    }
    return el;
  }

  function renderSlot(node, branch) {
    var list = branchList(node, branch);
    var slot = document.createElement('div');
    slot.className = 'blk-slot';
    slot.dataset.id = node.id;
    slot.dataset.branch = branch;
    if (!list.length) {
      var ph = document.createElement('div');
      ph.className = 'slot-empty';
      ph.textContent = 'pon bloques aquí';
      slot.appendChild(ph);
    }
    list.forEach(function (c) { slot.appendChild(renderNode(c)); });
    return slot;
  }

  function removeNode(id) {
    var loc = find(id);
    if (!loc) return;
    loc.list.splice(loc.index, 1);
    if (selectedId && (selectedId === id || !find(selectedId))) selectedId = null;
    renderWorkspace();
  }

  function toCode(list, pad) {
    return list.map(function (n) {
      if (n.type === 'repeat') {
        return pad + 'for i in range(' + n.n + '):\n' + (toCode(n.body, pad + '    ') || pad + '    pass');
      }
      if (n.type === 'defFn') {
        return pad + 'def truco():\n' + (toCode(n.body, pad + '    ') || pad + '    pass') + '\n';
      }
      if (n.type === 'ifEnemy' || n.type === 'untilGoal') {
        return pad + BLOCKS[n.type].code + '\n' + (toCode(n.body, pad + '    ') || pad + '    pass');
      }
      if (n.type === 'ifPath') {
        var dn = PATH_DIRS.filter(function (d) { return d[0] === n.dir; })[0][2];
        return pad + "if heroe.hay_camino('" + dn + "'):\n" + (toCode(n.body, pad + '    ') || pad + '    pass') +
          '\n' + pad + 'else:\n' + (toCode(n.elseBody, pad + '    ') || pad + '    pass');
      }
      return pad + BLOCKS[n.type].code;
    }).join('\n');
  }

  // ---------- Arrastrar y soltar ----------
  var drag = null;
  var justDragged = false;

  function pointerDown(e, source, el) {
    if (running || (e.button !== undefined && e.button !== 0)) return;
    drag = { source: source, el: el, startX: e.clientX, startY: e.clientY, active: false, pointerId: e.pointerId, target: null };
    window.addEventListener('pointermove', pointerMove);
    window.addEventListener('pointerup', pointerUp);
    window.addEventListener('pointercancel', cancelDrag);
  }

  function pointerMove(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (!drag.active) {
      if (Math.abs(e.clientX - drag.startX) + Math.abs(e.clientY - drag.startY) < 8) return;
      drag.active = true;
      var label = drag.source.type ? BLOCKS[drag.source.type] : BLOCKS[find(drag.source.id).node.type];
      var ghost = document.createElement('div');
      ghost.className = 'drag-ghost pblk ' + label.cls;
      ghost.innerHTML = '<span class="blk-icon" aria-hidden="true">' + label.icon + '</span><span>' + label.label + '</span>';
      document.body.appendChild(ghost);
      drag.ghost = ghost;
      if (drag.source.id) { drag.el.classList.add('is-dragging'); document.body.classList.add('dragging-existing'); }
      document.body.classList.add('is-dragging-block');
    }
    e.preventDefault();
    drag.ghost.style.transform = 'translate(' + (e.clientX + 12) + 'px,' + (e.clientY + 8) + 'px)';
    drag.target = computeTarget(e.clientX, e.clientY);
    showIndicator(drag.target);
    autoScroll(e.clientY);
  }

  function autoScroll(y) {
    var r = workspace.getBoundingClientRect();
    if (y > r.top && y < r.top + 30) workspace.scrollTop -= 12;
    else if (y < r.bottom && y > r.bottom - 30) workspace.scrollTop += 12;
  }

  function pointerUp(e) {
    if (!drag || e.pointerId !== drag.pointerId) return;
    var wasActive = drag.active;
    if (wasActive) {
      var t = drag.target;
      if (t && t.trash && drag.source.id) {
        removeNode(drag.source.id);
      } else if (t && !t.trash) {
        drop(t);
      }
      justDragged = true;
      setTimeout(function () { justDragged = false; }, 0);
    }
    cleanupDrag();
  }

  function cancelDrag() { cleanupDrag(); }

  function cleanupDrag() {
    window.removeEventListener('pointermove', pointerMove);
    window.removeEventListener('pointerup', pointerUp);
    window.removeEventListener('pointercancel', cancelDrag);
    if (drag && drag.ghost) drag.ghost.remove();
    if (drag && drag.el) drag.el.classList.remove('is-dragging');
    document.body.classList.remove('is-dragging-block', 'dragging-existing');
    indicator.hidden = true;
    drag = null;
  }

  function computeTarget(x, y) {
    var el = document.elementFromPoint(x, y);
    if (!el) return null;
    if (el.closest('.palette')) return drag.source.id ? { trash: true } : null;
    if (!workspace.contains(el)) return null;
    if (drag.source.id && drag.el.contains(el)) return null;

    var blk = el.closest('.blk');
    var empty = el.closest('.slot-empty');
    var slot = el.closest('.blk-slot');
    if (empty) {
      var c = find(empty.parentNode.dataset.id);
      return c ? { list: branchList(c.node, empty.parentNode.dataset.branch), index: 0, ref: empty, pos: 'top', owner: c.node.id } : null;
    }
    if (blk) {
      var loc = find(blk.dataset.id);
      if (!loc) return null;
      var head = el.closest('.blk-head');
      var isSlotItself = slot && slot.closest('.blk') === blk;
      if (loc.node.body && head && head.parentNode === blk) {
        var hr = head.getBoundingClientRect();
        if (y < hr.top + hr.height / 2) return target(loc, loc.index, blk, 'top');
        return { list: loc.node.body, index: 0, ref: head, pos: 'bottom', owner: loc.node.id };
      }
      if (loc.node.body && isSlotItself) {
        var last = slot.lastElementChild;
        var bl = branchList(loc.node, slot.dataset.branch);
        return { list: bl, index: bl.length, ref: last, pos: 'bottom', owner: loc.node.id };
      }
      var midEl = el.closest('.blk-mid');
      if (midEl && midEl.parentNode === blk) {
        return { list: loc.node.elseBody, index: 0, ref: midEl, pos: 'bottom', owner: loc.node.id };
      }
      if (el.closest('.blk-foot') && el.closest('.blk-foot').parentNode === blk) {
        return target(loc, loc.index + 1, blk, 'bottom');
      }
      var r = blk.getBoundingClientRect();
      if (y < r.top + r.height / 2) return target(loc, loc.index, blk, 'top');
      return target(loc, loc.index + 1, blk, 'bottom');
    }
    var lastRoot = null;
    for (var i = workspace.children.length - 1; i >= 0; i--) {
      if (workspace.children[i].classList.contains('blk')) { lastRoot = workspace.children[i]; break; }
    }
    return { list: program, index: program.length, ref: lastRoot, pos: lastRoot ? 'bottom' : 'start', owner: null };
  }

  function target(loc, index, ref, pos) {
    return { list: loc.list, index: index, ref: ref, pos: pos, owner: loc.parent ? loc.parent.id : null };
  }

  function showIndicator(t) {
    if (!t || t.trash) { indicator.hidden = true; return; }
    var wr = workspace.getBoundingClientRect();
    var top, left, width;
    if (t.ref) {
      var r = t.ref.getBoundingClientRect();
      top = (t.pos === 'top' ? r.top : r.bottom) - wr.top + workspace.scrollTop;
      left = r.left - wr.left;
      width = r.width;
    } else {
      top = 12 + workspace.scrollTop; left = 12; width = wr.width - 24;
    }
    indicator.style.top = (top - 2) + 'px';
    indicator.style.left = left + 'px';
    indicator.style.width = Math.max(60, width) + 'px';
    indicator.hidden = false;
  }

  function drop(t) {
    if (drag.source.id) {
      var loc = find(drag.source.id);
      if (!loc) return;
      if (t.owner && (t.owner === loc.node.id || contains(loc.node, t.owner))) return;
      var idx = t.index;
      if (loc.list === t.list && loc.index < idx) idx--;
      loc.list.splice(loc.index, 1);
      t.list.splice(idx, 0, loc.node);
    } else {
      if (countBlocks() >= MAX_BLOCKS) { say('Tu programa ya tiene ' + MAX_BLOCKS + ' bloques. Prueba con "repetir".'); return; }
      if (drag.source.type === 'defFn' && findType('defFn')) { say('Ya tienes un truco. Mete los bloques dentro de "definir truco".'); return; }
      t.list.splice(t.index, 0, newNode(drag.source.type));
    }
    renderWorkspace();
  }

  // ---------- Juego ----------
  function loadGame() {
    var L = LEVELS[levelIndex];
    var g = { rows: L.map.length, cols: L.map[0].length, walls: {}, gems: {}, enemies: {}, gemTotal: 0, hero: null, flag: null, dir: 'right', failed: false, actions: 0, moves: 0, enemyTotal: 0 };
    L.map.forEach(function (row, y) {
      row.split('').forEach(function (ch, x) {
        var k = x + ',' + y;
        if (ch === '#') g.walls[k] = true;
        else if (ch === 'H') g.hero = { x: x, y: y };
        else if (ch === 'G') { g.gems[k] = true; g.gemTotal++; }
        else if (ch === 'E') { g.enemies[k] = true; g.enemyTotal++; }
        else if (ch === 'F') g.flag = { x: x, y: y };
      });
    });
    game = g;
    anim = null;
    effects = [];
    updateHud();
    draw();
  }
  function gemsLeft() { return Object.keys(game.gems).length; }
  function atFlag() { return game.hero.x === game.flag.x && game.hero.y === game.flag.y; }
  function frontKey() {
    var d = DIRS[game.dir];
    return (game.hero.x + d.dx) + ',' + (game.hero.y + d.dy);
  }
  function blocked(x, y) {
    return x < 0 || y < 0 || x >= game.cols || y >= game.rows || game.walls[x + ',' + y];
  }

  // Ejecuta el programa paso a paso (cada "yield" es una acción animada)
  var fnDepth = 0;
  function* exec(list) {
    for (var i = 0; i < list.length; i++) {
      var n = list[i];
      if (game.failed) return;
      if (n.type === 'defFn') continue; // la definición no se ejecuta sola
      if (n.type === 'callFn') {
        var def = findType('defFn');
        yield { highlight: n.id, wait: true };
        if (!def) { fail('Usaste "hacer truco", pero todavía no defines el truco. Agrega "definir truco" con bloques adentro.'); return; }
        if (fnDepth > 6) { fail('El truco se llama a sí mismo sin parar. Quita "hacer truco" de adentro de "definir truco".'); return; }
        fnDepth++;
        yield* exec(def.body);
        fnDepth--;
        if (game.failed || game.won) return;
        continue;
      }
      if (n.type === 'repeat') {
        for (var k = 0; k < n.n; k++) {
          yield { highlight: n.id, wait: true };
          yield* exec(n.body);
          if (game.failed || game.won) return;
        }
      } else if (n.type === 'ifEnemy') {
        yield { highlight: n.id, wait: true };
        if (game.enemies[frontKey()]) yield* exec(n.body);
      } else if (n.type === 'untilGoal') {
        var guard = 0;
        while (!atFlag()) {
          var before = game.actions;
          yield { highlight: n.id, wait: true };
          yield* exec(n.body);
          if (game.failed || game.won) return;
          if (game.actions === before || ++guard > 150) {
            fail('El héroe no avanza dentro de "repetir hasta llegar a la meta". Revisa los bloques de adentro.');
            yield { highlight: n.id, wait: true };
            return;
          }
        }
      } else if (n.type === 'ifPath') {
        yield { highlight: n.id, wait: true };
        var d = DIRS[n.dir];
        if (!blocked(game.hero.x + d.dx, game.hero.y + d.dy)) yield* exec(n.body);
        else yield* exec(n.elseBody);
      } else {
        yield { highlight: n.id, action: n.type };
      }
      if (game.failed || game.won) return;
    }
  }

  function doAction(type) {
    game.actions++;
    if (game.actions > MAX_ACTIONS) return fail('El programa es demasiado largo. Revisa tus bloques "repetir".');
    var h = game.hero;
    if (DIRS[type]) {
      game.dir = type;
      var nx = h.x + DIRS[type].dx, ny = h.y + DIRS[type].dy;
      if (blocked(nx, ny)) { bump(nx, ny); sfx('bump'); game.failKind = 'choque'; return fail('¡Ups! El héroe chocó. Revisa hacia dónde se mueve.'); }
      if (game.enemies[nx + ',' + ny]) { bump(nx, ny); sfx('bump'); game.failKind = 'enemigo'; return fail('¡Un slime bloquea el camino! Usa "atacar" antes de avanzar.'); }
      sfx('step');
      anim = { fx: h.x, fy: h.y, tx: nx, ty: ny, start: performance.now(), dur: stepMs() * 0.8 };
      h.x = nx; h.y = ny;
      game.moves++;
      var k = nx + ',' + ny;
      if (game.gems[k]) { delete game.gems[k]; effects.push({ kind: 'gem', x: nx, y: ny, start: performance.now() }); sfx('item'); }
      if (game.flag.x === nx && game.flag.y === ny && gemsLeft() === 0) game.won = true;
    } else if (type === 'attack') {
      var fk = frontKey();
      var p = fk.split(',');
      effects.push({ kind: 'slash', x: +p[0], y: +p[1], start: performance.now() });
      sfx(prefs.hero === 'perro' ? 'woof' : prefs.hero === 'gato' ? 'meow' : (prefs.hero === 'dino' || prefs.hero === 'tricera') ? 'roar' : (prefs.world === 'criaturas' || prefs.world === 'ia') ? 'ok' : 'hit');
      if (game.enemies[fk]) {
        delete game.enemies[fk];
        effects.push({ kind: 'poof', x: +p[0], y: +p[1], start: performance.now() });
      }
    }
  }
  function afterAction() { updateHud(); }
  function bump(x, y) { effects.push({ kind: 'bump', x: x, y: y, start: performance.now() }); }
  function fail(msg) { game.failed = msg; }

  function emit(type, extra) {
    var d = { type: type, level: levelIndex, count: countBlocks() };
    if (extra) Object.keys(extra).forEach(function (k) { d[k] = extra[k]; });
    document.dispatchEvent(new CustomEvent('ik:bloques', { detail: d }));
  }
  function stepMs() { return fast ? 190 : 420; }

  function run() {
    if (running) return;
    if (window.IKBloques && typeof window.IKBloques.beforeRun === 'function' && window.IKBloques.beforeRun() === false) return;
    if (!program.length) { say('Primero agrega bloques a tu programa.'); emit('empty'); return; }
    hideOverlay();
    loadGame();
    fnDepth = 0;
    running = true;
    document.body.classList.add('game-running');
    runBtn.disabled = true;
    say('Ejecutando tu programa…');
    clearMarks();
    emit('run');
    if (window.innerWidth <= 640) {
      var wrapEl = canvas.parentNode, rct = wrapEl.getBoundingClientRect();
      if (rct.top < 0 || rct.bottom > window.innerHeight) wrapEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    var gen = exec(program);
    function tick() {
      if (!running) return;
      var r = gen.next();
      clearHighlight();
      if (r.done || game.failed || game.won) { finish(); return; }
      highlight(r.value.highlight);
      game.lastId = r.value.highlight;
      if (r.value.action) { doAction(r.value.action); afterAction(); }
      if (game.failed && !game.failId) game.failId = r.value.highlight;
      if (game.failed || game.won) { timer = setTimeout(finish, stepMs()); return; }
      timer = setTimeout(tick, r.value.wait ? stepMs() / 3 : stepMs());
    }
    tick();
  }

  function finish() {
    running = false;
    document.body.classList.remove('game-running');
    runBtn.disabled = false;
    clearHighlight();
    if (game.failed) { say(game.failed); showOverlay(false, game.failed); sfx('lose'); markFail(game.failId); emit('fail', { msg: game.failed, kind: game.failKind || 'otro', id: game.failId }); return; }
    if (game.won) {
      sfx(prefs.world === 'pirata' ? 'treasure' : 'win');
      renderGoals();
      var used = countBlocks();
      var best = LEVELS[levelIndex].best;
      var stars = used <= best ? 3 : used <= best + 3 ? 2 : 1;
      if (!progress[levelIndex] || progress[levelIndex] < stars) { progress[levelIndex] = stars; saveProgress(); }
      renderLevels();
      var msg = stars === 3 ? '¡Perfecto! Lo resolviste con ' + used + ' bloques.' :
        'Usaste ' + used + ' bloques. Reto: ¿puedes hacerlo con ' + best + '?';
      say('¡Nivel superado! ' + msg);
      showOverlay(true, msg, stars);
      emit('win', { stars: stars, used: used, best: best, last: levelIndex === LEVELS.length - 1 });
      return;
    }
    var m = (game.flag.x === game.hero.x && game.flag.y === game.hero.y && gemsLeft()) ?
      'Llegaste a la bandera, pero te faltan ' + gemsLeft() + (gemsLeft() === 1 ? ' gema.' : ' gemas.') :
      'El programa terminó y el héroe no llegó a la bandera. ¡Agrega más bloques!';
    say(m);
    showOverlay(false, m);
    sfx('lose');
    markFail(game.lastId);
    emit('fail', { msg: m, kind: gemsLeft() && game.flag.x === game.hero.x && game.flag.y === game.hero.y ? 'gemas' : 'corto', left: gemsLeft(), id: game.lastId });
  }

  function stop() {
    running = false;
    clearTimeout(timer);
    document.body.classList.remove('game-running');
    runBtn.disabled = false;
    clearHighlight();
    hideOverlay();
    loadGame();
    say('Listo. Ajusta tu programa y vuelve a ejecutarlo.');
  }

  // Pista visual: el bloque donde falló el programa parpadea (y se queda marcado)
  function markFail(id) {
    clearMarks();
    if (!id) return;
    var el = workspace.querySelector('[data-id="' + id + '"]');
    if (!el) return;
    var head = el.querySelector('.blk-head') || el;
    head.classList.add('is-fail');
    if (head.scrollIntoView) head.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function clearMarks() {
    workspace.querySelectorAll('.is-fail').forEach(function (e) { e.classList.remove('is-fail'); });
  }
  // Los bloques de la paleta que sirven de pista parpadean unos segundos
  function flashPalette(types) {
    paletteEl.querySelectorAll('.is-hint').forEach(function (e) { e.classList.remove('is-hint'); });
    (types || []).forEach(function (t) {
      var b = paletteEl.querySelector('.pblk[data-type="' + t + '"]');
      if (b) { void b.offsetWidth; b.classList.add('is-hint'); }
    });
    clearTimeout(flashPalette.t);
    flashPalette.t = setTimeout(function () { paletteEl.querySelectorAll('.is-hint').forEach(function (e) { e.classList.remove('is-hint'); }); }, 6000);
  }
  function highlight(id) {
    emit('step', { id: id });
    var el = workspace.querySelector('[data-id="' + id + '"]');
    if (el) el.classList.add('is-running');
    // En celular, que el bloque que se ejecuta se vea debajo del mapa
    if (el && window.innerWidth <= 640) {
      var zoneEl = document.querySelector('.gm-mapzone');
      var head = el.querySelector('.blk-head') || el, r = head.getBoundingClientRect();
      var topLimit = zoneEl ? zoneEl.getBoundingClientRect().bottom + 8 : 80;
      if (r.top < topLimit) window.scrollBy({ top: r.top - topLimit, behavior: 'smooth' });
      else if (r.bottom > window.innerHeight - 8) window.scrollBy({ top: r.bottom - window.innerHeight + 8, behavior: 'smooth' });
    }
  }
  function clearHighlight() {
    workspace.querySelectorAll('.is-running').forEach(function (el) { el.classList.remove('is-running'); });
  }
  function say(msg) { statusEl.textContent = tr(msg); }

  // ---------- Resultado ----------
  function showOverlay(won, msg, stars) {
    var last = levelIndex === LEVELS.length - 1;
    overlay.className = 'game-overlay ' + (won ? 'is-win' : 'is-fail');
    var html = '<div class="overlay-card">';
    html += '<p class="overlay-title">' + (won ? (last ? '¡Completaste todos los niveles!' : (LEVELS[levelIndex + 1].ch !== LEVELS[levelIndex].ch ? '¡Capítulo ' + (LEVELS[levelIndex].ch + 1) + ' terminado!' : '¡Nivel superado!')) : 'Casi lo logras') + '</p>';
    if (won) {
      html += '<p class="overlay-stars" aria-label="' + stars + ' de 3 estrellas">';
      for (var i = 0; i < 3; i++) html += '<span class="' + (i < stars ? 'on' : '') + '" aria-hidden="true">★</span>';
      html += '</p>';
    }
    html += '<p class="overlay-msg"></p><div class="overlay-actions">';
    if (won && !last) html += '<button type="button" class="btn btn-yellow" data-act="next">Siguiente nivel</button>';
    if (won && last) html += '<a class="btn btn-yellow" href="#siguiente">¿Y ahora qué?</a>';
    html += '<button type="button" class="btn btn-ghost-light" data-act="retry">' + (won ? 'Jugar otra vez' : 'Intentar de nuevo') + '</button>';
    html += '</div></div>';
    overlay.innerHTML = html;
    overlay.querySelector('.overlay-msg').textContent = tr(msg);
    overlay.hidden = false;
    var first = overlay.querySelector('button, a');
    if (first) first.focus({ preventScroll: true });
  }
  function hideOverlay() { overlay.hidden = true; overlay.innerHTML = ''; }
  overlay.addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]');
    if (!b) return;
    if (b.dataset.act === 'next') setLevel(levelIndex + 1);
    else stop();
  });

  // ---------- Niveles ----------
  var ICON_CHECK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>';
  var ICON_LOCK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var chaptersEl = $('game-chapters');
  function chapterLevels(c) {
    var out = [];
    LEVELS.forEach(function (L, i) { if (L.ch === c) out.push(i); });
    return out;
  }
  function renderLevels() {
    var curCh = LEVELS[levelIndex].ch;
    if (chaptersEl) {
      chaptersEl.innerHTML = '';
      CHAPTERS.forEach(function (C, c) {
        var idx = chapterLevels(c);
        var done = idx.filter(function (i) { return progress[i]; }).length;
        var locked = !isUnlocked(idx[0]);
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'gm-ch' + (c === curCh ? ' is-current' : '') + (done === idx.length ? ' is-done' : '');
        b.disabled = locked;
        b.innerHTML = '<span class="gm-ch-num">' + (locked ? ICON_LOCK : (done === idx.length ? ICON_CHECK : (c + 1))) + '</span>' +
          '<span class="gm-ch-text"><strong></strong><small></small></span>';
        b.querySelector('strong').textContent = C.name;
        b.querySelector('small').textContent = (C.session ? 'Sesión 45 min · ' : '') + (locked ? 'Bloqueado' : done + ' de ' + idx.length + ' niveles');
        b.setAttribute('aria-label', 'Capítulo ' + (c + 1) + ': ' + C.name + (locked ? ' (bloqueado)' : ', ' + done + ' de ' + idx.length + ' niveles'));
        if (c === curCh) b.setAttribute('aria-current', 'true');
        b.addEventListener('click', function () {
          if (running || c === curCh) return;
          var first = idx.filter(function (i) { return isUnlocked(i) && !progress[i]; })[0];
          setLevel(first !== undefined ? first : idx[0]);
        });
        chaptersEl.appendChild(b);
      });
    }
    levelsEl.innerHTML = '';
    chapterLevels(curCh).forEach(function (i) {
      var L = LEVELS[i];
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      var locked = !isUnlocked(i);
      b.className = 'lvl' + (i === levelIndex ? ' is-current' : '') + (progress[i] ? ' is-done' : '') + (locked ? ' is-locked' : '');
      b.disabled = locked;
      var stars = '';
      if (progress[i]) for (var k = 0; k < 3; k++) stars += '<i class="' + (k < progress[i] ? 'on' : '') + '"></i>';
      b.innerHTML = '<span class="lvl-num">' + (locked ? ICON_LOCK : (progress[i] && i !== levelIndex ? ICON_CHECK : (i + 1))) + '</span>' +
        '<span class="lvl-stars" aria-hidden="true">' + stars + '</span>';
      b.setAttribute('aria-label', 'Nivel ' + (i + 1) + ': ' + tr(L.name) + (locked ? ' (bloqueado)' : progress[i] ? ' (' + progress[i] + ' de 3 estrellas)' : ''));
      b.title = 'Nivel ' + (i + 1) + ': ' + tr(L.name);
      if (i === levelIndex) b.setAttribute('aria-current', 'step');
      b.addEventListener('click', function () { if (!running) setLevel(i); });
      li.appendChild(b);
      levelsEl.appendChild(li);
    });
  }

  // Lista de objetivos de la misión
  function renderGoals() {
    if (!game || !goalsEl) return;
    var L = LEVELS[levelIndex];
    var used = countBlocks();
    var items = [];
    if (game.gemTotal) {
      var got = game.gemTotal - gemsLeft();
      items.push({ done: got === game.gemTotal, text: 'Recoge las gemas (' + got + '/' + game.gemTotal + ')' });
    }
    if (game.enemyTotal) {
      var beaten = game.enemyTotal - Object.keys(game.enemies).length;
      items.push({ done: beaten === game.enemyTotal, text: 'Derrota a los slimes (' + beaten + '/' + game.enemyTotal + ')' });
    }
    items.push({ done: !!game.won, text: 'Llega a la bandera' });
    items.push({ done: !!game.won && used <= L.best, star: true, text: 'Reto: ' + L.best + ' bloques o menos (llevas ' + used + ')' });
    goalsEl.innerHTML = '';
    items.forEach(function (it) {
      var li = document.createElement('li');
      li.className = (it.done ? 'is-done' : '') + (it.star ? ' is-star' : '');
      li.innerHTML = '<span class="goal-mark" aria-hidden="true">' + (it.done ? ICON_CHECK : '') + '</span><span></span>';
      li.lastChild.textContent = tr(it.text) + (it.done ? ' — listo' : '');
      goalsEl.appendChild(li);
    });
  }

  function updateHud() {
    if (!hudEl || !game) return;
    var html = '';
    if (game.gemTotal) html += '<span class="hud-chip"><i class="hud-gem"></i>' + (game.gemTotal - gemsLeft()) + '/' + game.gemTotal + '</span>';
    if (game.enemyTotal) html += '<span class="hud-chip"><i class="hud-slime"></i>' + Object.keys(game.enemies).length + '</span>';
    html += '<span class="hud-chip"><i class="hud-step"></i>' + game.moves + (game.moves === 1 ? ' paso' : ' pasos') + '</span>';
    hudEl.innerHTML = html;
    renderGoals();
  }

  function applyTexts() {
    var L = LEVELS[levelIndex];
    $('level-kicker').textContent = 'Capítulo ' + (L.ch + 1) + ' · Nivel ' + (levelIndex + 1) + ' de ' + LEVELS.length;
    $('level-title').textContent = tr(L.name);
    $('level-goal').textContent = tr(L.goal);
    $('level-hint').textContent = tr(L.hint);
    canvas.setAttribute('aria-label', 'Mapa del nivel ' + (levelIndex + 1) + '. ' + tr(L.goal));
  }

  // ---------- Selector de mundo y héroe ----------
  var worldPicker = $('world-picker');
  var heroPicker = $('hero-picker');
  function renderPickers() {
    if (worldPicker) {
      worldPicker.innerHTML = '';
      WORLDS.forEach(function (w) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'gm-seg-btn';
        b.textContent = w.name;
        b.setAttribute('aria-pressed', String(prefs.world === w.id));
        b.addEventListener('click', function () {
          if (running || prefs.world === w.id) return;
          var prevAuto = WORLD_HERO[prefs.world];
          prefs.world = w.id;
          if (!prefs.hero || prefs.hero === prevAuto) prefs.hero = WORLD_HERO[w.id] || prefs.hero;
          savePrefs(); applyWorld(); sfx('click');
        });
        worldPicker.appendChild(b);
      });
    }
    if (heroPicker) {
      heroPicker.innerHTML = '';
      HEROES.forEach(function (h) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'gm-hero-btn';
        b.title = h.name;
        b.setAttribute('aria-label', h.name);
        b.setAttribute('aria-pressed', String(prefs.hero === h.id));
        var c = document.createElement('canvas');
        var size = 40, r = window.devicePixelRatio || 1;
        c.width = size * r; c.height = size * r;
        c.style.width = size + 'px'; c.style.height = size + 'px';
        c.setAttribute('aria-hidden', 'true');
        var pc = c.getContext('2d');
        pc.setTransform(r, 0, 0, r, 0, 0);
        var main = ctx; ctx = pc;
        drawHeroSprite(h.id, 0, 0, size, 'down', false, 0.95);
        ctx = main;
        b.appendChild(c);
        b.addEventListener('click', function () {
          if (prefs.hero === h.id) return;
          prefs.hero = h.id; savePrefs(); renderPickers(); draw();
        });
        heroPicker.appendChild(b);
      });
    }
  }
  function applyWorld() {
    var wrap = canvas.parentNode;
    wrap.classList.toggle('is-space', space());
    document.querySelector('.gm-app').classList.toggle('is-space', space());
    wrap.setAttribute('data-world', prefs.world);
    renderPalette();
    if (window.IKAudio) window.IKAudio.setTheme(prefs.world);
    renderPickers();
    applyTexts();
    renderLevels();
    renderGoals();
    if (!running) say('Arma tu programa y presiona Ejecutar.');
    draw();
  }

  function setLevel(i) {
    if (i < 0 || i >= LEVELS.length || !isUnlocked(i)) return;
    running = false;
    clearTimeout(timer);
    document.body.classList.remove('game-running');
    runBtn.disabled = false;
    levelIndex = i;
    program = [];
    selectedId = null;
    applyTexts();
    hideOverlay();
    renderLevels();
    renderPalette();
    renderWorkspace();
    loadGame();
    resize();
    say('Arma tu programa y presiona Ejecutar.');
    emit('level', { L: LEVELS[i] });
  }

  // ---------- Dibujo ----------
  var tile = 40, dpr = 1;
  function resize() {
    var w = canvas.parentNode.clientWidth;
    var maxH = window.innerWidth <= 640 ? Math.max(170, Math.round(window.innerHeight * 0.3)) : Infinity;
    tile = Math.floor(Math.min(w / game.cols, maxH / game.rows));
    var hdr = document.querySelector('.site-header');
    if (hdr) document.documentElement.style.setProperty('--gm-top', document.documentElement.classList.contains('gm-full') ? '0px' : hdr.offsetHeight + 'px');
    dpr = window.devicePixelRatio || 1;
    canvas.style.width = (tile * game.cols) + 'px';
    canvas.style.height = (tile * game.rows) + 'px';
    canvas.width = Math.round(tile * game.cols * dpr);
    canvas.height = Math.round(tile * game.rows * dpr);
    draw();
  }

  // Animación continua (slimes, gemas y bandera se mueven aunque no se ejecute nada)
  var lastFrame = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (document.hidden || now - lastFrame < 30) return;
    lastFrame = now;
    effects = effects.filter(function (f) { return now - f.start < 600; });
    if (anim && now - anim.start >= anim.dur) anim = null;
    draw();
  }
  requestAnimationFrame(frame);

  function draw() {
    if (!game) return;
    var T = tile;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, T * game.cols, T * game.rows);
    var now = performance.now();
    if (space()) { drawSpaceMap(T, now); } else if (THEME_MAP[prefs.world]) { drawThemeMap(T, now, prefs.world); } else {
    for (var y = 0; y < game.rows; y++) {
      for (var x = 0; x < game.cols; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#7CC765' : '#86CF6E';
        ctx.fillRect(x * T, y * T, T, T);
      }
    }
    // camino de tierra en las casillas libres
    for (y = 0; y < game.rows; y++) {
      for (x = 0; x < game.cols; x++) {
        if (game.walls[x + ',' + y]) continue;
        ctx.fillStyle = '#C9A46A';
        roundRect(x * T + T * 0.04, y * T + T * 0.04 + 2, T * 0.92, T * 0.92, T * 0.16); ctx.fill();
        ctx.fillStyle = (x + y) % 2 ? '#F1DDB0' : '#EBD5A4';
        roundRect(x * T + T * 0.04, y * T + T * 0.04, T * 0.92, T * 0.92, T * 0.16); ctx.fill();
        ctx.fillStyle = 'rgba(160,120,60,.25)';
        ctx.beginPath(); ctx.arc(x * T + T * 0.28, y * T + T * 0.7, T * 0.03, 0, 7); ctx.arc(x * T + T * 0.72, y * T + T * 0.32, T * 0.025, 0, 7); ctx.fill();
      }
    }
    for (y = 0; y < game.rows; y++) {
      for (x = 0; x < game.cols; x++) {
        if (game.walls[x + ',' + y]) drawTree(x * T, y * T, T, x, y);
      }
    }
    }
    var TH = THEME_MAP[prefs.world];
    if (space()) drawPortal(game.flag.x * T, game.flag.y * T, T, gemsLeft() === 0, now);
    else if (TH) drawGoal(TH, game.flag.x * T, game.flag.y * T, T, gemsLeft() === 0, now);
    else drawFlag(game.flag.x * T, game.flag.y * T, T, gemsLeft() === 0, now);
    Object.keys(game.gems).forEach(function (k) {
      var p = k.split(',');
      if (space()) {
        var fy = Math.sin(now / 300 + +p[0]) * T * 0.03;
        drawSprite(SPRITES.cristal, +p[0] * T, +p[1] * T - T * 0.12 + fy, T, false, 0.6);
      } else if (TH) {
        var iy = Math.sin(now / 300 + +p[0]) * T * 0.04;
        var itn = TH.items ? TH.items[Math.floor(hash(+p[0] * 3 + 1, +p[1] * 7 + 2) * TH.items.length) % TH.items.length] : TH.item;
        drawSprite(SPRITES[itn], +p[0] * T, +p[1] * T - T * 0.14 + iy, T, false, TH.itemScale);
      } else drawGem(+p[0] * T, +p[1] * T, T, now);
    });
    Object.keys(game.enemies).forEach(function (k) {
      var p = k.split(',');
      if (space()) {
        var hop = Math.abs(Math.sin(now / 260 + +p[0])) * T * 0.05;
        shadow(+p[0] * T, +p[1] * T, T);
        drawSprite(SPRITES.droide, +p[0] * T, +p[1] * T - hop, T, false, 0.72);
      } else if (TH) {
        var ex = TH.enemy === 'cangrejo' ? Math.sin(now / 200 + +p[1]) * T * 0.06 : 0;
        var ey = TH.enemy !== 'cangrejo' ? Math.sin(now / 160 + +p[0]) * T * 0.08 + T * 0.1 : 0;
        shadow(+p[0] * T, +p[1] * T, T);
        drawSprite(SPRITES[TH.enemy], +p[0] * T + ex, +p[1] * T - ey, T, Math.sin(now / 400 + +p[0]) > 0, 0.7);
      } else drawSlime(+p[0] * T, +p[1] * T, T, now);
    });
    var hx = game.hero.x, hy = game.hero.y;
    if (anim) {
      var t = Math.min(1, (now - anim.start) / anim.dur);
      var e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      hx = anim.fx + (anim.tx - anim.fx) * e;
      hy = anim.fy + (anim.ty - anim.fy) * e;
    }
    var bob = anim ? 0 : Math.sin(now / 280) * T * 0.015;
    drawHeroSprite(prefs.hero, hx * T, hy * T + bob, T, game.dir, game.failed);
    effects.forEach(function (f) {
      var k = (now - f.start) / 600;
      var cx = f.x * T + T / 2, cy = f.y * T + T / 2;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - k);
      if (f.kind === 'gem') {
        ctx.fillStyle = '#FFD23F';
        for (var i = 0; i < 6; i++) {
          var a = i / 6 * Math.PI * 2;
          ctx.beginPath(); ctx.arc(cx + Math.cos(a) * T * 0.45 * k, cy + Math.sin(a) * T * 0.45 * k, T * 0.06, 0, 7); ctx.fill();
        }
      } else if (f.kind === 'poof') {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(cx, cy, T * (0.2 + 0.3 * k), 0, 7); ctx.fill();
      } else if (f.kind === 'slash') {
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = T * 0.08; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(cx, cy, T * 0.32, -2.4 + k, -0.6 + k); ctx.stroke();
      } else if (f.kind === 'bump') {
        ctx.strokeStyle = '#FF3B30'; ctx.lineWidth = T * 0.07;
        ctx.strokeRect(f.x * T + 3, f.y * T + 3, T - 6, T - 6);
      }
      ctx.restore();
    });
  }

  // Héroe elegido: el dibujo original de Innovating Kids o un sprite de pixel art
  function drawHeroSprite(id, x, y, T, dir, hurt, scale) {
    if (id === 'ik' || !SPRITES[id]) { drawHero(x, y, T, dir, hurt); return; }
    shadow(x, y, T);
    drawSprite(SPRITES[id], x, y, T, dir === 'left', scale || 0.78, hurt ? '#FF6B5B' : null);
  }
  function shadow(x, y, T) {
    ctx.fillStyle = 'rgba(0,0,0,.25)';
    ctx.beginPath(); ctx.ellipse(x + T / 2, y + T * 0.88, T * 0.26, T * 0.07, 0, 0, 7); ctx.fill();
  }
  // Dibuja un sprite de pixel art centrado en la casilla y apoyado abajo
  function drawSprite(sp, x, y, T, flip, scale, tint) {
    var rows = sp.rows, w = rows[0].length, h = rows.length;
    var px = T * scale / w;
    var ox = x + (T - w * px) / 2;
    var oy = y + T - h * px - T * 0.1;
    for (var r = 0; r < h; r++) {
      for (var c = 0; c < w; c++) {
        var ch = rows[r].charAt(flip ? w - 1 - c : c);
        if (ch === '.') continue;
        ctx.fillStyle = tint && ch !== 'k' ? tint : sp.pal[ch];
        var x0 = Math.round(ox + c * px), y0 = Math.round(oy + r * px);
        ctx.fillRect(x0, y0, Math.round(ox + (c + 1) * px) - x0, Math.round(oy + (r + 1) * px) - y0);
      }
    }
  }
  function hash(x, y) { var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
  // Mapa espacial: vacío con estrellas, pasarela metálica y asteroides
  function drawSpaceMap(T, now) {
    ctx.fillStyle = '#0A1230';
    ctx.fillRect(0, 0, T * game.cols, T * game.rows);
    for (var y = 0; y < game.rows; y++) {
      for (var x = 0; x < game.cols; x++) {
        for (var i = 0; i < 3; i++) {
          var sx = hash(x + i * 7, y) , sy = hash(x, y + i * 13);
          var tw = 0.5 + 0.5 * Math.sin(now / 500 + (x + y + i) * 2);
          ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.5 * tw * hash(x + i, y + i)) + ')';
          var sz = Math.max(1, T * 0.03 * (i === 0 ? 1.5 : 1));
          ctx.fillRect(Math.round(x * T + sx * T), Math.round(y * T + sy * T), sz, sz);
        }
      }
    }
    for (y = 0; y < game.rows; y++) {
      for (x = 0; x < game.cols; x++) {
        if (game.walls[x + ',' + y]) {
          var hv = hash(x, y);
          if (hv > 0.45) drawAsteroid(x * T, y * T, T, hv, now);
          else if (hv < 0.06) drawPlanet(x * T, y * T, T, hv);
          continue;
        }
        ctx.fillStyle = '#1D2945';
        roundRect(x * T + T * 0.03, y * T + T * 0.03 + 3, T * 0.94, T * 0.94, T * 0.1); ctx.fill();
        ctx.fillStyle = (x + y) % 2 ? '#3B4C6E' : '#36466A';
        roundRect(x * T + T * 0.03, y * T + T * 0.03, T * 0.94, T * 0.94, T * 0.1); ctx.fill();
        ctx.strokeStyle = 'rgba(143,166,189,.35)'; ctx.lineWidth = Math.max(1, T * 0.02);
        roundRect(x * T + T * 0.12, y * T + T * 0.12, T * 0.76, T * 0.76, T * 0.06); ctx.stroke();
        ctx.fillStyle = '#9FB3C8';
        [[0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]].forEach(function (q) {
          ctx.fillRect(Math.round(x * T + T * q[0] - 1), Math.round(y * T + T * q[1] - 1), Math.max(2, T * 0.04), Math.max(2, T * 0.04));
        });
      }
    }
  }
  function drawAsteroid(x, y, T, hv, now) {
    var cx = x + T / 2, cy = y + T / 2 + Math.sin(now / 900 + hv * 10) * T * 0.03;
    var r = T * (0.26 + hv * 0.12);
    ctx.fillStyle = '#5C5F73';
    ctx.beginPath();
    for (var i = 0; i < 9; i++) {
      var a = i / 9 * Math.PI * 2, rr = r * (0.82 + 0.18 * hash(i, hv * 100));
      if (i === 0) ctx.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); else ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#80849A';
    ctx.beginPath(); ctx.arc(cx - r * 0.25, cy - r * 0.3, r * 0.35, 0, 7); ctx.fill();
    ctx.fillStyle = '#44475A';
    ctx.beginPath(); ctx.arc(cx + r * 0.3, cy + r * 0.2, r * 0.22, 0, 7); ctx.arc(cx - r * 0.35, cy + r * 0.35, r * 0.13, 0, 7); ctx.fill();
  }
  function drawPlanet(x, y, T, hv) {
    var cx = x + T / 2, cy = y + T / 2, r = T * 0.22;
    ctx.fillStyle = '#FF8A65';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.3, r * 0.35, 0, 7); ctx.fill();
    ctx.strokeStyle = '#FFD23F'; ctx.lineWidth = Math.max(1.5, T * 0.035);
    ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.6, r * 0.45, -0.35, 0, 7); ctx.stroke();
  }
  function drawPortal(x, y, T, ready, now) {
    var cx = x + T / 2, cy = y + T / 2, r = T * 0.34;
    var c1 = ready ? '#4FC3F7' : '#FF6B5B', c2 = ready ? '#E040FB' : '#8E2A2A';
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = c2;
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 1.1, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.lineWidth = Math.max(2, T * 0.07);
    for (var i = 0; i < 6; i++) {
      var a = now / (ready ? 400 : 1200) + i * Math.PI / 3;
      ctx.strokeStyle = i % 2 ? c1 : c2;
      ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 1.1, 0, a, a + Math.PI / 4); ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- Mundos con tema: parque, isla pirata y castillo ----------
  var THEME_MAP = {
    parque: { ground: ['#9BDB7A', '#90D36F'], path: ['#ECE6D6', '#E4DCC8'], edge: '#B9AE96', item: 'hueso', itemScale: 0.5, enemy: 'abeja', goal: 'casita' },
    pirata: { ground: ['#2E9BD6', '#2A93CC'], path: ['#F6DDA4', '#F0D394'], edge: '#C9A45E', item: 'moneda', itemScale: 0.42, enemy: 'cangrejo', goal: 'cofre', goalReady: 'cofreAbierto' },
    castillo: { ground: ['#3B3F5C', '#363A55'], path: ['#C3C3D1', '#B9B9C8'], edge: '#7E7E92', item: 'llave', itemScale: 0.55, enemy: 'murcielago', goal: 'puerta' },
    navidad: { ground: ['#EEF5FB', '#E3EEF7'], path: ['#BFE3F5', '#B2DBEF'], edge: '#7FB3CF', item: 'regalo', itemScale: 0.5, enemy: 'munieco', goal: 'trineo' },
    criaturas: { ground: ['#A5D6A7', '#9CCF9F'], path: ['#FFF3C4', '#FBEAB0'], edge: '#D9C27A', items: ['ajolin', 'xolin', 'chispa', 'nopalin', 'monarca'], itemScale: 0.62, enemy: 'nubarron', goal: 'campamento' },
    ia: { ground: ['#1E2A47', '#223050'], path: ['#E3F2FD', '#D6EAFB'], edge: '#7FA8D6', item: 'dato', itemScale: 0.5, enemy: 'bug', goal: 'base' },
    jurasico: { ground: ['#7CB342', '#72A83B'], path: ['#DDC195', '#D3B585'], edge: '#A1835A', item: 'huevo', itemScale: 0.46, enemy: 'raptor', goal: 'nido' }
  };
  function drawThemeMap(T, now, w) {
    var th = THEME_MAP[w], x, y;
    for (y = 0; y < game.rows; y++) {
      for (x = 0; x < game.cols; x++) {
        ctx.fillStyle = th.ground[(x + y) % 2];
        ctx.fillRect(x * T, y * T, T, T);
        if (w === 'ia') { // pistas de circuito
          ctx.strokeStyle = 'rgba(77,208,225,.22)'; ctx.lineWidth = Math.max(1, T * 0.025);
          var hq = hash(x, y);
          ctx.beginPath(); ctx.moveTo(x * T, y * T + T * (0.3 + hq * 0.4)); ctx.lineTo(x * T + T * 0.5, y * T + T * (0.3 + hq * 0.4)); ctx.lineTo(x * T + T * 0.5, y * T + T); ctx.stroke();
          ctx.fillStyle = 'rgba(77,208,225,.35)'; ctx.beginPath(); ctx.arc(x * T + T * 0.5, y * T + T * (0.3 + hq * 0.4), T * 0.04, 0, 7); ctx.fill();
        }
        if (w === 'pirata') { // olas
          ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1, T * 0.03);
          var off = Math.sin(now / 700 + x + y * 2) * T * 0.08;
          ctx.beginPath(); ctx.arc(x * T + T * 0.3 + off, y * T + T * 0.35, T * 0.1, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.beginPath(); ctx.arc(x * T + T * 0.7 - off, y * T + T * 0.72, T * 0.1, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        }
      }
    }
    for (y = 0; y < game.rows; y++) {
      for (x = 0; x < game.cols; x++) {
        if (game.walls[x + ',' + y]) continue;
        ctx.fillStyle = th.edge;
        roundRect(x * T + T * 0.03, y * T + T * 0.03 + 3, T * 0.94, T * 0.94, T * 0.14); ctx.fill();
        ctx.fillStyle = th.path[(x + y) % 2];
        roundRect(x * T + T * 0.03, y * T + T * 0.03, T * 0.94, T * 0.94, T * 0.14); ctx.fill();
        if (w === 'castillo') {
          ctx.strokeStyle = 'rgba(80,80,100,.35)'; ctx.lineWidth = Math.max(1, T * 0.025);
          ctx.beginPath(); ctx.moveTo(x * T + T * 0.05, y * T + T / 2); ctx.lineTo(x * T + T * 0.95, y * T + T / 2);
          ctx.moveTo(x * T + T / 2, y * T + T * 0.05); ctx.lineTo(x * T + T / 2, y * T + T / 2); ctx.stroke();
        } else if (w === 'pirata') {
          ctx.fillStyle = 'rgba(180,140,70,.35)';
          ctx.beginPath(); ctx.arc(x * T + T * 0.25, y * T + T * 0.7, T * 0.025, 0, 7); ctx.arc(x * T + T * 0.7, y * T + T * 0.3, T * 0.02, 0, 7); ctx.arc(x * T + T * 0.55, y * T + T * 0.8, T * 0.02, 0, 7); ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(150,140,120,.4)'; ctx.lineWidth = Math.max(1, T * 0.02);
          roundRect(x * T + T * 0.14, y * T + T * 0.14, T * 0.72, T * 0.72, T * 0.12); ctx.stroke();
        }
      }
    }
    for (y = 0; y < game.rows; y++) {
      for (x = 0; x < game.cols; x++) {
        if (!game.walls[x + ',' + y]) continue;
        var hv = hash(x, y);
        if (w === 'parque') drawBush(x * T, y * T, T, hv);
        else if (w === 'pirata') { if (hv > 0.55) drawRock(x * T, y * T, T, hv); else if (hv < 0.18) drawPalm(x * T, y * T, T, now, hv); }
        else if (w === 'navidad') drawPine(x * T, y * T, T, hv, now);
        else if (w === 'jurasico') drawJungle(x * T, y * T, T, hv, now);
        else if (w === 'criaturas') drawMeadow(x * T, y * T, T, hv, now);
        else if (w === 'ia') drawTech(x * T, y * T, T, hv, now);
        else drawWall(x * T, y * T, T, hv, now);
      }
    }
    if (w === 'navidad') { // nieve que cae
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      var Wd = game.cols * T, Hd = game.rows * T;
      for (var k = 0; k < 40; k++) {
        var sxp = (hash(k, 1) * Wd + Math.sin(now / 900 + k) * T * 0.3 + Wd) % Wd;
        var syp = (hash(1, k) * Hd + now / (18 + hash(k, k) * 20)) % Hd;
        ctx.beginPath(); ctx.arc(sxp, syp, Math.max(1.5, T * (0.025 + hash(k, 3) * 0.025)), 0, 7); ctx.fill();
      }
    }
  }
  function drawMeadow(x, y, T, hv, now) {
    var cx = x + T / 2;
    if (hv > 0.78) { // estanque
      ctx.fillStyle = '#4FC3F7';
      ctx.beginPath(); ctx.ellipse(cx, y + T * 0.58, T * 0.4, T * 0.28, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = Math.max(1, T * 0.03);
      var o = Math.sin(now / 600 + hv * 9) * T * 0.05;
      ctx.beginPath(); ctx.arc(cx - T * 0.1 + o, y + T * 0.55, T * 0.08, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.fillStyle = '#66BB6A'; ctx.beginPath(); ctx.ellipse(cx + T * 0.16, y + T * 0.66, T * 0.08, T * 0.05, 0, 0, 7); ctx.fill();
      return;
    }
    if (hv > 0.5) { // árbol redondo con frutas
      ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.ellipse(cx, y + T * 0.86, T * 0.28, T * 0.07, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8D6E63'; ctx.fillRect(cx - T * 0.06, y + T * 0.55, T * 0.12, T * 0.32);
      ctx.fillStyle = '#43A047'; ctx.beginPath(); ctx.arc(cx, y + T * 0.42, T * 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = '#E53935';
      [[-0.12, 0.36], [0.1, 0.3], [0.04, 0.5]].forEach(function (q) { ctx.beginPath(); ctx.arc(cx + T * q[0], y + T * q[1], T * 0.045, 0, 7); ctx.fill(); });
      return;
    }
    // pasto alto con flores
    var sway = Math.sin(now / 700 + hv * 12) * T * 0.03;
    ctx.strokeStyle = '#388E3C'; ctx.lineWidth = Math.max(2, T * 0.05); ctx.lineCap = 'round';
    [0.25, 0.4, 0.55, 0.7].forEach(function (k, i) {
      ctx.beginPath(); ctx.moveTo(x + T * k, y + T * 0.85); ctx.lineTo(x + T * k + sway * (i % 2 ? 1 : -1), y + T * (0.4 + (i % 2) * 0.1)); ctx.stroke();
    });
    var fc = ['#F06292', '#FFD54F', '#BA68C8'][Math.floor(hv * 30) % 3];
    ctx.fillStyle = fc; ctx.beginPath(); ctx.arc(x + T * 0.32 + sway, y + T * 0.38, T * 0.06, 0, 7); ctx.arc(x + T * 0.66 - sway, y + T * 0.44, T * 0.05, 0, 7); ctx.fill();
  }
  function drawTech(x, y, T, hv, now) {
    var cx = x + T / 2;
    if (hv > 0.62) { // servidor con luces
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x + T * 0.2, y + T * 0.84, T * 0.62, T * 0.06);
      ctx.fillStyle = '#37474F'; roundRect(x + T * 0.22, y + T * 0.1, T * 0.56, T * 0.76, T * 0.06); ctx.fill();
      for (var i = 0; i < 4; i++) {
        var yy = y + T * (0.17 + i * 0.17);
        ctx.fillStyle = '#263238'; ctx.fillRect(x + T * 0.28, yy, T * 0.44, T * 0.11);
        var on = Math.floor(now / 350 + hv * 20 + i * 1.7) % 3;
        ctx.fillStyle = on === 0 ? '#69F0AE' : on === 1 ? '#40C4FF' : '#455A64';
        ctx.fillRect(x + T * 0.6, yy + T * 0.035, T * 0.06, T * 0.04);
        ctx.fillStyle = '#546E7A'; ctx.fillRect(x + T * 0.32, yy + T * 0.045, T * 0.18, T * 0.02);
      }
      return;
    }
    if (hv > 0.3) { // chip con patitas
      ctx.strokeStyle = '#90A4AE'; ctx.lineWidth = Math.max(1, T * 0.035);
      for (var j = 0; j < 3; j++) {
        var k = T * (0.36 + j * 0.14);
        ctx.beginPath(); ctx.moveTo(x + k, y + T * 0.18); ctx.lineTo(x + k, y + T * 0.82); ctx.moveTo(x + T * 0.18, y + k); ctx.lineTo(x + T * 0.82, y + k); ctx.stroke();
      }
      ctx.fillStyle = '#263238'; roundRect(x + T * 0.26, y + T * 0.26, T * 0.48, T * 0.48, T * 0.06); ctx.fill();
      var glow = 0.5 + 0.5 * Math.sin(now / 500 + hv * 9);
      ctx.fillStyle = 'rgba(77,208,225,' + (0.4 + glow * 0.5) + ')';
      roundRect(x + T * 0.4, y + T * 0.4, T * 0.2, T * 0.2, T * 0.04); ctx.fill();
      return;
    }
    // pantalla con código
    ctx.fillStyle = '#455A64'; ctx.fillRect(cx - T * 0.05, y + T * 0.66, T * 0.1, T * 0.14); ctx.fillRect(cx - T * 0.16, y + T * 0.78, T * 0.32, T * 0.05);
    ctx.fillStyle = '#263238'; roundRect(x + T * 0.14, y + T * 0.2, T * 0.72, T * 0.48, T * 0.05); ctx.fill();
    ctx.fillStyle = '#0D47A1'; ctx.fillRect(x + T * 0.18, y + T * 0.24, T * 0.64, T * 0.4);
    var cols = ['#69F0AE', '#FFD54F', '#80DEEA'];
    for (var l = 0; l < 3; l++) {
      var wd = T * (0.2 + ((hv * 37 + l * 13 + Math.floor(now / 900)) % 5) * 0.07);
      ctx.fillStyle = cols[l]; ctx.fillRect(x + T * (0.22 + (l === 1 ? 0.06 : 0)), y + T * (0.3 + l * 0.11), wd, T * 0.05);
    }
  }
  function drawJungle(x, y, T, hv, now) {
    var cx = x + T / 2;
    if (hv > 0.8) { // volcán con lava
      ctx.fillStyle = '#6D4C41';
      ctx.beginPath(); ctx.moveTo(x + T * 0.08, y + T * 0.9); ctx.lineTo(cx - T * 0.12, y + T * 0.3); ctx.lineTo(cx + T * 0.12, y + T * 0.3); ctx.lineTo(x + T * 0.92, y + T * 0.9); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FF7043';
      ctx.beginPath(); ctx.moveTo(cx - T * 0.12, y + T * 0.3); ctx.lineTo(cx + T * 0.12, y + T * 0.3); ctx.lineTo(cx + T * 0.04, y + T * 0.5); ctx.lineTo(cx - T * 0.06, y + T * 0.44); ctx.closePath(); ctx.fill();
      var puff = (now / 1200 + hv * 5) % 1;
      ctx.fillStyle = 'rgba(200,200,200,' + (0.6 * (1 - puff)) + ')';
      ctx.beginPath(); ctx.arc(cx, y + T * (0.25 - puff * 0.2), T * (0.06 + puff * 0.08), 0, 7); ctx.fill();
      return;
    }
    if (hv > 0.55) { // roca
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.beginPath(); ctx.ellipse(cx, y + T * 0.84, T * 0.32, T * 0.08, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#8D8D8D';
      ctx.beginPath(); ctx.moveTo(x + T * 0.18, y + T * 0.84); ctx.lineTo(x + T * 0.26, y + T * 0.46); ctx.lineTo(cx, y + T * 0.32); ctx.lineTo(x + T * 0.76, y + T * 0.44); ctx.lineTo(x + T * 0.84, y + T * 0.84); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#B0B0B0';
      ctx.beginPath(); ctx.moveTo(x + T * 0.3, y + T * 0.5); ctx.lineTo(cx, y + T * 0.36); ctx.lineTo(cx, y + T * 0.6); ctx.closePath(); ctx.fill();
      return;
    }
    // helecho gigante
    var sway = Math.sin(now / 900 + hv * 9) * 0.08;
    ctx.strokeStyle = '#2E7D32'; ctx.lineWidth = Math.max(2, T * 0.07); ctx.lineCap = 'round';
    [-1.1, -0.6, 0, 0.6, 1.1].forEach(function (a, i) {
      a += sway;
      ctx.strokeStyle = i % 2 ? '#388E3C' : '#2E7D32';
      ctx.beginPath(); ctx.moveTo(cx, y + T * 0.85);
      ctx.quadraticCurveTo(cx + Math.sin(a) * T * 0.25, y + T * 0.45, cx + Math.sin(a) * T * 0.42, y + T * (0.2 + Math.abs(a) * 0.15));
      ctx.stroke();
    });
  }
  function drawPine(x, y, T, hv, now) {
    var cx = x + T / 2;
    ctx.fillStyle = 'rgba(60,90,120,.18)';
    ctx.beginPath(); ctx.ellipse(cx, y + T * 0.88, T * 0.3, T * 0.07, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6D4C41'; ctx.fillRect(cx - T * 0.06, y + T * 0.72, T * 0.12, T * 0.16);
    var lay = [[0.74, 0.36], [0.54, 0.28], [0.34, 0.2]];
    lay.forEach(function (l) {
      ctx.fillStyle = '#1F7A3A';
      ctx.beginPath(); ctx.moveTo(cx, y + T * (l[0] - 0.26)); ctx.lineTo(cx + T * l[1], y + T * l[0]); ctx.lineTo(cx - T * l[1], y + T * l[0]); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; // nieve en las ramas
      ctx.fillRect(cx - T * l[1] * 0.8, y + T * l[0] - T * 0.04, T * l[1] * 1.6, T * 0.04);
    });
    if (hv > 0.35) { // luces que parpadean
      var cols = ['#FF5252', '#FFD23F', '#40C4FF', '#FF80AB'];
      [[-0.14, 0.62], [0.12, 0.5], [-0.06, 0.4], [0.16, 0.66], [0.02, 0.28]].forEach(function (q, i) {
        var on = Math.sin(now / 300 + i + hv * 10) > -0.3;
        ctx.fillStyle = on ? cols[(i + Math.floor(hv * 4)) % 4] : 'rgba(255,255,255,.4)';
        ctx.beginPath(); ctx.arc(cx + T * q[0], y + T * q[1], T * 0.035, 0, 7); ctx.fill();
      });
    }
    if (hv > 0.8) { // estrella
      ctx.fillStyle = '#FFD23F';
      ctx.beginPath();
      for (var i = 0; i < 10; i++) { var r = i % 2 ? T * 0.04 : T * 0.09, a = -Math.PI / 2 + i * Math.PI / 5; ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, y + T * 0.08 + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
    }
  }
  function drawBush(x, y, T, hv) {
    var cx = x + T / 2;
    if (hv < 0.3) { // cerca de madera
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#C9B79C'; ctx.lineWidth = Math.max(1, T * 0.02);
      [0.2, 0.45, 0.7].forEach(function (k) {
        ctx.beginPath(); ctx.moveTo(x + T * k, y + T * 0.85); ctx.lineTo(x + T * k, y + T * 0.32); ctx.lineTo(x + T * (k + 0.06), y + T * 0.24);
        ctx.lineTo(x + T * (k + 0.12), y + T * 0.32); ctx.lineTo(x + T * (k + 0.12), y + T * 0.85); ctx.closePath(); ctx.fill(); ctx.stroke();
      });
      ctx.fillRect(x + T * 0.12, y + T * 0.48, T * 0.76, T * 0.08);
      return;
    }
    ctx.fillStyle = 'rgba(20,60,20,.22)';
    ctx.beginPath(); ctx.ellipse(cx, y + T * 0.84, T * 0.34, T * 0.08, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#3E9B3A';
    ctx.beginPath(); ctx.arc(cx - T * 0.15, y + T * 0.58, T * 0.2, 0, 7); ctx.arc(cx + T * 0.15, y + T * 0.58, T * 0.2, 0, 7); ctx.arc(cx, y + T * 0.42, T * 0.22, 0, 7); ctx.fill();
    var col = hv > 0.65 ? '#FF6FA8' : '#FFD23F';
    [[-0.18, 0.5], [0.12, 0.36], [0.2, 0.62], [-0.05, 0.62]].forEach(function (q) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx + T * q[0], y + T * q[1], T * 0.05, 0, 7); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(cx + T * q[0], y + T * q[1], T * 0.018, 0, 7); ctx.fill();
    });
  }
  function drawRock(x, y, T, hv) {
    var cx = x + T / 2, cy = y + T * 0.58;
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.beginPath(); ctx.ellipse(cx, y + T * 0.8, T * 0.38, T * 0.09, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#6D7B86';
    ctx.beginPath(); ctx.moveTo(cx - T * 0.32, y + T * 0.8); ctx.lineTo(cx - T * 0.2, cy - T * 0.18); ctx.lineTo(cx + T * 0.05, cy - T * 0.3);
    ctx.lineTo(cx + T * 0.28, cy - T * 0.08); ctx.lineTo(cx + T * 0.34, y + T * 0.8); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#93A3AE';
    ctx.beginPath(); ctx.moveTo(cx - T * 0.18, cy - T * 0.12); ctx.lineTo(cx + T * 0.04, cy - T * 0.26); ctx.lineTo(cx + T * 0.02, cy); ctx.closePath(); ctx.fill();
  }
  function drawPalm(x, y, T, now, hv) {
    var cx = x + T / 2;
    ctx.fillStyle = '#F6DDA4';
    ctx.beginPath(); ctx.ellipse(cx, y + T * 0.8, T * 0.36, T * 0.12, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#8D5524'; ctx.lineWidth = Math.max(2, T * 0.08); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, y + T * 0.8); ctx.quadraticCurveTo(cx + T * 0.12, y + T * 0.5, cx + T * 0.04, y + T * 0.26); ctx.stroke();
    var sway = Math.sin(now / 800 + hv * 9) * 0.12;
    ctx.strokeStyle = '#2E9D3E'; ctx.lineWidth = Math.max(2, T * 0.07);
    [-2.6, -1.9, -1.2, -0.5].forEach(function (a) {
      a += sway;
      ctx.beginPath(); ctx.moveTo(cx + T * 0.04, y + T * 0.26);
      ctx.quadraticCurveTo(cx + T * 0.04 + Math.cos(a) * T * 0.22, y + T * 0.26 + Math.sin(a) * T * 0.22 - T * 0.05, cx + T * 0.04 + Math.cos(a) * T * 0.36, y + T * 0.26 + Math.sin(a) * T * 0.2 + T * 0.08);
      ctx.stroke();
    });
    ctx.fillStyle = '#6D4C41';
    ctx.beginPath(); ctx.arc(cx, y + T * 0.3, T * 0.04, 0, 7); ctx.arc(cx + T * 0.08, y + T * 0.31, T * 0.04, 0, 7); ctx.fill();
  }
  function drawWall(x, y, T, hv, now) {
    ctx.fillStyle = '#6B5B53';
    ctx.fillRect(x, y, T, T);
    ctx.fillStyle = '#857266';
    var h = T / 4;
    for (var r = 0; r < 4; r++) {
      var off = r % 2 ? T / 4 : 0;
      for (var c = -1; c < 2; c++) {
        var bx = x + off + c * T / 2;
        var x0 = Math.max(x, bx + 1), x1 = Math.min(x + T, bx + T / 2 - 1);
        if (x1 > x0) ctx.fillRect(x0, y + r * h + 1, x1 - x0, h - 2);
      }
    }
    if (hv > 0.7) { // antorcha
      var cx = x + T / 2, fl = Math.sin(now / 90 + hv * 20) * T * 0.02;
      ctx.fillStyle = '#5D4037'; ctx.fillRect(cx - T * 0.04, y + T * 0.45, T * 0.08, T * 0.25);
      ctx.fillStyle = '#FF9800'; ctx.beginPath(); ctx.ellipse(cx, y + T * 0.36 + fl, T * 0.09, T * 0.14, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#FFEB3B'; ctx.beginPath(); ctx.ellipse(cx, y + T * 0.39 + fl, T * 0.045, T * 0.07, 0, 0, 7); ctx.fill();
    }
  }
  function drawGoal(th, x, y, T, ready, now) {
    var name = ready && th.goalReady ? th.goalReady : th.goal;
    shadow(x, y, T);
    drawSprite(SPRITES[name], x, y, T, false, 0.82);
    if (ready) { // destellos cuando ya se puede llegar
      ctx.fillStyle = '#FFF59D';
      for (var i = 0; i < 4; i++) {
        var a = now / 500 + i * Math.PI / 2, r = T * 0.42;
        var sx = x + T / 2 + Math.cos(a) * r, sy = y + T * 0.45 + Math.sin(a) * r * 0.6;
        ctx.beginPath(); ctx.arc(sx, sy, T * 0.04 + Math.sin(now / 150 + i) * T * 0.015, 0, 7); ctx.fill();
      }
      if (th.goal === 'casita') {
        var hy = y + T * 0.05 + Math.sin(now / 300) * T * 0.04;
        ctx.fillStyle = '#FF5C8A';
        ctx.beginPath(); ctx.arc(x + T * 0.46, hy, T * 0.06, 0, 7); ctx.arc(x + T * 0.56, hy, T * 0.06, 0, 7);
        ctx.moveTo(x + T * 0.4, hy + T * 0.02); ctx.lineTo(x + T * 0.51, hy + T * 0.14); ctx.lineTo(x + T * 0.62, hy + T * 0.02); ctx.fill();
      }
    }
  }
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function drawTree(x, y, T, gx, gy) {
    var cx = x + T / 2;
    ctx.fillStyle = 'rgba(20,60,20,.25)';
    ctx.beginPath(); ctx.ellipse(cx, y + T * 0.86, T * 0.3, T * 0.08, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7A4E2D';
    ctx.fillRect(cx - T * 0.07, y + T * 0.55, T * 0.14, T * 0.32);
    ctx.fillStyle = (gx * 7 + gy * 3) % 3 ? '#2D7A1F' : '#3C8F2A';
    ctx.beginPath(); ctx.arc(cx, y + T * 0.42, T * 0.33, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    ctx.beginPath(); ctx.arc(cx - T * 0.1, y + T * 0.32, T * 0.11, 0, 7); ctx.fill();
  }
  function drawGem(x, y, T, now) {
    var cx = x + T / 2, cy = y + T / 2 + Math.sin(now / 300 + x) * T * 0.03;
    var s = T * 0.24;
    ctx.fillStyle = '#4FC3F7';
    ctx.strokeStyle = '#01579B'; ctx.lineWidth = Math.max(1.5, T * 0.04);
    ctx.beginPath(); ctx.moveTo(cx, cy - s); ctx.lineTo(cx + s * 0.8, cy); ctx.lineTo(cx, cy + s); ctx.lineTo(cx - s * 0.8, cy); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.beginPath(); ctx.moveTo(cx - s * 0.2, cy - s * 0.5); ctx.lineTo(cx + s * 0.1, cy - s * 0.2); ctx.lineTo(cx - s * 0.3, cy); ctx.closePath(); ctx.fill();
  }
  function drawSlime(x, y, T, now) {
    var cx = x + T / 2, by = y + T * 0.82;
    var sq = 1 + Math.sin(now / 250 + x) * 0.05;
    var w = T * 0.36 * sq, h = T * 0.42 / sq;
    ctx.fillStyle = '#8E44AD';
    ctx.beginPath();
    ctx.moveTo(cx - w, by);
    ctx.quadraticCurveTo(cx - w, by - h * 1.4, cx, by - h * 1.3);
    ctx.quadraticCurveTo(cx + w, by - h * 1.4, cx + w, by);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - w * 0.35, by - h * 0.7, T * 0.07, 0, 7); ctx.arc(cx + w * 0.35, by - h * 0.7, T * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = '#1B1B1B';
    ctx.beginPath(); ctx.arc(cx - w * 0.35, by - h * 0.68, T * 0.035, 0, 7); ctx.arc(cx + w * 0.35, by - h * 0.68, T * 0.035, 0, 7); ctx.fill();
  }
  function drawFlag(x, y, T, ready, now) {
    var wave = Math.sin((now || 0) / 200) * T * 0.04;
    ctx.fillStyle = 'rgba(11,37,69,.15)';
    ctx.beginPath(); ctx.ellipse(x + T * 0.42, y + T * 0.86, T * 0.22, T * 0.07, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#0B2545';
    ctx.fillRect(x + T * 0.38, y + T * 0.15, T * 0.07, T * 0.72);
    ctx.fillStyle = ready ? '#FFD23F' : '#FF6B5B';
    ctx.beginPath(); ctx.moveTo(x + T * 0.45, y + T * 0.16); ctx.lineTo(x + T * 0.82, y + T * 0.3 + wave); ctx.lineTo(x + T * 0.45, y + T * 0.44); ctx.closePath(); ctx.fill();
  }
  function drawHero(x, y, T, dir, hurt) {
    var cx = x + T / 2, cy = y + T / 2;
    var d = DIRS[dir];
    ctx.fillStyle = 'rgba(11,37,69,.2)';
    ctx.beginPath(); ctx.ellipse(cx, y + T * 0.86, T * 0.26, T * 0.07, 0, 0, 7); ctx.fill();
    // cuerpo
    ctx.fillStyle = hurt ? '#FF6B5B' : '#00838F';
    ctx.beginPath(); ctx.arc(cx, cy + T * 0.08, T * 0.3, 0, 7); ctx.fill();
    // casco
    ctx.fillStyle = '#0B2545';
    ctx.beginPath(); ctx.arc(cx, cy - T * 0.02, T * 0.26, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#FFD23F';
    ctx.fillRect(cx - T * 0.03, cy - T * 0.34, T * 0.06, T * 0.1);
    // ojos hacia la dirección
    var ex = d.dx * T * 0.08, ey = d.dy * T * 0.06;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - T * 0.1 + ex, cy + T * 0.06 + ey, T * 0.07, 0, 7); ctx.arc(cx + T * 0.1 + ex, cy + T * 0.06 + ey, T * 0.07, 0, 7); ctx.fill();
    ctx.fillStyle = '#0B2545';
    ctx.beginPath(); ctx.arc(cx - T * 0.1 + ex * 1.4, cy + T * 0.06 + ey * 1.4, T * 0.035, 0, 7); ctx.arc(cx + T * 0.1 + ex * 1.4, cy + T * 0.06 + ey * 1.4, T * 0.035, 0, 7); ctx.fill();
    // espada del lado al que mira
    ctx.strokeStyle = '#E3EEF1'; ctx.lineWidth = Math.max(2, T * 0.06); ctx.lineCap = 'round';
    var sx = cx + (d.dx || 0.9) * T * 0.3, sy = cy + T * 0.1 + d.dy * T * 0.25;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + (d.dx || 0) * T * 0.16, sy - T * 0.18 + d.dy * T * 0.2); ctx.stroke();
  }

  // ---------- Controles ----------
  runBtn.addEventListener('click', run);
  if (speedBtn) speedBtn.addEventListener('click', function () {
    fast = !fast;
    speedBtn.setAttribute('aria-pressed', String(fast));
    $('speed-label').textContent = fast ? 'Rápido' : 'Normal';
  });
  resetBtn.addEventListener('click', stop);

  // Ejecutar junto al mapa (tableta y celular) y barra fija abajo en celular,
  // para ver al personaje moverse sin tener que buscar el botón.
  (function () {
    var play = runBtn.querySelector('svg') ? runBtn.querySelector('svg').outerHTML : '';
    var again = resetBtn.querySelector('svg') ? resetBtn.querySelector('svg').outerHTML : '';
    function bar(cls) {
      var el = document.createElement('div');
      el.className = cls;
      el.innerHTML = '<button type="button" class="gm-btn-run gm-run-extra">' + play + '<span>Ejecutar</span></button>' +
        '<button type="button" class="gm-btn gm-run-extra" aria-label="Reiniciar nivel">' + again + '<span>Reiniciar</span></button>';
      el.children[0].addEventListener('click', run);
      el.children[1].addEventListener('click', stop);
      return el;
    }
    var mapBar = bar('gm-mapbar');
    // Escritorio: Ejecutar arriba, debajo de Sonido/Música, para verlo junto al mapa
    var custom = document.querySelector('.gm-custom');
    if (custom) {
      var top = bar('gm-topbar');
      var sp = document.createElement('button');
      sp.type = 'button'; sp.className = 'gm-btn gm-run-extra gm-topbar-speed'; sp.setAttribute('aria-pressed', 'false');
      sp.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M3 6v12l8-6zM12 6v12l8-6z"/></svg><span>Normal</span>';
      sp.addEventListener('click', function () { if (speedBtn) speedBtn.click(); sp.setAttribute('aria-pressed', String(fast)); sp.querySelector('span').textContent = fast ? 'Rápido' : 'Normal'; });
      top.appendChild(sp);
      custom.appendChild(top);
    }
    // Pantalla completa (en iPhone, donde no existe, se simula ocupando toda la pantalla)
    var app = document.querySelector('.gm-app');
    if (custom && app) {
      var fs = document.createElement('button');
      fs.type = 'button'; fs.className = 'gm-fs'; fs.setAttribute('aria-pressed', 'false');
      fs.innerHTML = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Pantalla completa</span>';
      var setFull = function (on) {
        document.documentElement.classList.toggle('gm-full', on);
        fs.setAttribute('aria-pressed', String(on));
        fs.querySelector('span').textContent = on ? 'Salir de pantalla completa' : 'Pantalla completa';
        setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 60);
      };
      fs.addEventListener('click', function () {
        var on = !document.documentElement.classList.contains('gm-full');
        if (on) {
          if (app.requestFullscreen) app.requestFullscreen().catch(function () {});
          else if (app.webkitRequestFullscreen) app.webkitRequestFullscreen();
          setFull(true);
        } else {
          if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
          else if (document.webkitFullscreenElement && document.webkitExitFullscreen) document.webkitExitFullscreen();
          setFull(false);
        }
      });
      ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (ev) {
        document.addEventListener(ev, function () { if (!(document.fullscreenElement || document.webkitFullscreenElement) && document.documentElement.classList.contains('gm-full')) setFull(false); });
      });
      custom.insertBefore(fs, custom.firstChild);
    }
    var wrapEl = canvas.parentNode, zone = document.createElement('div');
    zone.className = 'gm-mapzone';
    wrapEl.parentNode.insertBefore(zone, wrapEl);
    zone.appendChild(wrapEl);
    zone.appendChild(mapBar);
    // En celular, la paleta de bloques sube junto al mapa: mapa, bloques y Ejecutar siempre a la vista
    var palBox = paletteEl.closest('.palette'), palHome = palBox && palBox.parentNode, mq = window.matchMedia('(max-width: 640px)');
    function placePalette() {
      if (!palBox) return;
      if (mq.matches) { if (palBox.parentNode !== zone) zone.insertBefore(palBox, mapBar); }
      else if (palBox.parentNode !== palHome) palHome.insertBefore(palBox, palHome.firstChild);
    }
    placePalette();
    if (mq.addEventListener) mq.addEventListener('change', placePalette); else if (mq.addListener) mq.addListener(placePalette);
    var dock = bar('gm-dock');
    dock.setAttribute('role', 'region');
    dock.setAttribute('aria-label', 'Ejecutar programa');
    document.body.appendChild(dock);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) {
        document.body.classList.toggle('gm-mapbar-visible', en[0].isIntersecting);
      }, { threshold: 0.6 }).observe(mapBar);
    }
  })();
  clearBtn.addEventListener('click', function () {
    if (running) return;
    program = []; selectedId = null; renderWorkspace(); say('Programa borrado.');
  });
  workspace.addEventListener('click', function (e) {
    if (selectedId && (e.target === workspace || e.target.classList.contains('ws-empty'))) { selectedId = null; renderWorkspace(); }
  });
  var resizeTimer;
  window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(resize, 100); });

  // Oculta el WhatsApp flotante mientras el juego está en pantalla
  if ('IntersectionObserver' in window) {
    var app = document.querySelector('.gm-app');
    if (app) new IntersectionObserver(function (entries) {
      document.body.classList.toggle('gm-in-view', entries[0].intersectionRatio > 0.25);
    }, { threshold: [0, 0.25, 0.5] }).observe(app);
  }

  // API para páginas que agregan cosas al juego (p. ej. el tutor virtual de dinosaurios.html)
  function fromSpec(spec) {
    return spec.map(function (sp) {
      var n = newNode(sp.t);
      if (sp.n) n.n = sp.n;
      if (sp.dir) n.dir = sp.dir;
      if (sp.line) n.line = sp.line;
      if (sp.body && n.body) n.body = fromSpec(sp.body);
      if (sp.elseBody && n.elseBody) n.elseBody = fromSpec(sp.elseBody);
      return n;
    });
  }
  window.IKBloques = window.IKBloques || {};
  window.IKBloques.setProgram = function (spec) { if (running) return; program = fromSpec(spec); selectedId = null; renderWorkspace(); };
  window.IKBloques.program = function () { return program; };
  window.IKBloques.level = function () { return { index: levelIndex, L: LEVELS[levelIndex], total: LEVELS.length, progress: progress }; };
  window.IKBloques.run = function () { run(); };
  window.IKBloques.isRunning = function () { return running; };
  window.IKBloques.tr = tr;
  window.IKBloques.flashPalette = flashPalette;
  window.IKBloques.markFail = markFail;

  // Empieza en el primer nivel sin terminar
  var start = 0;
  while (start < LEVELS.length - 1 && progress[start]) start++;
  setLevel(start);
  applyWorld();
})();
