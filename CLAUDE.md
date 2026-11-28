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

## Estilo
Azafrán `#f6b93b` dominante, cacao de apoyo, azul eléctrico de acento; fuentes Fredoka + Nunito Sans; soporta modo claro/oscuro. Tono cálido, claro y honesto.
