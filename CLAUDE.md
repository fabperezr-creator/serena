# El traductor de Serena

App web (una sola página, `index.html`) que interpreta la conducta y los ladridos de **Serena**, una Boyera de Berna. Todo en español (es-MX).

Artifact original en claude.ai: https://claude.ai/artifact/LhvXf7No8MraYNrCNTnpsr
(`index.html` es una copia local de la versión 1795828651-fb99, descargada el 2026-11-27.)

## Qué hace
- **Conducta y contexto**: chips de señales (sonido, cola, orejas, ojos, boca, cuerpo, contexto). Cada señal suma pesos a 10 emociones (`S`: juego, saludo, relajado, alerta, amenaza, miedo, estres, demanda, dolor, soledad). Muestra la traducción más probable, confianza, barras de lectura emocional y avisos (torsión gástrica, golpe de calor, juego vs. amenaza).
- **Diario de Serena**: el usuario registra qué resultó ser realmente; esos registros ajustan los pesos (aprendizaje por señal, `learned()`), y se muestran estadísticas y patrones.
- **Analizar un sonido**: sube audio/video; análisis local con Web Audio (tono por autocorrelación, tonalidad, número de vocalizaciones, pausas) e interpretación según el Family Dog Project / reglas de Morton.
- Diccionario de señales con buscador y sección de fuentes científicas.

## Almacenamiento
- En claude.ai usa la capacidad `db` del artifact (`claude.use('db')`, colección `serena`).
- Fuera de claude.ai (p. ej. abriendo el archivo local) cae a `localStorage` con la clave `serena-diario`. Los datos del diario en la nube **no** están en este archivo.

## Módulos de salud (`salud.js`)
- **Alimentación**: señales de conducta alimentaria → hallazgos por severidad (prevención / veterinario / casa), con énfasis en torsión gástrica, sobrepeso y crecimiento de raza grande. Calculadora de ración: RER = 70 × kg^0.75 × factor de etapa/actividad; con sobrepeso usa el peso meta y factor 1.0.
- **Alergias**: puntuación entre pulgas, atopia, alimento y contacto + diario de comezón por proteína (localStorage `serena-salud`).
- Respaldo/restauración en JSON (pie de página).

## Video (`video.js`)
- Panel al inicio de «Conducta y contexto». Muestrea hasta 60 s del video (~4 cuadros/s, máx. 240) en un `<video>` oculto.
- Detector: COCO-SSD `lite_mobilenet_v2` con TF.js desde jsDelivr (se carga al primer uso; el SW lo guarda para uso sin internet). Si no carga, usa solo diferencia de cuadros.
- Actividad = 0.2·cambio de píxeles en la caja + 0.8·velocidad en largos de cuerpo/s (÷4). Eventos: ráfaga (>0.5 por 2 s), congelarse (tras >0.35 queda <0.1 por 1 s, salvo si se echó), postura baja (alto/ancho < 0.7× mediana), acercarse/alejarse (cambio de escala en ancho y alto), ida y vuelta (≥3 cambios de dirección, sin ráfagas).
- Sugiere chips en el formulario (clase `.sug`, etiqueta «video») vía `window.SerenaCore`; el grupo `mov` (Movimiento) se agregó a `G`. `interpret()` devuelve `c` = chip de sonido.
- Probado solo con videos sintéticos y un detector simulado; calibrar umbrales con videos reales de Serena.

## Datos compartidos en familia (`nube.js`)
- `window.SerenaStore`: colecciones `conducta` y `alergias`, más `ajustes/general` (ración). Sin familia guarda en localStorage (claves `serena-diario`, `serena-salud`, `serena-ajustes`).
- Con familia: Firestore del proyecto Firebase **serena-67e52** (`firebase-config.js`, config pública), ruta `familias/{código}/…`. El código (24 caracteres aleatorios) viaja en la liga `?familia=`; quien la tiene lee y escribe. Caché local persistente: funciona sin internet.
- Reglas en `firestore.rules` (validan campos y tamaños; no se pueden listar familias). Publicar reglas: `node tools/node_modules/firebase-tools/lib/bin/firebase.js deploy --only firestore:rules --project serena-67e52` (la sesión de Firebase vive en la terminal de la usuaria, no en el sandbox). `tools/firebase-setup.js` recrea todo.
- Al unirse a una familia, lo que había solo en el celular se sube una vez (`serena-migrado-*`).
- Cada registro guarda `quien` (nombre que se pide la primera vez).
- Hay un proyecto de Google Cloud sobrante, `serena-berner-e6435c`, sin Firebase; se puede borrar.

