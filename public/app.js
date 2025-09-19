// Estado global de la aplicación
let currentSession = null;
let currentTest = 1;
let testResults = {};

// Variables para Test 1 (Escritura)
let typingStartTime = null;
let typingTimer = null;
let wpmInterval = null;

// Variables para Test 2 (Multitarea)
let multitaskTimer = null;
let multitaskStartTime = null;
let currentChat = 1;
let chatData = {};
let multitaskTimeLeft = 600; // 10 minutos

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    setupEventListeners();
    initializeChatData();
    loadScenarios();
    loadReadingQuestions();
}

function setupEventListeners() {
    // Formulario inicial
    document.getElementById('candidateForm').addEventListener('submit', startEvaluation);
    
    // Test 1 - Escritura
    document.getElementById('startTypingBtn').addEventListener('click', startTypingTest);
    document.getElementById('finishTest1Btn').addEventListener('click', finishTest1);
    document.getElementById('typingInput').addEventListener('input', updateTypingStats);
    
    // Prevenir copiar y pegar en el test de escritura
    const typingInput = document.getElementById('typingInput');
    
    // Bloquear menú contextual (click derecho)
    typingInput.addEventListener('contextmenu', function(e) {
        e.preventDefault();
        return false;
    });
    
    // Bloquear atajos de teclado para copiar/pegar
    typingInput.addEventListener('keydown', function(e) {
        // Bloquear Ctrl+V (pegar), Ctrl+C (copiar), Ctrl+A (seleccionar todo)
        if (e.ctrlKey && (e.key === 'v' || e.key === 'V' || 
                         e.key === 'c' || e.key === 'C' || 
                         e.key === 'a' || e.key === 'A' ||
                         e.key === 'x' || e.key === 'X')) {
            e.preventDefault();
            showPasteWarning();
            return false;
        }
    });
    
    // Bloquear evento paste directamente
    typingInput.addEventListener('paste', function(e) {
        e.preventDefault();
        showPasteWarning();
        return false;
    });
    
    // Bloquear evento copy
    typingInput.addEventListener('copy', function(e) {
        e.preventDefault();
        return false;
    });
    
    // Bloquear evento cut
    typingInput.addEventListener('cut', function(e) {
        e.preventDefault();
        return false;
    });
    
    // Test 2 - Multitarea
    document.getElementById('startMultitaskBtn').addEventListener('click', startMultitaskTest);
    document.getElementById('finishTest2Btn').addEventListener('click', finishTest2);
    document.getElementById('sendBtn').addEventListener('click', sendMessage);
    document.getElementById('resolveBtn').addEventListener('click', resolveChat);
    document.getElementById('chatInput').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') sendMessage();
    });
    
    // Chat selection
    document.querySelectorAll('.chat-item').forEach(item => {
        item.addEventListener('click', function() {
            switchChat(parseInt(this.dataset.chat));
        });
    });
    
    // Test 3 - Resolución
    document.getElementById('finishTest3Btn').addEventListener('click', finishTest3);
    
    // Test 4 - Comprensión
    document.getElementById('finishTest4Btn').addEventListener('click', finishTest4);
    
    // Resultados
    document.getElementById('downloadReportBtn').addEventListener('click', downloadReport);
    document.getElementById('newEvaluationBtn').addEventListener('click', newEvaluation);
}

// Iniciar evaluación
async function startEvaluation(e) {
    e.preventDefault();
    
    const candidateName = document.getElementById('candidateName').value;
    const candidateEmail = document.getElementById('candidateEmail').value;
    
    showLoading(true);
    
    try {
        const response = await fetch('/api/start-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ candidateName, candidateEmail })
        });
        
        const data = await response.json();
        currentSession = data.sessionId;
        
        showScreen('test1Screen');
        updateProgress(25);
        
    } catch (error) {
        console.error('Error starting session:', error);
        alert('Error al iniciar la evaluación');
    } finally {
        showLoading(false);
    }
}

// Test 1: Escritura rápida
function startTypingTest() {
    const input = document.getElementById('typingInput');
    const startBtn = document.getElementById('startTypingBtn');
    const finishBtn = document.getElementById('finishTest1Btn');
    
    input.disabled = false;
    input.focus();
    startBtn.style.display = 'none';
    finishBtn.style.display = 'inline-flex';
    
    typingStartTime = Date.now();
    
    // Iniciar timer
    typingTimer = setInterval(updateTimer, 1000);
    wpmInterval = setInterval(calculateWPM, 1000);
}

