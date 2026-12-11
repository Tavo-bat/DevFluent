# DevFluent

Plataforma web progresiva (PWA) de autoaprendizaje de **inglés real y técnico** diseñada para hispanohablantes que estudian o trabajan en análisis y desarrollo de software.

Combina una ruta estructurada de **A1 a C1 (MCER)** con práctica interactiva impulsada por IA en tres enfoques configurables: **Mixto**, **Cotidiano** y **Tech**.

---

## Características principales

- **Diccionario Contextual Inteligente (EN ↔ ES):** accesible desde cualquier pantalla (`Ctrl/Cmd + K`), con detección automática de idioma, nivel MCER calibrado, IPA (US/UK) fiel al consejo de pronunciación, alertas de falsos amigos, tabla completa de 5 formas para verbos con audio, ejemplos cotidianos/tech, colocaciones, familia léxica y caché local en `localStorage` (hasta 50 consultas para ahorrar cuota de IA).
- **Test de Nivel Inicial (A1 – C1):** evaluación progresiva de 25 preguntas (5 por nivel) sin pistas, opción para omitir si no estás seguro y diagnóstico detallado por nivel MCER.
- **Ruta Progresiva (A1 – C1) multirecurso:** 40 temas prácticos (8 por nivel) con reglas claras, bloque colapsable de fórmulas y error común de hispanohablantes, ejemplos cotidianos y tech con audio (US/UK), botón directo **Practicar este tema**, validación de dominio y enlaces gratuitos verificados por tipo (*Teoría*, *Ejercicios*, *Audio/Video*) de Perfect English Grammar, Test-English, Cambridge Grammar/Dictionary, British Council y BBC Learning English.
- **Vocabulario activo (local-first):** banco curado local de **110 expresiones reales** (22 por nivel A1–C1) filtrables por categoría (cotidiano, tech, *phrasal verbs*, conectores y **Trampas del español** para falsos amigos y confusiones clásicas), guía de pronunciación aproximada en español, acceso directo al Diccionario Contextual y generación opcional de nuevas palabras con IA.
- **Laboratorio de Práctica (flujo móvil en 2 pasos):**
  - **Lectura aplicada (local-first):** 15 lecturas reales curadas en local (3 por nivel A1–C1: Slack, reportes de bugs, correos laborales, comentarios de PR y notas cotidianas), audio US/UK a 1x/0.75x, palabras y expresiones tocables que abren el Diccionario sin perder el avance, 3 preguntas de comprensión e inferencia y botón opcional para generar lecturas nuevas con IA (guardadas en caché local).
  - **Escucha:** comprensión auditiva real con audio primero (sin texto visible), control de acento US/UK y velocidad 1x/0.75x, 3 preguntas de comprensión y transcripción revelada con expresiones clave guardables.
  - **Gramática:** completar frases, corregir errores, traducir expresiones reales y ordenar oraciones (con soporte para práctica dirigida desde cualquier tema de la Ruta A1–C1).
  - **Pronunciación:** grabación de voz con diagnóstico fonético y modo silencioso (dictado) para practicar sin micrófono.
  - **Escritura:** retos de redacción reales (Slack, tickets, PRs, mensajes cotidianos) con corrección y alternativa nativa.
  - **Conversaciones breves:** *roleplays* guiados de 5 turnos con pistas de vocabulario y resumen final.
- **Sesión rápida de 10 minutos:** rutina combinada de gramática, pronunciación/escucha y micro-escritura.
- **Repaso inteligente:** tarjetas con repetición espaciada (SRS), diario automático de errores y cola de frases de voz pospuestas.
- **PWA instalable y respaldo local:** soporte para modo claro/oscuro, selección inteligente de voces nativas en móvil y escritorio, instalación PWA y exportación/importación del progreso en JSON.

---

## Stack tecnológico

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, `vite-plugin-pwa`
- **Backend / API:** Express modular en `server/` con punto de entrada único serverless para Vercel (`/api/index.ts`)
- **IA:** Google Gemini API (`@google/genai`) con reintentos, respaldo automático entre modelos, caché local para diccionario/lecturas y manejo amigable de errores
- **Audio:** Web Speech API (selección inteligente de voces naturales US/UK en móvil/escritorio con velocidad normal/lenta) y MediaRecorder API

---

## Desarrollo local

### Requisitos
- Node.js 20 o superior
- Una clave de API de [Google AI Studio](https://aistudio.google.com/apikey)

### Instalación y ejecución

```bash
# 1. Clonar el repositorio
git clone <URL_DE_TU_REPOSITORIO>
cd <CARPETA_DEL_PROYECTO>

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Edita .env y agrega tu GEMINI_API_KEY

# 4. Iniciar en modo desarrollo (puerto 3000)
npm run dev
```

Abre `http://localhost:3000` en tu navegador.

### Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor Express + Vite en `http://localhost:3000` |
| `npm run build` | Compila el frontend PWA en `dist/` |
| `npm run lint` | Verifica tipos de TypeScript (`tsc --noEmit`) |
| `npm start` | Ejecuta el servidor en modo producción |

---

## Variables de entorno

| Variable | Requerida | Descripción |
| :--- | :---: | :--- |
| `GEMINI_API_KEY` | Sí | Clave de servidor para las llamadas a la API de Gemini (nunca usar prefijo `VITE_`) |
| `GEMINI_MODEL_LITE` | No | Modelo rápido por defecto (`gemini-3.5-flash-lite`) |
| `GEMINI_MODEL_FLASH` | No | Modelo de evaluación profunda por defecto (`gemini-4-hydrogen`) |

---

## Despliegue en Vercel

El proyecto incluye `vercel.json` y `/api/index.ts` listos para producción:

1. Sube el proyecto a un repositorio de **GitHub**.
2. Impórtalo en [Vercel](https://vercel.com) (**Add New → Project**).
3. En **Settings → Environment Variables**, agrega `GEMINI_API_KEY` con tu clave de Google AI Studio (marcando *Production*, *Preview* y *Development*).
4. Despliega el proyecto y verifica el estado de la API en `https://tu-dominio.vercel.app/api/health` (debe responder `{"ok":true,"hasServerKey":true}`).
