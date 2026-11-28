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

## Publicación y APK
- Web (PWA): GitHub Pages, repo `fabperezr-creator/serena` → https://fabperezr-creator.github.io/serena/. Publicar = `git push` a `main`. El service worker (`sw.js`, red primero) hace que la app instalada tome la versión nueva sola. Sube `VERSION` en `sw.js` en cambios grandes.
- Verificación TWA: repo `fabperezr-creator/fabperezr-creator.github.io` (carpeta local `sitio-raiz/`, ignorada) sirve `/.well-known/assetlinks.json` con la huella SHA-256 de la llave.
- APK: proyecto Android en `android/` (ignorado por git), generado con `node tools/twa.js` (Bubblewrap core). Paquete `io.github.fabperezr_creator.serena`, minSdk 24.
  - Compilar: en `android/`, `gradlew.bat assembleRelease` (JAVA_HOME = Temurin 17, ANDROID_HOME = %LOCALAPPDATA%\Android\Sdk), luego firmar con `apksigner.jar sign` usando `serena.keystore`. `bubblewrap build` falla al firmar por las rutas con espacios.
  - La contraseña de la llave está en `android/LLAVE-NO-BORRAR.txt`. Sin esa llave no se pueden publicar nuevas versiones de la APK sobre la instalada.
  - Solo hace falta otra APK si cambian el nombre, el ícono o la configuración de Android; el contenido se actualiza desde la web.

## Estilo
Azafrán `#f6b93b` dominante, cacao de apoyo, azul eléctrico de acento; fuentes Fredoka + Nunito Sans; soporta modo claro/oscuro. Tono cálido, claro y honesto.