function updateTimer() {
    const elapsed = Math.floor((Date.now() - typingStartTime) / 1000);
    const minutes = Math.floor(elapsed / 60);
    const seconds = elapsed % 60;
    document.getElementById('timeCounter').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function calculateWPM() {
    const input = document.getElementById('typingInput');
    const elapsed = (Date.now() - typingStartTime) / 1000 / 60; // minutos
    const words = input.value.trim().split(/\s+/).length;
    const wpm = elapsed > 0 ? Math.round(words / elapsed) : 0;
    
    document.getElementById('wpmCounter').textContent = wpm;
}

function updateTypingStats() {
    const input = document.getElementById('typingInput');
    const reference = document.getElementById('referenceText').textContent.trim();
    const typed = input.value.trim();
    
    if (typed.length === 0) {
        document.getElementById('accuracyCounter').textContent = '100%';
        return;
    }
    
    // Calcular precisión por palabras completas y posición correcta
    const referenceWords = reference.toLowerCase().split(/\s+/);
    const typedWords = typed.toLowerCase().split(/\s+/);
    
    let correctWords = 0;
    let totalTypedWords = typedWords.length;
    
    // Verificar palabras en la posición correcta
    for (let i = 0; i < Math.min(referenceWords.length, typedWords.length); i++) {
        if (referenceWords[i] === typedWords[i]) {
            correctWords++;
        }
    }
    
    // Si hay más palabras escritas que en la referencia, penalizar
    if (typedWords.length > referenceWords.length) {
        totalTypedWords = typedWords.length; // Penalizar palabras extra
    }
    
    // Calcular precisión: palabras correctas / total palabras escritas
    const accuracy = totalTypedWords > 0 ? Math.round((correctWords / totalTypedWords) * 100) : 0;
    
    // Si no hay ninguna palabra correcta en posición correcta, precisión = 0%
    const finalAccuracy = correctWords === 0 ? 0 : accuracy;
    
    document.getElementById('accuracyCounter').textContent = `${finalAccuracy}%`;
}

async function finishTest1() {
    clearInterval(typingTimer);
    clearInterval(wpmInterval);
    
    const input = document.getElementById('typingInput');
    const timeSpent = Math.floor((Date.now() - typingStartTime) / 1000);
    const wpm = parseInt(document.getElementById('wpmCounter').textContent);
    const accuracy = parseInt(document.getElementById('accuracyCounter').textContent.replace('%', ''));
    
    showLoading(true);
    
    try {
        const response = await fetch('/api/evaluate-writing', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sessionId: currentSession,
                text: input.value,
                timeSpent,
                wpm,
                accuracy
            })
        });
        
        const result = await response.json();
        testResults.test1 = result;
        
        showScreen('test2Screen');
        updateProgress(50);
        
    } catch (error) {
        console.error('Error evaluating test 1:', error);
        alert('Error al evaluar la prueba de escritura');
    } finally {
        showLoading(false);
    }
}

// Test 2: Multitarea
function initializeChatData() {
    chatData = {
        1: {
            name: 'María González',
            messages: [],
            resolved: false
        },
        2: {
            name: 'Carlos Rodríguez',
            messages: [],
            resolved: false
        },
        3: {
            name: 'Ana Martínez',
            messages: [],
            resolved: false
        },
        4: {
            name: 'Luis Fernández',
            messages: [],
            resolved: false
        }
    };
}

