# Sistema de Evaluación para Agentes WhatsApp - iD Talento

## Descripción
Sistema completo de evaluación para la selección de perfiles de agentes de atención al cliente a través de WhatsApp, desarrollado según las especificaciones exactas del cliente.

## Características Principales

### ✅ Cumplimiento de Requerimientos del Cliente
- **4 Tests Secuenciales** con los umbrales exactos solicitados
- **Ponderación Específica**: Escritura (25%), Multitarea (20%), Resolución (35%), Comprensión (20%)
- **Clasificación**: APTO (≥70%) / NO APTO (<70%)
- **Progresión Automática** paso a paso entre tests
- **Integración OpenAI** para calificación automática de respuestas

### 🎯 Tests Implementados

#### Test 1: Escritura Rápida y Correcta (25%)
- **Umbral**: ≥45 WPM y ≥85% precisión
- **Medición en tiempo real**: WPM, precisión y tiempo
- **Texto realista** de atención al cliente

#### Test 2: Multitarea (20%)
- **Umbral**: >80% tasa de resolución
- **Gestión simultánea** de 3-4 chats de WhatsApp
- **Interfaz fiel a WhatsApp** con colores del logo iD Talento
- **Tiempo límite**: 10 minutos
- **Diferenciación clara** entre mensajes del chat y del usuario

#### Test 3: Resolución y Autonomía (35%)
- **5 escenarios complejos** de atención al cliente
- **Evaluación automática con IA** de completitud y coherencia
- **Medición de autonomía** y capacidad de resolución

#### Test 4: Comprensión Lectora (20%)
- **Umbral**: ≥80% aciertos
- **10 preguntas** basadas en casos prácticos
- **Políticas y procedimientos** realistas de empresa

