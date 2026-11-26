"use strict";

function ler(chave) {
    try {
        const dados = JSON.parse(localStorage.getItem(chave) || "[]");
        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

let usuarios = ler("ceemti_usuarios");
let mural = ler("ceemti_mural");
let problemas = ler("ceemti_problemas");
let denuncias = ler("ceemti_denuncias");

let usuarioAtual = null;
let filtroMuralAtual = "";

try {
    usuarioAtual = JSON.parse(localStorage.getItem("ceemti_logado") || "null");
} catch {
    usuarioAtual = null;
}

const diretor = {
    tipo: "diretor",
    nome: "Direção CEEMTI",
    usuario: "diretor@ceemti.com",
    senha: "CEEMTI2026!",
    turma: ""
};

if (!usuarios.some(u => u.usuario === diretor.usuario)) {
    usuarios.push(diretor);
}

function salvar() {
    try {
        localStorage.setItem("ceemti_usuarios", JSON.stringify(usuarios));
        localStorage.setItem("ceemti_mural", JSON.stringify(mural));
        localStorage.setItem("ceemti_problemas", JSON.stringify(problemas));
        localStorage.setItem("ceemti_denuncias", JSON.stringify(denuncias));
        localStorage.setItem("ceemti_logado", JSON.stringify(usuarioAtual));
        return true;
    } catch (erro) {
        console.error(erro);
        alert("Erro ao salvar os dados.");
        return false;
    }
}

function escapar(valor) {
    const mapa = {
        "&": "&",
        "<": "<",
        ">": ">",
        '"': """,
        "'": "'"
    };
    return String(valor ?? "").replace(/[&<>"']/g, c => mapa[c]);
}

function formatarData(dataIso) {
    if (!dataIso) return "";
    const partes = dataIso.split("-");
    if (partes.length !== 3) return dataIso;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

function permitido(...tipos) {
    return Boolean(usuarioAtual && tipos.includes(usuarioAtual.tipo));
}

function abrirAba(id, manterFiltro = false) {
    if (id === "mural" && !manterFiltro) {
        filtroMuralAtual = "";
    }

    document.querySelectorAll(".aba").forEach(aba => {
        aba.hidden = true;
    });

    const aba = document.getElementById(id);

    if (!aba) {
        console.error("Aba não encontrada:", id);
        return;
    }

    aba.hidden = false;

    document.querySelectorAll(".nav-link").forEach(botao => {
        botao.classList.toggle("ativo", botao.dataset.aba === id);
    });

    atualizarTela();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function criarConta(evento) {
    evento.preventDefault();

    const nome = document.getElementById("cadNome").value.trim();
    const email = document.getElementById("cadUsuario").value.trim().toLowerCase();
    const turma = document.getElementById("cadTurma").value;
    const senha = document.getElementById("cadSenha").value;

    if (!nome || !email || !turma || !senha) {
        alert("Preencha todos os campos.");
        return;
    }

    if (usuarios.some(u => u.usuario.toLowerCase() === email)) {
        alert("Este e-mail já está cadastrado.");
        return;
    }

    if (senha.length < 6) {
        alert("A senha precisa ter pelo menos 6 caracteres.");
        return;
    }

    const novoUsuario = {
        tipo: "aluno",
        nome,
        usuario: email,
        turma,
        senha
    };

    usuarios.push(novoUsuario);
    usuarioAtual = novoUsuario;

    if (!salvar()) return;

    evento.target.reset();
    alert("Conta criada com sucesso!");
    abrirAba("painel");
}

function fazerLogin(evento) {
    evento.preventDefault();

    const email = document.getElementById("loginUsuario").value.trim().toLowerCase();
    const senha = document.getElementById("loginSenha").value;

    const conta = usuarios.find(u =>
        u.usuario.toLowerCase() === email && u.senha === senha
    );

    if (!conta) {
        alert("E-mail ou senha incorretos.");
        return;
    }

    usuarioAtual = conta;

    if (!salvar()) return;

    evento.target.reset();
    abrirAba("painel");
}

function sair() {
    usuarioAtual = null;
    salvar();
    abrirAba("inicio");
}

function criarProfessor(evento) {
    evento.preventDefault();

    if (!permitido("diretor")) {
        alert("Acesso não autorizado.");
        return;
    }

    const nome = document.getElementById("profNome").value.trim();
    const email = document.getElementById("profEmail").value.trim().toLowerCase();
    const senha = document.getElementById("profSenha").value;

    if (!nome || !email || !senha) {
        alert("Preencha todos os campos.");
        return;
    }

    if (usuarios.some(u => u.usuario.toLowerCase() === email)) {
        alert("Este e-mail já está cadastrado.");
        return;
    }

    if (senha.length < 6) {
        alert("Senha muito curta.");
        return;
    }

    usuarios.push({
        tipo: "professor",
        nome,
        usuario: email,
        senha,
        turma: ""
    });

    if (!salvar()) return;

    evento.target.reset();
    atualizarTela();
    alert("Professor cadastrado com sucesso!");
}

function excluirUsuario(email) {
    if (!permitido("diretor")) {
        alert("Acesso não autorizado.");
        return;
    }

    if (email === diretor.usuario) {
        alert("A conta principal da direção não pode ser removida.");
        return;
    }

    usuarios = usuarios.filter(u => u.usuario !== email);
    salvar();
    atualizarTela();
}

function publicarMural(evento) {
    evento.preventDefault();

    if (!permitido("professor", "diretor")) {
        alert("Você não tem permissão para publicar.");
        return;
    }

    const categoria = document.getElementById("muralCategoria").value;
    const turma = document.getElementById("muralTurma").value;
    const titulo = document.getElementById("muralTitulo").value.trim();
    const texto = document.getElementById("muralTexto").value.trim();
    const dataEntrega = document.getElementById("muralData").value;

    if (!categoria || !turma || !titulo || !texto) {
        alert("Preencha os campos obrigatórios.");
        return;
    }

    mural.unshift({
        id: Date.now(),
        categoria,
        turma,
        titulo,
        texto,
        dataEntrega,
        autor: usuarioAtual.nome,
        emailAutor: usuarioAtual.usuario,
        data: new Date().toLocaleDateString("pt-BR")
    });

    if (!salvar()) return;

    evento.target.reset();
    atualizarTela();
    alert("Publicação realizada com sucesso!");
}

function excluirPublicacao(id) {
    const item = mural.find(m => m.id === id);
    if (!item || !usuarioAtual) return;

    const podeExcluir =
        usuarioAtual.tipo === "diretor" ||
        item.emailAutor === usuarioAtual.usuario ||
        item.autor === usuarioAtual.nome;

    if (!podeExcluir) {
        alert("Você não tem permissão para excluir esta publicação.");
        return;
    }

    mural = mural.filter(m => m.id !== id);
    salvar();
    atualizarTela();
}

function filtrarMural(categoria) {
    filtroMuralAtual = categoria;
    abrirAba("mural", true);
}

function registrarProblema(evento) {
    evento.preventDefault();

    if (!usuarioAtual) {
        alert("Faça login para continuar.");
        return;
    }

    const categoria = document.getElementById("probCategoria").value;
    const local = document.getElementById("probLocal").value.trim();
    const descricao = document.getElementById("probDescricao").value.trim();

    if (!categoria || !local || !descricao) {
        alert("Preencha todos os campos.");
        return;
    }

    problemas.unshift({
        id: Date.now(),
        categoria,
        local,
        descricao,
        autor: usuarioAtual.nome,
        emailAutor: usuarioAtual.usuario,
        status: "Registrado"
    });

    if (!salvar()) return;

    evento.target.reset();
    atualizarTela();
    alert("Solicitação enviada com sucesso!");
}

function mudarStatus(id, status) {
    if (!permitido("diretor")) {
        alert("Acesso não autorizado.");
        return;
    }

    const statusPermitidos = ["Registrado", "Em andamento", "Resolvido"];
    if (!statusPermitidos.includes(status)) return;

    const item = problemas.find(p => p.id === id);
    if (!item) return;

    item.status = status;
    salvar();
    atualizarTela();
}

function enviarDenuncia(evento) {
    evento.preventDefault();

    if (!usuarioAtual) {
        alert("Faça login para continuar.");
        return;
    }

    const tipo = document.getElementById("denTipo").value;
    const local = document.getElementById("denLocal").value.trim() || "Não informado";
    const descricao = document.getElementById("denDescricao").value.trim();
    const anonima = document.getElementById("denAnonima").value === "sim";

    if (!tipo || !descricao) {
        alert("Preencha os campos obrigatórios.");
        return;
    }

    denuncias.unshift({
        id: Date.now(),
        tipo,
        local,
        descricao,
        autor: anonima ? "Anônimo" : usuarioAtual.nome
    });

    if (!salvar()) return;

    evento.target.reset();
    atualizarTela();
    alert("Denúncia registrada com sucesso!");
}

function excluirDenuncia(id) {
    if (!permitido("diretor")) {
        alert("Acesso não autorizado.");
        return;
    }

    denuncias = denuncias.filter(d => d.id !== id);
    salvar();
    atualizarTela();
}

function enviarPergunta(evento) {
    evento.preventDefault();

    const pergunta = document.getElementById("campoPergunta").value.trim();
    if (!pergunta) return;

    buscarResposta(pergunta);
}

function buscarResposta(pergunta) {
    const palavras = pergunta.toLowerCase()
        .split(/\s+/)
        .filter(p => p.length > 2);

    const resultados = mural.filter(item => {
        const turmaValida =
            !usuarioAtual ||
            usuarioAtual.tipo !== "aluno" ||
            item.turma === "Todas" ||
            item.turma === usuarioAtual.turma;

        const texto = `${item.categoria} ${item.titulo} ${item.texto}`.toLowerCase();

        return turmaValida && palavras.some(p => texto.includes(p));
    });

    const caixa = document.getElementById("respostaChat");
    if (!caixa) return;

    if (!resultados.length) {
        caixa.innerHTML = `
            <p>
                <b>Assistente:</b>
                Não encontrei uma publicação correspondente.
                Consulte o Mural ou pergunte à equipe escolar.
            </p>
        `;
    } else {
        caixa.innerHTML =
            "<p><b>Assistente:</b> Encontrei estas informações:</p>" +
            resultados.slice(0, 5).map(item => `
                <div class="card">
                    <b>${escapar(item.categoria)} - ${escapar(item.titulo)}</b>
                    <p>${escapar(item.texto)}</p>
                    <small>Turma: ${escapar(item.turma)}</small>
                </div>
            `).join("");
    }

    document.getElementById("campoPergunta").value = "";
}

function atualizarTela() {
    const logado = Boolean(usuarioAtual);
    const tipo = logado ? usuarioAtual.tipo : "";

    function obter(id) {
        return document.getElementById(id);
    }

    function ocultar(id, valor) {
        const el = obter(id);
        if (el) el.hidden = valor;
    }

    function texto(id, valor) {
        const el = obter(id);
        if (el) el.textContent = valor;
    }

    function html(id, valor) {
        const el = obter(id);
        if (el) el.innerHTML = valor;
    }

    ocultar("barraUsuario", !logado);
    ocultar("linkAcesso", logado);
    ocultar("linkPainel", !logado);

    const btnBanner = obter("btnBanner");
    if (btnBanner) {
        btnBanner.textContent = logado ? "Ir para meu painel" : "Acessar minha conta";
        btnBanner.onclick = () => abrirAba(logado ? "painel" : "acesso");
    }

    const btnVidaEscolar = obter("btnVidaEscolar");
    if (btnVidaEscolar) {
        btnVidaEscolar.onclick = () => abrirAba(logado ? "painel" : "acesso");
    }

    if (logado) {
        const nomes = {
            aluno: "Aluno",
            professor: "Professor",
            diretor: "Direção"
        };

        const detalheTurma = tipo === "aluno" && usuarioAtual.turma
            ? ` (${usuarioAtual.turma})`
            : "";

        texto("textoUsuario", `${usuarioAtual.nome} | ${nomes[tipo] || tipo}${detalheTurma}`);
    }

    ocultar("painelAluno", tipo !== "aluno");
    ocultar("painelProfessor", tipo !== "professor" && tipo !== "diretor");
    ocultar("painelDiretor", tipo !== "diretor");

    texto(
        "tituloPainel",
        tipo === "diretor"
            ? "Painel da direção"
            : tipo === "professor"
                ? "Painel do professor"
                : "Painel do aluno"
    );

    texto(
        "boasVindas",
        logado ? `Olá, ${usuarioAtual.nome}! Bem-vindo ao seu espaço escolar.` : ""
    );

    ocultar("formProblema", !logado);
    ocultar("avisoProblema", logado);

    ocultar("formDenuncia", !logado);
    ocultar("avisoDenuncia", logado);

    document.querySelectorAll("#filtrosMural .tag").forEach(tag => {
        tag.classList.toggle("ativa", tag.dataset.categoria === filtroMuralAtual);
    });

    const publicacoesVisiveis = mural.filter(item =>
        !usuarioAtual ||
        usuarioAtual.tipo !== "aluno" ||
        item.turma === "Todas" ||
        item.turma === usuarioAtual.turma
    );

    const publicacoesFiltradas = publicacoesVisiveis.filter(item =>
        !filtroMuralAtual || item.categoria === filtroMuralAtual
    );

    html(
        "listaMural",
        publicacoesFiltradas.length
            ? publicacoesFiltradas.map(item => {
                const podeExcluir = logado && (
                    tipo === "diretor" ||
                    item.emailAutor === usuarioAtual.usuario ||
                    item.autor === usuarioAtual.nome
                );

                return `
                    <div class="card card-flex">
                        <div>
                            <span class="selo">${escapar(item.categoria)}</span>
                            <h3>${escapar(item.titulo)}</h3>
                            <p>${escapar(item.texto)}</p>
                            <p><small>Turma: ${escapar(item.turma || "Todas")}</small></p>
                            ${item.dataEntrega ? `<p><b>Entrega:</b> ${escapar(formatarData(item.dataEntrega))}</p>` : ""}
                        </div>
                        <div>
                            <small>Publicado por ${escapar(item.autor)} • ${escapar(item.data)}</small>
                            ${podeExcluir ? `<br><button type="button" class="btn btn-pequeno btn-perigo" onclick="excluirPublicacao(${Number(item.id)})">Excluir</button>` : ""}
                        </div>
                    </div>
                `;
            }).join("")
            : "<div class='card'>Nenhuma publicação encontrada.</div>"
    );

    html(
        "ultimasPublicacoes",
        publicacoesVisiveis.slice(0, 3).map(item => `
            <div class="card">
                <span class="selo">${escapar(item.categoria)}</span>
                <h3>${escapar(item.titulo)}</h3>
                <p>${escapar(item.texto)}</p>
            </div>
        `).join("") || "<div class='card'>Ainda não há publicações.</div>"
    );

    if (tipo === "aluno") {
        html(
            "resumoAluno",
            publicacoesVisiveis.slice(0, 6).map(item => `
                <div class="card">
                    <b>${escapar(item.categoria)}: ${escapar(item.titulo)}</b>
                    <p>${escapar(item.texto)}</p>
                </div>
            `).join("") || "<div class='card'>Nenhuma novidade para sua turma.</div>"
        );
    }

    const meusProblemas = tipo === "diretor"
        ? problemas
        : problemas.filter(p => logado && p.emailAutor === usuarioAtual.usuario);

    html(
        "listaProblemas",
        meusProblemas.map(item => `
            <div class="card card-flex">
                <div>
                    <h3>${escapar(item.categoria)} - ${escapar(item.local)}</h3>
                    <p>${escapar(item.descricao)}</p>
                    <p><b>Situação:</b> ${escapar(item.status)}</p>
                </div>
                ${tipo === "diretor" ? `
                    <div>
                        <button type="button" class="btn btn-pequeno" onclick="mudarStatus(${Number(item.id)}, 'Em andamento')">Em andamento</button>
                        <button type="button" class="btn btn-pequeno" onclick="mudarStatus(${Number(item.id)}, 'Resolvido')">Resolvido</button>
                    </div>
                ` : ""}
            </div>
        `).join("") || "<div class='card'>Nenhuma solicitação disponível.</div>"
    );

    if (tipo === "diretor") {
        texto("totalUsuarios", usuarios.length);
        texto("totalProblemas", problemas.length);
        texto("totalDenuncias", denuncias.length);

        html(
            "listaUsuarios",
            usuarios.map(u => `
                <div class="linha-item">
                    <span>
                        <b>${escapar(u.nome)}</b> — ${escapar(u.tipo)}${u.turma ? ` (${escapar(u.turma)})` : ""} — ${escapar(u.usuario)}
                    </span>
                    ${u.usuario !== diretor.usuario ? `
                        <button type="button" class="btn btn-pequeno btn-perigo" onclick="excluirUsuario('${escapar(u.usuario)}')">Remover</button>
                    ` : ""}
                </div>
            `).join("")
        );

        html(
            "listaDenuncias",
            denuncias.map(d => `
                <div class="card">
                    <h3>${escapar(d.tipo)}</h3>
                    <p><b>Local:</b> ${escapar(d.local)}</p>
                    <p>${escapar(d.descricao)}</p>
                    <p><b>Identificação:</b> ${escapar(d.autor)}</p>
                    <button type="button" class="btn btn-pequeno btn-perigo" onclick="excluirDenuncia(${Number(d.id)})">Excluir registro</button>
                </div>
            `).join("") || "<p>Nenhuma denúncia registrada.</p>"
        );
    }
}

function iniciarSistema() {
    salvar();
    abrirAba("inicio");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarSistema);
} else {
    iniciarSistema();
}