function startMultitaskTest() {
    document.getElementById('startMultitaskBtn').style.display = 'none';
    document.getElementById('finishTest2Btn').style.display = 'inline-flex';
    
    multitaskStartTime = Date.now();
    multitaskTimeLeft = 600; // 10 minutos
    
    // Iniciar timer
    multitaskTimer = setInterval(updateMultitaskTimer, 1000);
    
    // Cargar primer chat
    switchChat(1);
    
    // Habilitar controles
    document.getElementById('chatInput').disabled = false;
    document.getElementById('sendBtn').disabled = false;
    document.getElementById('resolveBtn').disabled = false;
    
    // Cargar mensajes iniciales de los chats
    chatData[1].messages = [
        { type: 'client', text: 'Hola, tengo un problema con mi factura', time: '10:30' },
        { type: 'client', text: 'Me cobraron de más este mes', time: '10:31' }
    ];
    chatData[2].messages = [
        { type: 'client', text: 'Buenos días, quiero información sobre el producto XYZ', time: '10:32' },
        { type: 'client', text: '¿Está disponible en color azul?', time: '10:33' }
    ];
    chatData[3].messages = [
        { type: 'client', text: 'Necesito cambiar mi dirección de entrega', time: '10:34' },
        { type: 'client', text: 'Mi pedido #12345 debe ir a otra dirección', time: '10:35' }
    ];
    chatData[4].messages = [
        { type: 'client', text: 'Quiero devolver un producto', time: '10:36' },
        { type: 'client', text: 'No me gustó la calidad', time: '10:37' }
    ];
    
    // Mostrar mensajes del primer chat
    loadChatMessages(1);
}

function updateMultitaskTimer() {
    multitaskTimeLeft--;
    
    const minutes = Math.floor(multitaskTimeLeft / 60);
    const seconds = multitaskTimeLeft % 60;
    document.getElementById('multitaskTimer').textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    if (multitaskTimeLeft <= 0) {
        finishTest2();
    }
}