### 🎨 Diseño y UX
- **Diseño minimalista** siguiendo últimos estándares
- **Colores del logo iD Talento**: Rojo (#E53E3E) y Azul (#3182CE)
- **Responsive design** para todos los dispositivos
- **Interfaz WhatsApp auténtica** en el test de multitarea
- **Animaciones suaves** y transiciones profesionales

### 🤖 Integración OpenAI
- **API Key configurada** para calificación automática
- **Evaluación inteligente** de respuestas en Test 3
- **Criterios específicos**: completitud, coherencia, profesionalismo, autonomía
- **Costos optimizados** usando GPT-3.5-turbo

### 📊 Sistema de Informes
- **Informe detallado** con resultados por candidato
- **Clasificación automática** APTO/NO APTO
- **Desglose por test** con ponderaciones
- **Recomendaciones personalizadas** de formación
- **Descarga de informes** en formato texto

## Tecnologías Utilizadas
- **Backend**: Node.js + Express
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **IA**: OpenAI GPT-3.5-turbo
- **Diseño**: CSS Grid, Flexbox, Variables CSS
- **Fuentes**: Inter (Google Fonts)
- **Iconos**: Font Awesome

## Instalación y Uso

### Prerrequisitos
- Node.js (v14 o superior)
- NPM

### Instalación
```bash
cd TestWhatsapp
npm install
```

### Ejecución
```bash
npm start
# o
node server.js
```

El sistema estará disponible en: `http://localhost:3000`

## Estructura del Proyecto
```
TestWhatsapp/
├── server.js              # Servidor Node.js con APIs
├── package.json           # Dependencias del proyecto
├── Logo.webp             # Logo de iD Talento
├── public/
│   ├── index.html        # Interfaz principal
│   ├── styles.css        # Estilos con colores del logo
│   └── app.js           # Lógica del frontend
└── README.md            # Documentación
```

## APIs Disponibles

### POST /api/start-session
Inicia una nueva sesión de evaluación
```json
{
  "candidateName": "string",
  "candidateEmail": "string"
}
```

### POST /api/evaluate-writing
Evalúa el test de escritura
```json
{
  "sessionId": "string",
  "text": "string",
  "timeSpent": "number",
  "wpm": "number",
  "accuracy": "number"
}
```

### POST /api/evaluate-multitask
Evalúa el test de multitarea
```json
{
  "sessionId": "string",
  "chatResults": "array",
  "totalTime": "number"
}
```

### POST /api/evaluate-resolution
Evalúa el test de resolución (usa OpenAI)
```json
{
  "sessionId": "string",
  "responses": "array"
}
```

### POST /api/evaluate-reading
Evalúa el test de comprensión lectora
```json
{
  "sessionId": "string",
  "answers": "array"
}
```

### GET /api/report/:sessionId
Genera informe completo de la evaluación

## Configuración OpenAI
La API key de OpenAI está configurada en `server.js`. Para producción, se recomienda usar variables de entorno:

```javascript
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'tu-api-key'
});
```

## Características Técnicas

### Seguridad
- Validación de datos en servidor
- Sanitización de inputs
- Manejo de errores robusto

### Performance
- Carga asíncrona de componentes
- Optimización de consultas a OpenAI
- Caché de sesiones en memoria

### Escalabilidad
- Arquitectura modular
- APIs RESTful
- Fácil integración con bases de datos

## Cumplimiento de Especificaciones

✅ **Umbrales exactos del cliente**
- Escritura: ≥45 WPM, ≥85% precisión
- Multitarea: >80% resolución, 3-4 chats
- Resolución: Evaluación completa y coherente
- Comprensión: ≥80% aciertos

✅ **Ponderación exacta**
- 25% + 20% + 35% + 20% = 100%

✅ **Clasificación requerida**
- APTO: ≥70% puntuación final
- NO APTO: <70% puntuación final

✅ **Progresión paso a paso**
- Completar Test 1 → Test 2 → Test 3 → Test 4 → Resultados

✅ **Interfaz WhatsApp auténtica**
- Colores del logo iD Talento
- Diferenciación clara mensajes chat vs usuario
- Diseño fiel a WhatsApp

✅ **IA para calificación**
- OpenAI integrado para Test 3
- Evaluación automática de calidad de respuestas

✅ **Informes completos**
- Resultados detallados por candidato
- Recomendaciones de formación
- Formato descargable

## 🚀 Deployment

### EasyPanel Deployment

#### Método 1: Deploy desde GitHub (Recomendado)
1. **Conectar repositorio en EasyPanel**:
   - Crear nueva aplicación en EasyPanel
   - Conectar con GitHub: `https://github.com/GMMO97/test-idtalento.git`
   - Seleccionar rama `main`

2. **Configurar variables de entorno**:
   ```env
   NODE_ENV=production
   OPENAI_API_KEY=tu-api-key-aqui
   PORT=3000
   ```

3. **Configuración de build**:
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Port: `3000`

#### Método 2: Deploy con Docker
1. **Usar Dockerfile incluido**:
   ```bash
   # EasyPanel detectará automáticamente el Dockerfile
   # O usar docker-compose.yml para configuración completa
   ```

2. **Variables de entorno requeridas**:
   - `OPENAI_API_KEY`: Tu API Key de OpenAI
   - `NODE_ENV`: `production`
   - `PORT`: `3000` (o el puerto que asigne EasyPanel)

#### Método 3: Deploy Manual
1. **Subir archivos**:
   - Comprimir proyecto (sin `node_modules`)
   - Subir a EasyPanel via FTP/SFTP

2. **Comandos de instalación**:
   ```bash
   npm install --production
   npm start
   ```

### Variables de Producción
```env
NODE_ENV=production
OPENAI_API_KEY=sk-proj-tu-api-key-completa
PORT=3000
```

### Otras Opciones de Despliegue
- **EasyPanel**: Configuración Docker incluida ✅
- **Heroku**: Compatible con Node.js
- **Vercel**: Compatible con Node.js
- **Railway**: Deploy directo desde GitHub
- **Local**: Desarrollo y testing

## Soporte
Para soporte técnico o modificaciones, contactar al equipo de desarrollo de iD Talento.

---
**Desarrollado por**: iD Talento  
**Versión**: 1.0.0  
**Fecha**: Septiembre 2025
