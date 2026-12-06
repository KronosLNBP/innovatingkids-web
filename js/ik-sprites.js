/* Innovating Kids — personajes y objetos en pixel art (originales).
   Cada sprite: paleta (letra → color) y renglones del mismo largo; "." es transparente.
   Los usan el juego de bloques y el juego de hardware. */
(function () {
  'use strict';
  var S = {
    // ---------- Héroes ----------
    perro: {
      pal: { b: '#C68642', B: '#7A4A1E', w: '#F7E3C0', k: '#1B1B1B', p: '#FF7A93', r: '#E53935', y: '#FFD23F' },
      rows: ['.BB......BB.', '.BBbbbbbbBB.', '.Bbbbbbbbbb.', '..bkbbbbkb..', '..bbwwwwbb..', '..bwwkkwwb..',
        '...wwppww...', '...rryrrr...', '..bbbbbbbbB.', '..bbwwwwbbB.', '..bbbbbbbb..', '..BB....BB..']
    },
    gato: {
      pal: { o: '#F39C33', O: '#B5651D', w: '#FFF4E0', k: '#1B1B1B', g: '#4CAF50', p: '#FF8FA3', b: '#1F63C6' },
      rows: ['.O........O.', '.OO......OO.', '.OoooooooOO.', '.oooooooooo.', '.ogkooookgo.', '.oooowwoooo.',
        '..ooowpwoo..', '...bbbbbb...', '..oooooooo.O', '..oowwwwooO.', '..oooooooo..', '..OO....OO..']
    },
    pirata: {
      pal: { k: '#1B1B1B', w: '#FFFFFF', s: '#F2C29B', r: '#D32F2F', R: '#8E1B1B', y: '#FFD23F', b: '#6D4C41', n: '#1A237E' },
      rows: ['...kkkkkk...', '..kkkwkkkk..', '.kkkkkkkkkk.', '..rrrrrrrr..', '..ssskksss..', '..sskkkskk..',
        '..ssssssss..', '...bbbbbb...', '..wrwrwrwr..', '.swrwrwrwrs.', '...nnnnnn...', '...kk..kk...']
    },
    ninja: {
      pal: { k: '#1F1F2E', K: '#3A3A55', s: '#F2C29B', r: '#E53935', w: '#FFFFFF', g: '#9E9E9E' },
      rows: ['....kkkk....', '...kkkkkk...', '..kkkkkkkkrr', '..ksswwssk.r', '..kskwwksk..', '..kkkkkkkk..',
        '...kkkkkk...', '.KkkrrrrkkK.', '.Kkkkkkkkk.g', '...kkkkkkg..', '...kk..kk...', '...KK..KK...']
    },
    vikinga: {
      pal: { g: '#B0BEC5', G: '#78909C', w: '#FFFFFF', y: '#FFB300', s: '#F2C29B', k: '#1B1B1B', b: '#1565C0', r: '#8D6E63', p: '#E57373' },
      rows: ['w..gggggg..w', 'w.gggggggg.w', '.wgGGGGGGgw.', '..yssssssy..', '.yyskssksyy.', '.yysssssyy..',
        '..yysppsyy..', '..bbbbbbbb..', '.sbbrrrrbbs.', '..bbbbbbbb..', '...rr..rr...', '...kk..kk...']
    },
    // ---------- Enemigos ----------
    abeja: {
      pal: { y: '#FFD23F', k: '#1B1B1B', w: '#E3F2FD', W: '#90CAF9' },
      rows: ['...ww..ww...', '..wWww.wWw..', '...ww..ww...', '..yykkyykk..', '.yykyykkyyk.', '.ykkyykkyyk.',
        '..yykkyykk..', '...k....k...']
    },
    cangrejo: {
      pal: { r: '#E53935', R: '#B71C1C', w: '#FFFFFF', k: '#1B1B1B' },
      rows: ['RR........RR', 'Rr.w....w.rR', '.R.k....k.R.', '..rrrrrrrr..', '.rrrrrrrrrr.', 'rrRrrrrrrRrr',
        '.r.r....r.r.', 'r..r....r..r']
    },
    murcielago: {
      pal: { p: '#5E35B1', P: '#311B92', y: '#FFEB3B', k: '#1B1B1B' },
      rows: ['P...pppp...P', 'PP.pppppp.PP', 'PPPpyppyPPPP', 'PPPpppppppPP', '.PPppkkppPP.', '..P.pppp.P..',
        '.....pp.....']
    },
    // ---------- Navidad ----------
    elfo: {
      pal: { g: '#2E9D3E', G: '#1B6E2A', r: '#E53935', s: '#F2C29B', k: '#1B1B1B', y: '#FFD23F', w: '#FFFFFF', b: '#6D4C41', p: '#E57373' },
      rows: ['.........rr.', '.......ggr..', '.....gggg...', '...ggggggg..', '..wwwwwwww..', 's.ssssssss.s',
        '..skssssks..', '..sssppsss..', '...gggggg...', '..ggyyyygg..', '..gGggggGg..', '..bb....bb..']
    },
    reno: {
      pal: { b: '#8D5524', B: '#5D3A1A', a: '#C8A27A', k: '#1B1B1B', r: '#E53935', c: '#F7E3C0' },
      rows: ['a..a....a..a', '.aa......aa.', '..abbbbbba..', '..bbbbbbbb..', '..bkbbbbkb..', '..bbbccbbb..',
        '...bcrrcb...', '....bbbb....', '..bbbbbbbb..', '..bBbbbbBb..', '..bb....bb..', '..BB....BB..']
    },
    regalo: {
      pal: { r: '#E53935', R: '#B71C1C', y: '#FFD23F' },
      rows: ['...y..y...', '....yy....', 'rrrryyrrrr', 'rrrryyrrrr', 'yyyyyyyyyy', 'rrrryyrrrr', 'RrrryyrrrR', 'RRRRyyRRRR']
    },
    munieco: {
      pal: { w: '#FFFFFF', W: '#B0BEC5', k: '#1B1B1B', o: '#FF8F00', r: '#E53935', b: '#6D4C41' },
      rows: ['....kkkk....', '....kkkk....', '...kkkkkk...', '....wwww....', '...wkwwkw...', '...wwwoow...',
        '...rrrrrr...', '.b.wwwwww.b.', '..bwwkwwwb..', '..wwwwwwww..', '...WwwkwW...', '....WWWW....']
    },
    trineo: {
      pal: { r: '#D32F2F', R: '#8E1B1B', y: '#FFD23F', g: '#2E9D3E', G: '#1B6E2A' },
      rows: ['..gg......r.', '..gG..rrrrr.', '.yy..rrrrrr.', '.yyrrrrrrrr.', '.rrrrrrrrrr.', '.rrrrrrrrr..', '..RRRRRRR...', '.y.y...y.y..', 'yyyyyyyyyyy.']
    },
    // ---------- Dinosaurios ----------
    dino: {
      pal: { g: '#4CAF50', G: '#2E7D32', y: '#C5E1A5', k: '#1B1B1B', w: '#FFFFFF', r: '#E57373' },
      rows: ['......gggg..', '.....gggggg.', '.....gwkgggg', '.....ggggggg', '.....ggggrr.', 'G...ggggg...',
        'GG.gggggggg.', '.GGgyyyggg..', '..ggyyyyg...', '...ggggg....', '...gg..gg...', '...GG..GG...']
    },
    tricera: {
      pal: { o: '#FF9800', O: '#E65100', y: '#FFE0B2', k: '#1B1B1B', w: '#FFFFFF', b: '#8D6E63' },
      rows: ['..w.....w...', '..ww...ww...', '.oooooooo...', 'oOoooooooo..', 'oOwkoooooow.', 'oOoooooooww.',
        '.ooooooooo..', '..oyyyyoooo.', '..oyyyyooooo', '...oooooooo.', '...oo..oo...', '...OO..OO...']
    },
    exploradora: {
      pal: { h: '#D7B377', H: '#A1887F', s: '#F2C29B', k: '#1B1B1B', b: '#5D4037', g: '#689F38', G: '#33691E', r: '#E57373' },
      rows: ['............', '...hhhhhh...', '.HHHHHHHHHH.', '..bssssssb..', '..bskssksb..', '..bssrrssb..',
        '...ssssss...', '..gggggggg..', '.sggGggGggs.', '..gggggggg..', '...GG..GG...', '...bb..bb...']
    },
    huevo: {
      pal: { e: '#FFF8E1', E: '#E0D3B0', g: '#81C784', o: '#A1887F' },
      rows: ['...eeee...', '..eeeeee..', '.eeggeeee.', '.eeeeeoee.', 'eeoeeeeeee', 'eeeeeggeee', 'eEeeeeeeEe', '.EEeeeeEE.', '..EEEEEE..']
    },
    raptor: {
      pal: { p: '#8E24AA', P: '#5E35B1', y: '#FFD54F', k: '#1B1B1B', w: '#FFFFFF' },
      rows: ['.....pppp...', '....pppppp..', '....pwkpppyy', '....pppppp..', 'P...pppp....', 'PP.pppppp...',
        '.PPpppyypp..', '..pppyyp.p..', '...ppppp....', '...p...p....', '..pp...pp...', '..PP...PP...']
    },
    nido: {
      pal: { b: '#8D6E63', B: '#5D4037', y: '#D7CCC8', e: '#FFF8E1', g: '#81C784' },
      rows: ['............', '....e..e....', '...eee.ee...', '..BeeegeeB..', '.bBBbbbbBBb.', 'bbBbbBbbBbbb', '.bbbBbbBbbb.', '..BBBBBBBB..']
    },
    profeRex: {
      pal: { g: '#66BB6A', G: '#2E7D32', y: '#DCEDC8', k: '#1B1B1B', w: '#FFFFFF', b: '#1E88E5', r: '#E57373', o: '#FFB300' },
      rows: ['.......ggggggg..', '......ggggggggg.', '.....ggkkkgkkkg.', '.....ggkwbkkwbkk', '.....ggkkkgkkkg.', '.....ggggggggggg',
        '.....gggggggrrr.', '..G..ggggggggg..', '.GG.gggggggggg..', 'GGggggggoggg....', '.G.ggyyyyogg.g..', '...ggyyyyyggg...',
        '...ggyyyyygg....', '....ggggggg.....', '....gg...gg.....', '...GGG..GGG.....']
    },
    // ---------- Criaturas del Valle (originales, inspiradas en fauna de México) ----------
    ajolin: { // ajolote rosa con branquias
      pal: { p: '#F48FB1', P: '#D81B60', r: '#C2185B', k: '#1B1B1B', w: '#FFFFFF', y: '#FCE4EC' },
      rows: ['r..........r', 'rr.pppppp.rr', '.rpppppppppr', 'rrpkwppkwprr', '..pkkppkkp..', '..pppyyppp..',
        '...pppppp...', '..pppppppp..', '.ppPppppPpp.', '..pppppppp.P', '...pp..pp.PP', '...PP..PP...']
    },
    xolin: { // perrito xoloitzcuintle con copete
      pal: { g: '#616161', G: '#424242', k: '#1B1B1B', w: '#FFFFFF', p: '#F48FB1', y: '#FFCA28' },
      rows: ['.G...yy...G.', '.GG.yyyy.GG.', '.GGggggggGG.', '..gggggggg..', '..gwkggwkg..', '..gggpggggg.',
        '...gggggg...', '..gggggggg..', '.gggggggggg.', '..gggggggg.G', '..gg....gg..', '..GG....GG..']
    },
    chispa: { // colibrí con cola de chispas
      pal: { g: '#26A69A', G: '#00796B', o: '#FF7043', y: '#FFEB3B', k: '#1B1B1B', w: '#FFFFFF', b: '#4E342E' },
      rows: ['............', '....gggg....', '...gggwkg...', '...ggggggbbb', '..ggggggg...', '.gGgggggg...',
        'GGGgggggg...', '.GGggggg....', '..ggggg.....', '.yo.gg......', 'yoyo........', '.oyo........']
    },
    nopalin: { // nopal con flor
      pal: { g: '#7CB342', G: '#558B2F', k: '#1B1B1B', w: '#FFFFFF', r: '#EC407A', y: '#FFEB3B', s: '#C5E1A5' },
      rows: ['....rrr.....', '....ryr.....', '...gggggg...', '..ggsggsgg..', '..gkwggkwg..', '..gggggggg..',
        'gg.ggsggsg.g', 'gg.gggrrgg.g', '.gggggggggg.', '..gsggggsg..', '..gggggggg..', '...GG..GG...']
    },
    monarca: { // mariposa monarca
      pal: { o: '#FB8C00', O: '#E65100', k: '#212121', w: '#FFFFFF', b: '#3E2723' },
      rows: ['k..........k', '.k........k.', 'kkk..bb..kkk', 'kook.bb.kook', 'koook..koook', 'kowok..kowok',
        'koook..koook', '.kook..kook.', '.kOok..koOk.', '..kkk..kkk..', '....b..b....', '............']
    },
    nubarron: { // nube de tormenta gruñona
      pal: { g: '#90A4AE', G: '#607D8B', k: '#263238', w: '#FFFFFF', y: '#FFEB3B' },
      rows: ['....gggg....', '..gggggggg..', '.gggggggggg.', 'gggkkggkkggg', 'ggkwkggkwkgg', 'gggggggggggg',
        'ggggkkkkgggg', '.GGGGGGGGGG.', '...y...y....', '..y...y.....', '...y...y....', '............']
    },
    campamento: { // tienda de campaña con bandera
      pal: { r: '#E53935', R: '#B71C1C', y: '#FFD54F', b: '#6D4C41', k: '#3E2723', g: '#43A047' },
      rows: ['......by....', '......byy...', '......b.....', '.....rRr....', '....rrRrr...', '...rrrRrrr..',
        '..rrrrkrrrr.', '.rrrrkkkrrrr', 'rrrrkkkkkrrr', 'RRRRkkkkkRRR', 'gggggggggggg']
    },
    explorador: {
      pal: { c: '#1E88E5', C: '#0D47A1', s: '#F2C29B', k: '#1B1B1B', b: '#6D4C41', o: '#FB8C00', g: '#7CB342', n: '#37474F' },
      rows: ['............', '...cccccc...', '..cccccccCC.', '..bssssssb..', '..bskssksb..', '...ssssss...',
        '...ssssss...', '..oooooooo..', '.soooooooos.', '..oonnnnoo..', '...nn..nn...', '...kk..kk...']
    },
    lumi: { // luciérnaga guía (tutora)
      pal: { y: '#FFF176', Y: '#FDD835', g: '#AED581', G: '#689F38', k: '#1B1B1B', w: '#FFFFFF', b: '#81D4FA', p: '#F48FB1' },
      rows: ['...k......k.....', '....k....k......', '.....kkkk.......', '....gggggg......', '...ggkwggkwg....', '...ggkkggkkg....',
        '...gggppgggg....', 'bb..gggggg..bb..', 'bbb.GGGGGG.bbb..', '.bbbGyyyyGbbb...', '..b.yyYYyy.b....', '....yYYYYy......',
        '....yyYYyy......', '.....yyyy.......', '......yy........', '................']
    },
    // ---------- Clase "Agentes de IA" ----------
    byte: { // robot agente (turquesa)
      pal: { y: '#FFD23F', k: '#263238', s: '#B0BEC5', b: '#1A237E', c: '#4DD0E1', o: '#26A69A', w: '#FFFFFF' },
      rows: ['.....y......', '.....k......', '..ssssssss..', '..sbbbbbbs..', '..sbcbbcbs..', '..sbbbbbbs..',
        '..ssssssss..', '.k.oooooo.k.', '.ksoowwoosk.', '...oooooo...', '...ss..ss...', '...kk..kk...']
    },
    chip: { // robot agente (rosa)
      pal: { y: '#4DD0E1', k: '#263238', s: '#CFD8DC', b: '#311B92', c: '#FFEB3B', o: '#EC407A', w: '#FFFFFF' },
      rows: ['.....y......', '.....k......', '..ssssssss..', '..sbbbbbbs..', '..sbcbbcbs..', '..sbbbbbbs..',
        '..ssssssss..', '.k.oooooo.k.', '.ksoowwoosk.', '...oooooo...', '...ss..ss...', '...kk..kk...']
    },
    dato: { // cristal de datos
      pal: { c: '#80DEEA', C: '#00ACC1', w: '#FFFFFF' },
      rows: ['.....cc.....', '....cCCc....', '...cCwwCc...', '..cCwCCwCc..', '.cCCCCCCCCc.', '..cCCCCCCc..',
        '...cCCCCc...', '....cCCc....', '.....cc.....']
    },
    bug: { // falla del sistema con forma de escarabajo
      pal: { r: '#AB47BC', R: '#6A1B9A', k: '#263238', w: '#FFFFFF' },
      rows: ['..k......k..', '...k....k...', '....kkkk....', '...rrrrrr...', '..rwkrrwkr..', '..rrrrrrrr..',
        '.krRRrrRRrk.', '..rrrrrrrr..', '.krRRrrRRrk.', '...rrrrrr...', '..k......k..']
    },
    base: { // base de carga con pantalla
      pal: { b: '#37474F', g: '#43A047', w: '#FFFFFF', y: '#FFD23F', k: '#263238' },
      rows: ['.....yy.....', '....y..y....', '.....kk.....', '.bbbbbbbbbb.', '.bggggggggb.', '.bggggggwgb.',
        '.bgwgggwggb.', '.bggwgwgggb.', '.bgggwggggb.', '.bggggggggb.', '.bbbbbbbbbb.', '....kkkk....']
    },
    nova: { // asistente virtual (tutora)
      pal: { c: '#4DD0E1', C: '#B2EBF2', w: '#FFFFFF', k: '#1A237E', y: '#FFD23F', b: '#7E57C2', B: '#B39DDB' },
      rows: ['.......y........', '.......k........', '....cccccccc....', '...cCCCCCCCCc...', '..cCwwCCCCwwCc..', '..cCwkCCCCwkCc..',
        '..cCCCCCCCCCCc..', '..cCCkCCCCkCCc..', '..cCCCkkkkCCCc..', '...cCCCCCCCCc...', '....cccccccc....', '......bbbb......',
        '....bbbbbbbb....', '...bbBBBBBBbb...', '....bbbbbbbb....', '................']
    },
    // ---------- Clase "Arma tu drone" ----------
    dron: { // drone visto de frente
      pal: { k: '#263238', g: '#90A4AE', b: '#0D5085', y: '#F2C508', r: '#E94945', c: '#3EBFE3', w: '#FFFFFF' },
      rows: ['gggg....gggg', '.kk......kk.', '.kk......kk.', '.kbbbbbbbbk.', '..bcwbbcwb..', '..bbbyybbb..', '..rbbbbbbr..',
        '.kk..kk..kk.', '.k...kk...k.', '............']
    },
    helice: { // tutora "Capitana Hélice"
      pal: { k: '#263238', s: '#FFD8B5', h: '#7A3E1D', y: '#F2C508', b: '#0D5085', w: '#FFFFFF', g: '#90A4AE' },
      rows: ['..gggggggggg..', '......kk......', '....yyyyyy....', '...yhhhhhhy...', '...hsssssshh..', '...hswkswksh..', '...hsssssssh..',
        '....ssskkss...', '....bbbbbb....', '...bbbybbbbb..', '..sbbbbbbbbs..', '...bbbbbbbb...', '....kk..kk....']
    },
    // ---------- Clase "Técnico de celulares" ----------
    celular: {
      pal: { k: '#263238', g: '#8a8680', s: '#0b1020', c: '#3EBFE3', b: '#B6D485', w: '#FFFFFF' },
      rows: ['.gggggggg.', 'gkkkkkkkkg', 'gkcccccckg', 'gkcwwwwckg', 'gkcccccckg', 'gkcbbbbckg', 'gkcbbbbckg', 'gkcccccckg', 'gkcccccckg', 'gkkkkkkkkg', 'gkkkggkkkg', '.gggggggg.']
    },
    volta: { // tutora "Ingeniera Volta"
      pal: { k: '#263238', s: '#C68B59', h: '#2B1B12', y: '#3EBFE3', b: '#254E64', w: '#FFFFFF', g: '#F2C508', m: '#B5473A' },
      rows: ['....hhhhhh....', '...hhhhhhhh...', '..hhssssssh...', '..hsyyssyysh..', '..hsywsswysh..', '..hssssssssh..', '...sssmmsss...', '....ssssss....', '....bbggbb....', '...bbbggbbbb..', '..sbbbbbbbbs..', '...bbbbbbbb...', '....kk..kk....']
    },
    pixel: { // tutor "Pixel", streamer con audífonos
      pal: { k: '#263238', s: '#E0A878', p: '#9089C1', a: '#E94945', e: '#1D2B36', m: '#B5473A', y: '#F2C508', t: '#3EBFE3', w: '#FFFFFF' },
      rows: ['....pppppp....', '...pppppppp...', '..aappppppaa..', '.aassssssssaa.', '.aaseesseesaa.', '.aassssssssaa.', '..assmmmmssa..', '..y.ssssss....', '....tttttt....', '...tttwwttt...', '..sttttttttts.', '...tttttttt...', '....kk..kk....']
    },
    // ---------- Objetos ----------
    hueso: {
      pal: { w: '#FFFFFF', g: '#CFD8DC' },
      rows: ['ww......ww..', 'wwwwwwwwwww.', '.wwwwwwwwww.', 'wwgggggggww.', 'ww......ww..']
    },
    moneda: {
      pal: { y: '#FFD23F', o: '#F9A825', w: '#FFF9C4', k: '#B26A00' },
      rows: ['..oooo..', '.oyyyyo.', 'oywyykyo', 'oywykyyo', 'oyykyyyo', 'oyykyyyo', '.oyyyyo.', '..oooo..']
    },
    llave: {
      pal: { y: '#FFD23F', o: '#C79100' },
      rows: ['.yyy........', 'y...y.......', 'y...yyyyyyyy', 'y...y...o.o.', '.yyy....o.o.']
    },
    // ---------- Metas ----------
    casita: {
      pal: { r: '#E53935', R: '#9A1F1F', b: '#C68642', B: '#7A4A1E', k: '#3E2723', y: '#FFD23F' },
      rows: ['.....rr.....', '....rrrr....', '...rrrrrr...', '..rrrrrrrr..', '.rrrrrrrrrr.', 'RRRRRRRRRRRR',
        '.bbbbbbbbbb.', '.bbbkkkkbbb.', '.bbkkkkkkbb.', '.bbkkkkkkbb.', '.BBkkkkkkBB.', '.BBBBBBBBBB.']
    },
    cofre: {
      pal: { b: '#8D5524', B: '#5D3A1A', y: '#FFD23F', k: '#3E2723' },
      rows: ['..bbbbbbbb..', '.bbbbbbbbbb.', 'byybbbbbbyyb', 'BBBBByyBBBBB', 'bbbbbykbbbbb', 'byybbyybbyyb',
        'bbbbbbbbbbbb', 'BBBBBBBBBBBB']
    },
    cofreAbierto: {
      pal: { b: '#8D5524', B: '#5D3A1A', y: '#FFD23F', w: '#FFF59D', k: '#3E2723', r: '#E53935', c: '#4FC3F7' },
      rows: ['.bbbbbbbbbb.', 'byybbbbbbyyb', 'BBBBBBBBBBBB', '.wywrywcywy.', 'ywyywyywyyyw', 'byybbyybbyyb',
        'bbbbbbbbbbbb', 'BBBBBBBBBBBB']
    },
    puerta: {
      pal: { g: '#90A4AE', G: '#546E7A', b: '#8D5524', B: '#5D3A1A', y: '#FFD23F', k: '#263238' },
      rows: ['GGGGGGGGGGGG', 'GggggggggggG', 'Ggg.bbbb.ggG', 'Gg.bbBBbb.gG', 'Gg.bBbbBb.gG', 'Gg.bbbbbb.gG',
        'Gg.bBbbyb.gG', 'Gg.bbbbbb.gG', 'Gg.bBbbBb.gG', 'Gg.bbbbbb.gG', 'GGGGGGGGGGGG']
    }
  };

  // Dibuja un sprite en un contexto 2D, centrado en la casilla (x, y, T) y apoyado abajo.
  function draw(ctx, sp, x, y, T, opt) {
    opt = opt || {};
    var rows = sp.rows, w = rows[0].length, h = rows.length;
    var px = T * (opt.scale || 0.78) / Math.max(w, h * 0.9);
    var ox = x + (T - w * px) / 2;
    var oy = opt.center ? y + (T - h * px) / 2 : y + T - h * px - T * 0.1;
    for (var r = 0; r < h; r++) {
      for (var c = 0; c < w; c++) {
        var ch = rows[r].charAt(opt.flip ? w - 1 - c : c);
        if (ch === '.' || !sp.pal[ch]) continue;
        ctx.fillStyle = opt.tint && ch !== 'k' ? opt.tint : sp.pal[ch];
        var x0 = Math.round(ox + c * px), y0 = Math.round(oy + r * px);
        ctx.fillRect(x0, y0, Math.round(ox + (c + 1) * px) - x0, Math.round(oy + (r + 1) * px) - y0);
      }
    }
  }
  // Crea un <canvas> con el sprite (para botones y tarjetas)
  function canvasOf(name, size, opt) {
    var c = document.createElement('canvas'), r = window.devicePixelRatio || 1;
    c.width = size * r; c.height = size * r;
    c.style.width = size + 'px'; c.style.height = size + 'px';
    c.style.imageRendering = 'pixelated';
    c.setAttribute('aria-hidden', 'true');
    var x = c.getContext('2d'); x.setTransform(r, 0, 0, r, 0, 0);
    if (S[name]) draw(x, S[name], 0, 0, size, Object.assign({ scale: 0.9, center: true }, opt || {}));
    return c;
  }

  window.IK_SPRITES = S;
  window.IKSprites = { draw: draw, canvasOf: canvasOf, all: S };
})();