function switchChat(chatId) {
    // Actualizar UI
    document.querySelectorAll('.chat-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-chat="${chatId}"]`).classList.add('active');
    
    currentChat = chatId;
    const chat = chatData[chatId];
    
    // Actualizar header
    document.getElementById('currentChatName').textContent = chat.name;
    
    // Cargar mensajes
    loadChatMessages(chatId);
}

function loadChatMessages(chatId) {
    const messagesContainer = document.getElementById('chatMessages');
    const chat = chatData[chatId];
    
    messagesContainer.innerHTML = '';
    
    chat.messages.forEach(message => {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${message.type}`;
        
        messageDiv.innerHTML = `
            <div class="message-bubble">
                ${message.text}
                <div class="message-time">${message.time}</div>
            </div>
        `;
        
        messagesContainer.appendChild(messageDiv);
    });
    
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

function sendMessage() {
    const input = document.getElementById('chatInput');
    const text = input.value.trim();
    
    if (!text) return;
    
    const now = new Date();
    const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    // Agregar mensaje del usuario
    chatData[currentChat].messages.push({
        type: 'user',
        text: text,
        time: time
    });
    
    // Limpiar input
    input.value = '';
    
    // Recargar mensajes
    loadChatMessages(currentChat);
}

function resolveChat() {
    chatData[currentChat].resolved = true;
    
    // Actualizar status visual
    const statusIcon = document.getElementById(`status${currentChat}`);
    statusIcon.innerHTML = '<i class="fas fa-check-circle"></i>';
    statusIcon.classList.add('resolved');
    
    // Actualizar contador
    const resolvedCount = Object.values(chatData).filter(chat => chat.resolved).length;
    document.getElementById('resolvedChats').textContent = `${resolvedCount}/4`;
    
    // Cambiar al siguiente chat no resuelto
    for (let i = 1; i <= 4; i++) {
        if (!chatData[i].resolved) {
            switchChat(i);
            break;
        }
    }
}

async function finishTest2() {
    clearInterval(multitaskTimer);
    
    // Incluir mensajes del chat para evaluación de IA
    const chatResults = Object.entries(chatData).map(([id, chat]) => ({
        chatId: id,
        customerName: chat.name,
        resolved: chat.resolved,
        messageCount: chat.messages.filter(m => m.type === 'user').length,
        messages: chat.messages // Incluir todos los mensajes para evaluación
    }));
    
    const totalTime = Math.floor((Date.now() - multitaskStartTime) / 1000);
    
    showLoading(true);
    
    try {
        const response = await fetch('/api/evaluate-multitask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sessionId: currentSession,
                chatResults,
                totalTime
            })
        });
        
        const result = await response.json();
        testResults.test2 = result;
        
        showScreen('test3Screen');
        updateProgress(75);
        
    } catch (error) {
        console.error('Error evaluating test 2:', error);
        alert('Error al evaluar la prueba de multitarea');
    } finally {
        showLoading(false);
    }
}

// Test 3: Resolución y autonomía
function loadScenarios() {
    const scenarios = [
        {
            title: 'Escenario 1: Cliente insatisfecho con producto',
            description: 'Un cliente compró un producto hace 3 días y dice que no funciona como esperaba. Quiere devolverlo pero ya lo usó. La política de devoluciones permite 7 días para productos sin usar.'
        },
        {
            title: 'Escenario 2: Retraso en envío',
            description: 'Un cliente pregunta por qué su pedido no ha llegado. Según el sistema, el pedido salió hace 2 días y debería llegar mañana. El cliente está preocupado porque es un regalo.'
        },
        {
            title: 'Escenario 3: Problema de facturación',
            description: 'Un cliente recibió una factura con un cargo adicional que no entiende. El cargo es por envío express que él dice no haber solicitado, pero en el sistema aparece como seleccionado.'
        },
        {
            title: 'Escenario 4: Consulta técnica compleja',
            description: 'Un cliente tiene problemas para configurar un producto tecnológico. Ha seguido las instrucciones pero no funciona. Necesita ayuda técnica especializada.'
        },
        {
            title: 'Escenario 5: Cambio de pedido',
            description: 'Un cliente quiere cambiar un producto de su pedido que aún no ha sido enviado. Quiere cambiar el color y la talla, pero la nueva combinación cuesta $20 más.'
        }
    ];
    
    const container = document.getElementById('scenariosContainer');
    container.innerHTML = '';
    
    scenarios.forEach((scenario, index) => {
        const scenarioDiv = document.createElement('div');
        scenarioDiv.className = 'scenario';
        scenarioDiv.innerHTML = `
            <h3>${scenario.title}</h3>
            <div class="scenario-description">${scenario.description}</div>
            <textarea placeholder="Escriba su respuesta completa aquí..." data-scenario="${index}"></textarea>
        `;
        container.appendChild(scenarioDiv);
    });
}

async function finishTest3() {
    const responses = [];
    const textareas = document.querySelectorAll('#scenariosContainer textarea');
    
    textareas.forEach((textarea, index) => {
        responses.push({
            scenario: textarea.previousElementSibling.textContent,
            answer: textarea.value
        });
    });
    
    // Validar que todas las respuestas estén completas
    if (responses.some(r => !r.answer.trim())) {
        alert('Por favor complete todas las respuestas antes de continuar');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch('/api/evaluate-resolution', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sessionId: currentSession,
                responses
            })
        });
        
        const result = await response.json();
        testResults.test3 = result;
        
        showScreen('test4Screen');
        updateProgress(90);
        
    } catch (error) {
        console.error('Error evaluating test 3:', error);
        alert('Error al evaluar la prueba de resolución');
    } finally {
        showLoading(false);
    }
}

// Test 4: Comprensión lectora
function loadReadingQuestions() {
    const questions = [
        {
            text: 'Un cliente compra un producto con garantía de 2 años. Después de 18 meses, el producto falla por uso normal. Según la política de garantías, ¿qué debe hacer el agente?',
            options: [
                'A) Procesar el cambio inmediatamente bajo garantía',
                'B) Solicitar comprobante de compra y procesar el cambio',
                'C) Informar que la garantía no cubre fallas por uso',
                'D) Derivar al departamento técnico'
            ]
        },
        {
            text: 'Un cliente solicita cancelar su pedido 30 minutos después de haberlo realizado. El pedido aún no ha sido procesado. ¿Cuál es la acción correcta?',
            options: [
                'A) Informar que no se puede cancelar',
                'B) Cancelar el pedido y confirmar la cancelación',
                'C) Cobrar una penalidad por cancelación',
                'D) Transferir a un supervisor'
            ]
        },
        {
            text: 'Un cliente reclama que su producto llegó dañado. Según la política de devoluciones, ¿qué debe hacer el agente?',
            options: [
                'A) Procesar el cambio inmediatamente',
                'B) Solicitar fotos del daño y procesar el cambio',
                'C) Informar que debe contactar al transportista',
                'D) Ofrecer un descuento en lugar del cambio'
            ]
        },
        {
            text: 'Un cliente pregunta sobre el estado de su pedido realizado hace 5 días. El tiempo de entrega estimado es de 7 días. ¿Cuál es la respuesta correcta?',
            options: [
                'A) El pedido está retrasado, se procesará un reembolso',
                'B) El pedido está en tiempo, llegará en los próximos 2 días',
                'C) Debe esperar 10 días antes de reclamar',
                'D) El pedido se perdió, se enviará uno nuevo'
            ]
        },
        {
            text: 'Un cliente quiere cambiar la dirección de entrega de un pedido que ya fue enviado. ¿Qué debe hacer el agente?',
            options: [
                'A) Contactar inmediatamente a la empresa de envíos',
                'B) Informar que no es posible cambiar la dirección',
                'C) Cancelar el pedido y crear uno nuevo',
                'D) Cobrar una tarifa adicional por el cambio'
            ]
        },
        {
            text: 'Un cliente se queja de que el producto no cumple con sus expectativas pero funciona correctamente. ¿Cuál es la acción apropiada?',
            options: [
                'A) Ofrecer devolución según política de satisfacción',
                'B) Informar que no procede devolución si funciona',
                'C) Ofrecer descuento en próxima compra',
                'D) Transferir a departamento técnico'
            ]
        },
        {
            text: 'Un cliente solicita factura con datos fiscales diferentes después de realizar la compra. ¿Qué debe hacer el agente?',
            options: [
                'A) Generar nueva factura con los datos solicitados',
                'B) Informar que no se puede modificar la factura',
                'C) Solicitar documentos que respalden el cambio',
                'D) Cancelar la compra y generar una nueva'
            ]
        },
        {
            text: 'Un cliente reporta que no recibió el email de confirmación de su pedido. ¿Cuál es el procedimiento correcto?',
            options: [
                'A) Reenviar el email de confirmación',
                'B) Verificar la dirección de email y reenviar',
                'C) Informar que debe revisar spam',
                'D) Cancelar el pedido por falta de confirmación'
            ]
        },
        {
            text: 'Un cliente quiere aplicar un cupón de descuento después de haber realizado el pago. ¿Qué debe hacer el agente?',
            options: [
                'A) Aplicar el descuento y procesar reembolso parcial',
                'B) Informar que no se puede aplicar después del pago',
                'C) Ofrecer el descuento para la próxima compra',
                'D) Cancelar la compra y crear una nueva con descuento'
            ]
        },
        {
            text: 'Un cliente pregunta si puede recoger su pedido en tienda en lugar de esperar el envío. ¿Cuál es la respuesta correcta?',
            options: [
                'A) Sí, puede recogerlo cuando esté listo',
                'B) No, todos los pedidos se envían a domicilio',
                'C) Verificar disponibilidad en tienda y confirmar',
                'D) Cobrar tarifa adicional por el servicio'
            ]
        }
    ];
    
    const container = document.getElementById('readingQuestions');
    container.innerHTML = '';
    
    questions.forEach((question, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question';
        questionDiv.innerHTML = `
            <h3>Pregunta ${index + 1}</h3>
            <div class="question-text">${question.text}</div>
            <div class="options">
                ${question.options.map((option, optIndex) => `
                    <div class="option">
                        <input type="radio" id="q${index}_${optIndex}" name="question_${index}" value="${option.charAt(0)}">
                        <label for="q${index}_${optIndex}">${option}</label>
                    </div>
                `).join('')}
            </div>
        `;
        container.appendChild(questionDiv);
    });
}

async function finishTest4() {
    const answers = [];
    
    for (let i = 0; i < 10; i++) {
        const selected = document.querySelector(`input[name="question_${i}"]:checked`);
        answers.push(selected ? selected.value : null);
    }
    
    // Validar que todas las preguntas estén respondidas
    if (answers.some(a => !a)) {
        alert('Por favor responda todas las preguntas antes de continuar');
        return;
    }
    
    showLoading(true);
    
    try {
        const response = await fetch('/api/evaluate-reading', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sessionId: currentSession,
                answers
            })
        });
        
        const result = await response.json();
        testResults.test4 = result;
        
        showResults(result);
        
    } catch (error) {
        console.error('Error evaluating test 4:', error);
        alert('Error al evaluar la prueba de comprensión');
    } finally {
        showLoading(false);
    }
}

// Mostrar resultados
function showResults(finalResult) {
    showScreen('resultsScreen');
    updateProgress(100);
    
    // Actualizar puntuación final
    document.getElementById('finalScore').querySelector('.score-value').textContent = Math.round(finalResult.finalScore);
    
    // Actualizar clasificación
    const classification = document.getElementById('classification');
    classification.textContent = finalResult.classification;
    classification.className = `classification ${finalResult.classification.toLowerCase().replace(' ', '-')}`;
    
    // Actualizar icono
    const icon = document.getElementById('resultsIcon');
    if (finalResult.classification === 'APTO') {
        icon.innerHTML = '<i class="fas fa-trophy"></i>';
    } else {
        icon.innerHTML = '<i class="fas fa-times-circle"></i>';
        icon.classList.add('failed');
    }
    
    // Mostrar desglose de resultados
    loadResultsBreakdown();
}

async function loadResultsBreakdown() {
    try {
        const response = await fetch(`/api/report/${currentSession}`);
        const report = await response.json();
        
        const container = document.getElementById('resultsBreakdown');
        container.innerHTML = '';
        
        const tests = [
            { key: 'escritura', name: 'Escritura Rápida y Correcta', weight: '25%' },
            { key: 'multitarea', name: 'Multitarea', weight: '20%' },
            { key: 'resolucion', name: 'Resolución y Autonomía', weight: '35%' },
            { key: 'comprension', name: 'Comprensión Lectora', weight: '20%' }
        ];
        
        tests.forEach(test => {
            const result = report.resultados[test.key];
            const resultDiv = document.createElement('div');
            resultDiv.className = 'result-item';
            resultDiv.innerHTML = `
                <div class="result-info">
                    <h4>${test.name}</h4>
                    <p>Peso: ${test.weight}</p>
                </div>
                <div class="result-score">
                    <div class="score">${Math.round(result.puntuacion)}</div>
                    <div class="status ${result.aprobado ? 'passed' : 'failed'}">
                        ${result.aprobado ? 'APROBADO' : 'NO APROBADO'}
                    </div>
                </div>
            `;
            container.appendChild(resultDiv);
        });
        
    } catch (error) {
        console.error('Error loading results breakdown:', error);
    }
}

// Funciones auxiliares
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

function updateProgress(percentage) {
    document.getElementById('progressFill').style.width = `${percentage}%`;
    document.getElementById('progressText').textContent = `${percentage}% Completado`;
}

function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.add('active');
    } else {
        overlay.classList.remove('active');
    }
}

async function downloadReport() {
    try {
        const response = await fetch(`/api/report/${currentSession}`);
        const report = await response.json();
        
        // Crear y descargar PDF (implementación simplificada)
        const reportText = `
INFORME DE EVALUACIÓN - AGENTES WHATSAPP
iD Talento

Candidato: ${report.candidato.nombre}
Email: ${report.candidato.email}
Fecha: ${new Date(report.candidato.fechaEvaluacion).toLocaleDateString()}

RESULTADOS:
- Escritura: ${Math.round(report.resultados.escritura.puntuacion)} (${report.resultados.escritura.aprobado ? 'APROBADO' : 'NO APROBADO'})
- Multitarea: ${Math.round(report.resultados.multitarea.puntuacion)} (${report.resultados.multitarea.aprobado ? 'APROBADO' : 'NO APROBADO'})
- Resolución: ${Math.round(report.resultados.resolucion.puntuacion)} (${report.resultados.resolucion.aprobado ? 'APROBADO' : 'NO APROBADO'})
- Comprensión: ${Math.round(report.resultados.comprension.puntuacion)} (${report.resultados.comprension.aprobado ? 'APROBADO' : 'NO APROBADO'})

PUNTUACIÓN FINAL: ${Math.round(report.puntuacionFinal)}
CLASIFICACIÓN: ${report.clasificacion}

RECOMENDACIONES:
${report.recomendaciones.map(r => `- ${r}`).join('\n')}
        `;
        
        const blob = new Blob([reportText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Informe_${report.candidato.nombre.replace(/\s+/g, '_')}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        
    } catch (error) {
        console.error('Error downloading report:', error);
        alert('Error al descargar el informe');
    }
}

function showPasteWarning() {
    // Mostrar advertencia temporal
    const warning = document.createElement('div');
    warning.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--error);
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    warning.textContent = '⚠️ No se permite copiar y pegar en esta prueba';
    
    document.body.appendChild(warning);
    
    // Remover advertencia después de 2 segundos
    setTimeout(() => {
        if (warning.parentNode) {
            warning.parentNode.removeChild(warning);
        }
    }, 2000);
}

function newEvaluation() {
    location.reload();
}
