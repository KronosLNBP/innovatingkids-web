/* Innovating Kids — Clase "Agentes de IA" (45 minutos).
   El alumno programa a Byte, un robot agente, y aprende cómo funciona un agente de inteligencia artificial:
   tiene un objetivo, percibe su entorno, decide, actúa con herramientas y repite ese ciclo; un humano lo supervisa.
   9 misiones: 5 con bloques y 4 con código (estilo Python). Usa js/bloques.js y la tutora Nova (js/tutor.js).
   Leyenda: . camino  # servidor, chip o pantalla  H robot  G dato  E bug  F base.
   Mapas comprobados con un simulador (los mismos de la clase de criaturas). */
(function () {
  var MOV = ['right', 'left', 'up', 'down'];
  window.IK_BLOQUES_CONFIG = {
    juego: 'agentes-ia',
    storeKey: 'ik-agentes-ia-v1',
    prefsKey: 'ik-agentes-ia-prefs',
    world: 'ia',
    heroes: ['byte', 'chip', 'exploradora', 'explorador'],
    tutor: { nombre: 'Nova', sprite: 'nova', alumno: 'programador', heroe: 'tu agente', enemigo: 'bug', item: 'dato', items: 'datos', meta: 'base',
      accion: 'reparar', obstaculo: 'un servidor', emoji: '🤖', sonido: 'item',
      vivas: ['¡Objetivo cumplido! Tu agente funciona perfecto.', '¡Excelente, programador! Tres estrellas.', '¡Así se entrena a un buen agente!'],
      final: '¡Completaste la clase "Agentes de IA"! Ya sabes cómo piensa un agente: objetivo, percibir, decidir, actuar y repetir. Y recuerda: un buen agente siempre trabaja con un humano que lo revisa. 🤖',
      code: { attack: 'reparar', ifEnemy: 'hay_bug_enfrente', untilGoal: 'en_la_base' } },
    chapters: [
      { name: 'Agente con bloques', desc: 'Misiones 1 a 5' },
      { name: 'Agente con código', desc: 'Misiones 6 a 9' }
    ],
    levels: [
      { ch: 0, mode: 'bloques', name: '¿Qué es un agente?', hintBlocks: ['right'], goal: 'Objetivo de tu agente: recoger el dato y llegar a la base.',
        hint: 'Tu agente solo necesita ir a la derecha. Cuenta los cuadritos hasta la base.',
        hint2: 'Pon "mover derecha" 5 veces y presiona Ejecutar.',
        intro: '¡Hola! Soy Nova, una asistente virtual. Un agente de inteligencia artificial es un programa que tiene un OBJETIVO y hace acciones para cumplirlo. Tú vas a programar a Byte, tu robot agente. Su primer objetivo: recoger el dato y llegar a la base.',
        map: ['#######', '#######', 'H.G..F#', '#######', '#######'], blocks: MOV, best: 5 },
      { ch: 0, mode: 'bloques', name: 'Primero, un plan', hintBlocks: ['right', 'up'], goal: 'Un servidor bloquea el camino. Planea la ruta antes de moverte.',
        hint: 'Primero un paso a la derecha y después sube.',
        hint2: 'Derecha, arriba, arriba y derecha 3 veces.',
        intro: 'Los agentes inteligentes hacen un PLAN antes de actuar: dividen el objetivo en pasos pequeños. Mira el mapa, piensa la ruta y después arma los bloques.',
        map: ['#######', '#G..F##', '#.#####', 'H.#####', '#######'], blocks: MOV, best: 6 },
      { ch: 0, mode: 'bloques', name: 'Reunir información', hintBlocks: ['right', 'down', 'left'], goal: 'Tu agente necesita 3 datos para tomar buenas decisiones. Reúnelos todos.',
        hint: 'Ve a la derecha, baja y regresa a la izquierda.',
        hint2: 'Derecha 3, abajo 2 e izquierda 2.',
        intro: 'Una IA aprende y decide con DATOS. Si le faltan datos, se equivoca. ¡Ayuda a tu agente a reunir los tres antes de volver a la base!',
        map: ['#######', '#H.G.##', '####G##', '##F.G##', '#######'], blocks: MOV, best: 7 },
      { ch: 0, mode: 'bloques', name: 'Usar herramientas', hintBlocks: ['attack'], goal: 'Un bug bloquea el camino. Usa la herramienta "reparar".',
        hint: 'Párate junto al bug y usa "reparar".',
        hint2: 'Derecha, reparar y luego derecha 5 veces.',
        intro: 'Los agentes usan HERRAMIENTAS: buscar en internet, hacer cuentas, enviar un mensaje... Tu agente tiene la herramienta "reparar" para arreglar bugs, que son errores en un programa.',
        map: ['########', '########', 'H.E.G.F#', '########', '########'], blocks: MOV.concat(['attack']), best: 7 },
      { ch: 0, mode: 'bloques', name: 'Tareas que se repiten', hintBlocks: ['repeat'], goal: 'Los datos bajan en escalera. Usa "repetir" para que tu agente haga el trabajo.',
        hint: 'El patrón es: derecha y abajo. ¿Cuántas veces se repite?',
        hint2: 'Repetir 5 veces: mover derecha y mover abajo.',
        intro: 'A los agentes se les dan las tareas repetitivas, como ordenar correos o revisar listas. Con "repetir", tu agente hace muchas veces el mismo trabajo sin cansarse.',
        map: ['H.######', '#G.#####', '##G.####', '###G.###', '####G.##', '#####F##'], blocks: MOV.concat(['attack', 'repeat']), best: 3 },
      { ch: 1, mode: 'codigo', name: 'Instrucciones en código', goal: 'Escribe el código para que tu agente reúna los 3 datos.',
        hint: 'Cada instrucción va en su renglón. Ir a la derecha se escribe mover_derecha()',
        hint2: 'Escribe: for i in range(6):  y abajo, con 4 espacios al inicio, mover_derecha()',
        intro: '¡Subiste de nivel! Los agentes de verdad se programan con código. Cada bloque es una línea de Python. Usa los botones de abajo para escribir más rápido.',
        starter: '# Escribe una instrucción por renglón\nmover_derecha()\n',
        map: ['#######', '#######', 'HG.G.GF', '#######', '#######'], blocks: MOV.concat(['attack', 'repeat']), best: 2 },
      { ch: 1, mode: 'codigo', name: 'Patrones', goal: 'Baja la escalera de servidores con un ciclo for.',
        hint: 'Patrón: derecha, abajo, derecha, abajo... Ponlo dentro de un for.',
        hint2: 'for i in range(4):  con mover_derecha() y mover_abajo() adentro (4 espacios). Al final mover_derecha() sin espacios.',
        intro: 'La IA es muy buena para encontrar PATRONES. En Python, repetir se escribe for i in range(veces): y lo que se repite va abajo con 4 espacios.',
        starter: '# Repite el patrón con un for\nfor i in range(4):\n    mover_derecha()\n',
        map: ['H.#####', '#..####', '##G.###', '###..##', '####GF#'], blocks: MOV.concat(['attack', 'repeat']), best: 4 },
      { ch: 1, mode: 'codigo', name: 'Percibir y decidir', goal: 'Hay bugs en el camino, pero no sabes dónde. Tu agente debe percibir y decidir.',
        hint: 'while not en_la_base(): repite hasta llegar. Adentro: if hay_bug_enfrente(): reparar()',
        hint2: 'while not en_la_base():\n    if hay_bug_enfrente():\n        reparar()\n    mover_derecha()',
        intro: 'Este es el ciclo de un agente: PERCIBIR (¿hay un bug enfrente?), DECIDIR (si hay, lo reparo) y ACTUAR (me muevo). while lo repite hasta cumplir el objetivo: llegar a la base.',
        starter: '# Repite hasta llegar a la base\nwhile not en_la_base():\n    mover_derecha()\n',
        map: ['#########', '#########', 'H.E.GE.EF', '#########', '#########'], blocks: MOV.concat(['attack', 'repeat', 'ifEnemy', 'untilGoal']), best: 4 },
      { ch: 1, mode: 'codigo', name: 'Agente autónomo', goal: '¡Misión final! Tu agente busca el camino solo, repara bugs y llega a la base.',
        hint: 'Dentro del while: primero revisa si hay bug. Después, si hay camino abajo, baja; si no, ve a la derecha.',
        hint2: 'while not en_la_base():\n    if hay_bug_enfrente():\n        reparar()\n    if hay_camino(\'abajo\'):\n        mover_abajo()\n    else:\n        mover_derecha()',
        intro: '¡Última misión! Un agente AUTÓNOMO decide solo qué hacer en cada paso. Usa while, if y else ("si no"). Tú eres quien lo programa y lo revisa: así trabajan las personas con la IA.',
        starter: '# Tu agente más inteligente\nwhile not en_la_base():\n    if hay_bug_enfrente():\n        reparar()\n',
        map: ['H.E.######', '###.######', '###E######', '###.G.E.##', '#######.##', '#######.##', '#######F##'], blocks: MOV.concat(['attack', 'repeat', 'ifEnemy', 'untilGoal', 'ifPath']), best: 6 }
    ]
  };
})();
