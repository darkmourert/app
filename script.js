// CONTROLADORES DE ESTADO GLOBAL
let pomodoroIntervalo;
let segundosPomodoro = 1500; // 25 Minutos padrão
let totalAgua = 0;
const metaAgua = 3000;

// ARRAYS PARA MINI-APP DE FLASHCARDS
let flashcardsArray = [];
let cardAtualIndex = 0;

// 1. GERENCIADOR DE AUTENTICAÇÃO
function validarSenha() {
    const senhaDigitada = document.getElementById("senhaAcesso").value;
    const erroDisplay = document.getElementById("erroSenha");
    
    if (senhaDigitada === "batata") {
        document.getElementById("telaLogin").classList.remove("ativa");
        document.getElementById("telaMetas").classList.add("ativa");
        
        document.getElementById("tituloHeader").style.display = "block";
        document.getElementById("statusBar").style.display = "flex";
        document.getElementById("barraNav").style.display = "flex";
    } else {
        erroDisplay.innerText = "Chave de perfil incorreta.";
        setTimeout(() => { erroDisplay.innerText = ""; }, 3000);
    }
}

// 2. ALTERNÂNCIA DA ARQUITETURA MULTI-TELA (6 ABAS)
function mudarTela(telaNome) {
    const telas = ['metas', 'estudos', 'cards', 'treino', 'metricas', 'config'];
    
    telas.forEach(t => {
        const elementoTela = document.getElementById(`tela${t.charAt(0).toUpperCase() + t.slice(1)}`);
        const elementoBtn = document.getElementById(`btnNav${t.charAt(0).toUpperCase() + t.slice(1)}`);
        
        if(elementoTela) elementoTela.classList.remove("ativa");
        if(elementoBtn) elementoBtn.classList.remove("ativo");
    });

    const telaAtiva = document.getElementById(`tela${telaNome.charAt(0).toUpperCase() + telaNome.slice(1)}`);
    const btnAtivo = document.getElementById(`btnNav${telaNome.charAt(0).toUpperCase() + telaNome.slice(1)}`);
    
    if(telaAtiva) telaAtiva.classList.add("ativa");
    if(btnAtivo) btnAtivo.classList.add("ativo");

    const titulos = {
        'metas': 'DASHBOARD // DIÁRIO DE METAS',
        'estudos': 'STUDY CORE // PRODUTIVIDADE',
        'cards': 'MEMORIZATION // FLASHCARDS',
        'treino': 'PHYSICAL // CORPO & SAÚDE',
        'metricas': 'ANALYTICS // BIOMETRIA',
        'config': 'SETTINGS // ROOT PROFILE'
    };
    document.getElementById("tituloHeader").innerText = titulos[telaNome] || "NEXUS_CORE";
}

// 3. ADICIONAR METAS
function adicionarMeta() {
    const textoMeta = document.getElementById("inputMeta").value;
    const categoria = document.getElementById("selectCategoria").value;
    if (textoMeta.trim() === "") return;

    const lista = document.getElementById("listaMetas");
    const novoItem = document.createElement("li");
    novoItem.setAttribute("data-cat", categoria);

    let labels = { 'Treino': '💪 Treino', 'Estudos': '📚 Estudos', 'Personalizado': '⚙️ Custom' };
    novoItem.innerHTML = `<span>${textoMeta}</span><span class="categoria">${labels[categoria]}</span>`;
    
    lista.appendChild(novoItem);
    document.getElementById("inputMeta").value = "";
    atualizarContadorMetas();
}

function concluirUltima() {
    const lista = document.getElementById("listaMetas");
    if (lista.children.length > 0) {
        lista.removeChild(lista.lastChild);
        atualizarContadorMetas();
    }
}

function marcarImportante() {
    const lista = document.getElementById("listaMetas");
    if (lista.children.length > 0) {
        lista.lastChild.classList.toggle("prioridade-maxima");
    }
}

function atualizarContadorMetas() {
    const total = document.getElementById("listaMetas").children.length;
    document.getElementById("contadorMetas").innerText = `Registros: ${total}`;
}

// 4. MINI-APP A: TEMPORIZADOR POMODORO (FOCUSED ESTUDOS)
function controlarPomodoro(acao) {
    if (acao === 'iniciar') {
        clearInterval(pomodoroIntervalo);
        pomodoroIntervalo = setInterval(() => {
            if (segundosPomodoro > 0) {
                segundosPomodoro--;
                const min = String(Math.floor(segundosPomodoro / 60)).padStart(2, '0');
                const seg = String(segundosPomodoro % 60).padStart(2, '0');
                document.getElementById("pomodoroExibicao").innerText = `${min}:${seg}`;
            } else {
                clearInterval(pomodoroIntervalo);
                alert("Ciclo de foco concluído! Faça uma pausa.");
                controlarPomodoro('resetar');
            }
        }, 1000);
    } else if (acao === 'pausar') {
        clearInterval(pomodoroIntervalo);
    } else if (acao === 'resetar') {
        clearInterval(pomodoroIntervalo);
        segundosPomodoro = 1500;
        document.getElementById("pomodoroExibicao").innerText = "25:00";
    }
}