## Fotos y memoria visual (`vision.js`)
- El panel de medios acepta foto, video o audio. Foto: COCO-SSD (detector de `video.js`, expuesto como `SerenaCore.getDetector`) + postura aproximada por proporción de la caja.
- Memoria visual: MobileNet v2 α0.5 (TF.js, jsDelivr) → embedding 1280-d normalizado, cuantizado a int8, base64 (~1.7 KB) en `emb`; miniatura JPEG 320 px en `foto`. Se guardan con el registro de conducta al responder «¿Acertamos?».
- Al subir algo nuevo: kNN (coseno, top 5, pesos cos⁴) contra todos los registros con `emb` de la familia → `SerenaAdjunto.votes` suma a la puntuación en `render()` (fuerza 5·N/(N+3)). Una foto sola ya da lectura.

## Comida, peso y salud
- `comida.js` (vista `ali`, sección `#p-com`): catálogo `ajustes.alimentos` [{id,nombre,kcal(/kg),prot}], colección `comidas` {t,alim,g,tipo,comio,nota}, `pesos` {t,f,kg}. Meta kcal viene de la calculadora (`window.SerenaRacion`, evento `serena-racion`). Cruza comida con el diario de alergias (alimento principal de los 3 días previos).
- `vacunas.js` (vista `vac`): colección `salud` {t,tipo,nombre,fecha,proxima,vet,nota}; sugiere próxima fecha por tipo; exporta .ics; Inicio muestra lo que vence en ≤30 días.

## Interfaz
- Vistas por hash (`#home`, `#con`, `#ali`, `#alg`) con barra inferior; el botón atrás funciona. «¿Acertamos?» guarda con `res=pred` o deja elegir. Grupos de señales en `<details>` (abiertos: contexto, sonido, cola).
- `instalar.html`: página de instalación (botón PWA + APK).

## Publicación y APK
- Web (PWA): GitHub Pages, repo `fabperezr-creator/serena` → https://fabperezr-creator.github.io/serena/. Publicar = `git push` a `main`. El service worker (`sw.js`, red primero) hace que la app instalada tome la versión nueva sola. Sube `VERSION` en `sw.js` en cambios grandes.
- Verificación TWA: repo `fabperezr-creator/fabperezr-creator.github.io` (carpeta local `sitio-raiz/`, ignorada) sirve `/.well-known/assetlinks.json` con la huella SHA-256 de la llave.
- APK: proyecto Android en `android/` (ignorado por git), generado con `node tools/twa.js` (Bubblewrap core). Paquete `io.github.fabperezr_creator.serena`, minSdk 24.
  - Compilar: en `android/`, `gradlew.bat assembleRelease` (JAVA_HOME = Temurin 17, ANDROID_HOME = %LOCALAPPDATA%\Android\Sdk), luego firmar con `apksigner.jar sign` usando `serena.keystore`. `bubblewrap build` falla al firmar por las rutas con espacios.
  - La contraseña de la llave está en `android/LLAVE-NO-BORRAR.txt`. Sin esa llave no se pueden publicar nuevas versiones de la APK sobre la instalada.
  - Solo hace falta otra APK si cambian el nombre, el ícono o la configuración de Android; el contenido se actualiza desde la web.

## Estilo
Azafrán `#f6b93b` dominante, cacao de apoyo, azul eléctrico de acento; fuentes Fredoka + Nunito Sans; soporta modo claro/oscuro. Tono cálido, claro y honesto.
