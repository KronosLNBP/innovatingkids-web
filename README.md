# innovatingkids-web

Sitio de **Innovating Kids** (https://www.innovatingkids.com.mx): programación, robótica y videojuegos para niños. Parte de Grupo Empresarial Díaz.

Es un sitio estático (HTML, CSS y JavaScript, sin compilación). Se puede publicar en cualquier hosting o en Cloudflare Pages, Netlify o GitHub Pages.

## Estructura

```
index.html                 Página de inicio
clase-muestra.html         Página de aterrizaje para anuncios: beneficio, 3 pasos, cursos, modalidades y formulario de clase muestra (encabezado sin menú)
cursos.html                Detalle de los 6 cursos y temarios descargables (PDF en temarios/)
modalidades.html           Modalidades online, híbrida y presencial a detalle
programacion-con-bloques.html  Juego de programación con bloques (51 niveles en 7 capítulos; los capítulos 5–7 son sesiones de 45 min con el bloque «truco» (funciones); mundos bosque, espacio, parque, isla pirata y castillo; ?profe=1 desbloquea todo)
juego-hardware.html        Juego de computación básica: hardware (9 niveles: 6 cortos + 3 sesiones de 45 min con misiones — puertos y conexiones, cuidado y seguridad, archivos y almacenamiento; la sesión se puede retomar donde se quedó; ?profe=1 desbloquea todo)
criaturas.html             SOLO ALUMNOS. Clase «Exploradores de criaturas» (45 min): mismas mecánicas que dinosaurios con criaturas originales (ajolote, xolo, colibrí, nopal, monarca), tutora Lumi; misiones en js/criaturas-niveles.js
dinosaurios.html           SOLO ALUMNOS (js/solo-alumnos.js pide sesión del portal; noindex, fuera del sitemap y del pie). Clase «Vivir con dinosaurios» (45 min): 9 misiones, 5 con bloques y 4 con código estilo Python; tutor virtual Profe Rex (js/tutor.js, genérico: textos en IK_BLOQUES_CONFIG.tutor; con reglas, sin IA) y misiones en js/dino-niveles.js
navidad.html               Aventura de Navidad: juego de bloques (6–10 años, 8 niveles) con el motor de js/bloques.js y los niveles de js/navidad-niveles.js (window.IK_BLOQUES_CONFIG)
juego-cubos.html           Mundo de Cubos: juego en 3D isométrico (6–12 años, 8 niveles ~20 min + modo libre): instrucciones avanzar/girar/poner/quitar/repetir; botón para escuchar la misión en voz alta (?profe=1 desbloquea todo)
tutorial-astro-salto.html  Tutorial de JavaScript (12–15 años): crear un juego de aleteo en 11 pasos con editor, vista previa y comprobaciones automáticas (?profe=1 desbloquea todo)
alumnos.html / admin.html  Portal de alumnos y panel del maestro (Firebase)
aviso-de-privacidad.html   Aviso de privacidad (borrador)
404.html                   Página de error
css/styles.css             Estilos
js/config.js               Número de WhatsApp (editar aquí)
js/main.js                 Menú, preguntas frecuentes, formulario, animaciones de entrada y botón "Volver arriba"
js/bloques.js              Juego de bloques: niveles, editor arrastrar/soltar y animación (sin librerías)
js/hardware.js             Juego de hardware: niveles (arreglo LEVELS) y dibujos SVG de las piezas
js/ik-sprites.js           Personajes y objetos en pixel art (perrito, gatito, pirata, ninja, vikinga, abeja, cangrejo…)
js/ik-audio.js             Sonidos y música generados con Web Audio (sin archivos); botones Sonido/Música
js/cubos.js                Mundo de Cubos: niveles (LEVELS), reglas, programa y dibujo isométrico en canvas (sin librerías)
js/aleteo-pasos.js         Pasos del tutorial Astro Salto (texto, código inicial, solución y comprobaciones)
js/aleteo.js               Editor y ejecución del tutorial: el código del alumno corre en un iframe aislado (sandbox)
js/progreso.js             Guarda las estrellas de los juegos en la cuenta del alumno si entró al portal
img/                       Imágenes (ver abajo); img/mascota/ tiene las ilustraciones del astronauta (mascota)
video/                     Video de 1 minuto de la portada (MP4 1280x720, sin audio; póster en img/video-poster.jpg). Colores y tipografía de marca en css/styles.css (:root)
robots.txt, sitemap.xml    SEO
```

## Páginas publicadas

- `/` (index.html) — portada
- `/clase-muestra.html` — landing de clase muestra para anuncios
- `/cursos.html` — detalle de cursos y temarios
- `/modalidades.html` — online, híbrido y presencial
- `/programacion-con-bloques.html` — juego de programación con bloques
- `/juego-hardware.html` — juego de computación básica (hardware)
- `/navidad.html` — Aventura de Navidad (bloques)
- `/juego-cubos.html` — Mundo de Cubos (3D)
- `/tutorial-astro-salto.html` — tutorial: crea tu videojuego de aleteo con JavaScript
- `/aviso-de-privacidad.html` — aviso de privacidad (borrador; fuera del sitemap)
- `/alumnos.html` — portal de alumnos con Firebase (noindex; fuera del sitemap)
- `/admin.html` — administración del portal (noindex; fuera del sitemap)

Todas las páginas internas tienen el bloque "También te puede interesar". Las animaciones de entrada respetan `prefers-reduced-motion` y, si el JavaScript no carga, el contenido se ve normal.

## Portal de alumnos (Firebase)

Login de alumnos en `alumnos.html` y panel de administración en `admin.html`. No requiere servidor: usa Firebase Authentication (correo y contraseña) y Cloud Firestore desde el navegador. Funciona en el plan gratuito (Spark).

**Archivos:** `js/firebase-config.js` (configuración), `js/portal-fb.js` (conexión compartida), `js/alumnos.js`, `js/admin.js`, `firestore.rules` (reglas de seguridad).

### Qué ve el alumno
- **Mis niveles:** los juegos de Computación básica (hardware) y Programación con bloques, con niveles terminados y estrellas. Al jugar con sesión iniciada, las estrellas se guardan en `alumnos/{uid}/juegos/{juego}`.
- **Mis cursos y avance:** cursos inscritos, barra de avance y módulos completados.
- **Materiales y temarios:** enlaces que solo ven los alumnos inscritos en ese curso.
- **Calificaciones y constancias:** calificación por módulo (0–10), promedio y botón para descargar la constancia.

### Cómo se crean las cuentas
Solo el administrador da de alta alumnos en `admin.html`; no hay registro libre. Cada alumno entra con:
- un **usuario** (ej. `ana.lopez`; por dentro es `ana.lopez@alumnos.innovatingkids.com.mx`, un correo que no recibe mensajes), o
- un **correo real** (el suyo o el de su mamá/papá). Con correo puede recuperar su contraseña solo.

Si un alumno con usuario olvida su contraseña: Editar → «Contraseña olvidada» → «Crear acceso nuevo». Se crea otra cuenta con sus cursos, avance y calificaciones, y la anterior queda desactivada (desde la página no se puede cambiar la contraseña de otra cuenta).

### Activarlo (una sola vez, ~15 minutos)
1. Entra a https://console.firebase.google.com con la cuenta de Google del negocio → **Agregar proyecto** (ej. `innovating-kids`). Google Analytics es opcional.
2. **Authentication → Comenzar → Método de acceso → Correo electrónico/contraseña → Habilitar** (solo la primera opción). En **Configuración → Dominios autorizados** agrega `innovatingkids.com.mx` y `www.innovatingkids.com.mx`.
3. **Firestore Database → Crear base de datos →** ubicación `nam5 (United States)` o la más cercana → modo **producción**.
4. En **Firestore → Reglas**, borra lo que hay, pega el contenido de `firestore.rules` y **Publicar**.
5. **Configuración del proyecto (engrane) → Tus apps → Web (`</>`)** → nombre `Sitio web` (sin Hosting) → copia el objeto `firebaseConfig` y pégalo en `js/firebase-config.js` en lugar de `null`. Esos datos no son secretos; la seguridad la dan las reglas.
6. **Primer administrador:** en **Authentication → Usuarios → Agregar usuario**, crea tu correo y contraseña. Copia su **UID**. En **Firestore → Iniciar colección** → ID `admins` → ID del documento = ese UID → campo `nombre` (texto) con tu nombre → Guardar.
7. Publica (push a `main`), entra a `/admin.html`, pestaña **Cursos → «Cargar los 6 cursos del sitio»** y agrega los módulos de cada curso. Luego da de alta alumnos.
8. Proyecto actual: `kids-cd56a` (configurado el 24 nov 2026). El enlace «Acceso alumnos» está en el pie de las páginas principales.

### Datos en Firestore
| Ruta | Contenido | Quién lee / escribe |
|---|---|---|
| `admins/{uid}` | administradores | se crea a mano en la consola |
| `alumnos/{uid}` | nombre, usuario/correo, tutor, WhatsApp, `cursos[]`, `activo` | el alumno lee lo suyo; admin escribe |
| `alumnos/{uid}/avance/{curso}` | `completados[]`, `calificaciones{}`, `constanciaUrl` | el alumno lee lo suyo; admin escribe |
| `alumnos/{uid}/juegos/{juego}` (hardware, bloques, aleteo, cubos, navidad…; las reglas aceptan cualquier nombre de juego) | `niveles{}` (estrellas por nivel), `total` | el alumno lee y guarda lo suyo; admin lee |
| `cursos/{curso}` | nombre, orden, `modulos[{id, titulo}]` | cualquiera con sesión lee; admin escribe |
| `cursos/{curso}/privado/materiales` | `items[{titulo, url}]` | alumnos activos inscritos; admin escribe |

### Notas
- **Materiales y constancias son enlaces** (Google Drive, YouTube, etc.). Firebase Storage ya no está en el plan gratuito. En Drive, «Cualquier persona con el enlace» puede abrir el archivo si alguien comparte el enlace; para constancias usa un enlace por alumno.
- Si cambias el nombre de un módulo, se reinicia su avance y calificación (el módulo se identifica por su nombre al guardar).
- Datos personales de menores: guarda solo lo necesario (nombre y, si quieres, tutor y WhatsApp) y actualiza el aviso de privacidad para mencionar el portal y Firebase (Google) como encargado.
- Para borrar por completo una cuenta: Authentication → Usuarios → eliminar, y en Firestore borra `alumnos/{uid}`.

## Antes de publicar

### 1. Imágenes
Copia la carpeta `img/` del hosting actual a este repositorio. El sitio usa los mismos nombres de archivo:

- `img/logo.png` y `img/favicon.png` (logo oficial con el astronauta, incluido en el repositorio)
- `img/student/1.jpg`
- `img/alumnos/alumno1.jpeg`, `alumno2.jpeg`, `alumno3.jpeg`

Recomendado: convertirlas a `.webp` y reducirlas a máximo 1600 px de ancho para que el sitio cargue rápido.

### 2. WhatsApp
El número está en `js/config.js` (con lada 52, solo dígitos). Todos los botones de WhatsApp y el formulario lo toman de ahí.

### 3. Datos por agregar cuando estén listos
Para publicar se dejaron fuera, sin inventar nada:

- Fecha de inicio de inscripciones
- Rango de edades (general y por curso)
- Máximo de alumnos por grupo
- Dirección y horario del laboratorio
- Testimonio real de una familia (con su autorización)
- Precios
- Enlaces de Facebook e Instagram

### 4. Aviso de privacidad
`aviso-de-privacidad.html` es un borrador. Complétalo y revísalo con asesoría legal: el formulario recaba datos de menores de edad.

## Publicación
Cada cambio en `main` se publica solo por FTP (`.github/workflows/deploy.yml`) con los secrets `FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD` y `FTP_SERVER_DIR`. Antes de subir, el flujo guarda un respaldo de las páginas que reemplaza en los *Artifacts* de cada ejecución (90 días).

## Cómo funciona el formulario
No necesita servidor: valida los datos y abre WhatsApp con un mensaje ya escrito (nombre, WhatsApp, edad, curso y modalidad). Si después quieren guardar los registros en una hoja de cálculo o CRM, se puede conectar a Formspree, Google Forms o un webhook.

## Probar en tu computadora
Abre `index.html` en el navegador, o desde esta carpeta ejecuta:

```
python3 -m http.server 8000
```

y entra a http://localhost:8000.

## Contenido de los cursos

`js/contenido-cursos.js` tiene los 8 módulos sugeridos de cada curso del sitio (objetivo, temas, actividad y reto).
En el panel (pestaña Cursos), el botón «Agregar módulos y guías sugeridos» llena los cursos que todavía no tienen
módulos y agrega a sus materiales la guía del alumno (`guia.html?curso=ID`, solo para alumnos con sesión) y los temarios en PDF.
Los cursos que ya tienen módulos no se modifican.

## Clase "Agentes de IA" (agentes-ia.html)

Clase de 45 minutos, solo para alumnos con sesión: 9 misiones (5 con bloques y 4 con código estilo Python) en el mundo
"Ciudad digital", con Byte, el robot agente, y Nova, la tutora virtual. Enseña el ciclo de un agente de IA
(objetivo, plan, datos, herramientas, percibir, decidir, actuar y supervisión humana). Niveles en `js/ia-niveles.js`;
el progreso se guarda como juego `agentes-ia` y aparece en "Mis niveles" y en el panel.
