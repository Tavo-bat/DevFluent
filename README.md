# DevFluent

Plataforma web progresiva (PWA) de autoaprendizaje de **inglés real y técnico** diseñada para hispanohablantes que estudian o trabajan en análisis y desarrollo de software.

Combina una ruta estructurada de **A1 a C1 (MCER)** con práctica interactiva impulsada por IA en tres enfoques configurables: **Mixto**, **Cotidiano** y **Tech**.

---

## Características principales

- **Test de Nivel Inicial (A1 – C1):** evaluación progresiva de 25 preguntas (5 por nivel) sin pistas, opción para omitir si no estás seguro y diagnóstico detallado por nivel MCER.
- **Ruta Progresiva (A1 – C1):** 40 temas prácticos (8 por nivel) con reglas claras en español, ejemplos cotidianos y tech con audio (US/UK) y validación de dominio.
- **Vocabulario activo:** banco curado por nivel y categoría (cotidiano, tech, *phrasal verbs*, conectores), generación de nuevas palabras con IA y práctica interactiva (*flashcards*, opción múltiple y escritura).
- **Laboratorio de Práctica:**
  - **Escucha:** comprensión auditiva real con audio primero (sin texto visible), control de acento US/UK y velocidad 1x/0.75x, 3 preguntas de comprensión y transcripción revelada con expresiones clave guardables.
  - **Gramática:** completar frases, corregir errores, traducir expresiones reales y ordenar oraciones.
  - **Pronunciación:** grabación de voz con diagnóstico fonético y modo silencioso (dictado) para practicar sin micrófono.
  - **Escritura:** retos de redacción reales (Slack, tickets, PRs, mensajes cotidianos) con corrección y alternativa nativa.
  - **Conversaciones breves:** *roleplays* guiados de 5 turnos con pistas de vocabulario y resumen final.
- **Sesión rápida de 10 minutos:** rutina combinada de gramática, pronunciación/escucha y micro-escritura.
- **Repaso inteligente:** tarjetas con repetición espaciada (SRS), diario automático de errores y cola de frases de voz pospuestas.
- **PWA instalable y respaldo local:** soporte para modo claro/oscuro, instalación en móvil/escritorio y exportación/importación del progreso en JSON.

---

## Stack tecnológico

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons, `vite-plugin-pwa`
- **Backend / API:** Express + funciones serverless de Vercel (`/api/index.ts`)
- **IA:** Google Gemini API (`@google/genai`) con reintentos, respaldo automático entre modelos y manejo amigable de errores
- **Audio:** Web Speech API (síntesis US/UK con velocidad normal/lenta) y MediaRecorder API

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