// 5. MINI-APP B: DISTRIBUIDOR DE HORAS DE ESTUDO
function calcularGradeEstudos() {
    const horas = parseFloat(document.getElementById("totalHorasEstudo").value);
    const display = document.getElementById("resultadoGradeEstudos");

    if (isNaN(horas) || horas <= 0) {
        display.innerText = "Insira um tempo válido.";
        return;
    }

    // Regra pedagógica ativa (50% Prática, 30% Teoria, 20% Revisão)
    const pratica = (horas * 0.5).toFixed(1);
    const teoria = (horas * 0.3).toFixed(1);
    const revisao = (horas * 0.2).toFixed(1);

    display.innerHTML = `
        <strong>💻 Prática (Exercícios):</strong> ${pratica}h<br>
        <strong>📖 Teoria (Leitura/Vídeo):</strong> ${teoria}h<br>
        <strong>🔄 Revisão Ativa:</strong> ${revisao}h
    `;
}

// 6. MINI-APP C: MOTOR DE FLASHCARDS DE MEMORIZAÇÃO
function criarFlashcard() {
    const pergunta = document.getElementById("cardPergunta").value;
    const resposta = document.getElementById("cardResposta").value;

    if (pergunta.trim() === "" || resposta.trim() === "") return;

    flashcardsArray.push({ p: pergunta, r: resposta });
    
    document.getElementById("cardPergunta").value = "";
    document.getElementById("cardResposta").value = "";
    
    cardAtualIndex = flashcardsArray.length - 1;
    exibirCardAtual();
}

function exibirCardAtual() {
    if (flashcardsArray.length === 0) return;
    
    document.getElementById("containerFlashcardVisivel").style.display = "block";
    document.getElementById("exibicaoFrenteCard").innerText = `FRENTE: ${flashcardsArray[cardAtualIndex].p}`;
    document.getElementById("exibicaoVersoCard").innerText = `VERSO: ${flashcardsArray[cardAtualIndex].r}`;
    document.getElementById("exibicaoVersoCard").style.display = "none";
}

function revelarRespostaCard() {
    if (flashcardsArray.length === 0) return;
    document.getElementById("exibicaoVersoCard").style.display = "block";
}

function proximoFlashcard() {
    if (flashcardsArray.length <= 1) return;
    cardAtualIndex = (cardAtualIndex + 1) % flashcardsArray.length;
    exibirCardAtual();
}

// 7. MINI-APP D: GERADOR DE TREINOS ALEATÓRIOS
function gerarTreinoWOD() {
    const exercicios = [
        "5 Séries: 10 Flexões + 15 Agachamentos + 30s Prancha",
        "AMRAP 12 min: 10 Burpees + 20 Abdominais + 15 Avanços",
        "4 Séries: 12 Tríceps Banco + 15 Flexões Diamante"
    ];
    const sorteado = exercicios[Math.floor(Math.random() * exercicios.length)];
    document.getElementById("treinoGeradoBox").innerText = sorteado;
}

// 8. MINI-APP E: MONITOR DE HIDRATAÇÃO
function adicionarAgua(quantidade) {
    totalAgua += quantidade;
    if (totalAgua > metaAgua) totalAgua = metaAgua;
    
    document.getElementById("statusAgua").innerText = `Meta: ${totalAgua} / ${metaAgua} ml`;
    const percentual = (totalAgua / metaAgua) * 100;
    document.getElementById("barraProgressoAgua").style.width = `${percentual}%`;
}

function resetarAgua() {
    totalAgua = 0;
    document.getElementById("statusAgua").innerText = `Meta: 0 / ${metaAgua} ml`;
    document.getElementById("barraProgressoAgua").style.width = `0%`;
}

// 9. MINI-APP F: CÁLCULO DE IMC
function calcularIMC() {
    const peso = parseFloat(document.getElementById("imcPeso").value);
    const altura = parseFloat(document.getElementById("imcAltura").value);
    const display = document.getElementById("resultadoIMC");

    if (isNaN(peso) || isNaN(altura) || altura <= 0) {
        display.innerText = "Valores inválidos.";
        return;
    }

    const imc = (peso / (altura * altura)).toFixed(1);
    let classif = (imc < 18.5) ? "Abaixo do Peso" : (imc < 25) ? "Peso Saudável" : "Sobrepeso/Obesidade";
    display.innerText = `Resultado: ${imc} (${classif})`;
}

// 10. CONTROLES DE SISTEMA
function fazerLogout() {
    document.getElementById("senhaAcesso").value = "";
    document.getElementById("telaConfig").classList.remove("ativa");
    document.getElementById("telaLogin").classList.add("ativa");
    
    document.getElementById("tituloHeader").style.display = "none";
    document.getElementById("statusBar").style.display = "none";
    document.getElementById("barraNav").style.display = "none";
}

function limparTodasMetas() {
    if (confirm("Confirma o apagamento estrutural de todos os dados do ecossistema?")) {
        document.getElementById("listaMetas").innerHTML = "";
        flashcardsArray = [];
        document.getElementById("containerFlashcardVisivel").style.display = "none";
        resetarAgua();
        atualizarContadorMetas();
        mudarTela('metas');
    }
}