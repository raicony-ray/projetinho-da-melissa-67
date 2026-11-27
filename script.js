function carregarLista(chave) {
    try {
        const valor = JSON.parse(localStorage.getItem(chave) || "[]");
        return Array.isArray(valor) ? valor : [];
    } catch {
        return [];
    }
}

let usuarios = carregarLista("ceemti_usuarios");
let mural = carregarLista("ceemti_mural");
let problemas = carregarLista("ceemti_problemas");
let denuncias = carregarLista("ceemti_denuncias");
let usuarioLogado = null;
let categoriaSelecionada = "";
let diaSelecionado = "segunda";
let tipoAcessoSelecionado = "";

const TEMPOS_AULA = [
    { numero: "1º", hora: "07h30 - 08h20" },
    { numero: "2º", hora: "08h20 - 09h10" },
    { numero: "3º", hora: "09h30 - 10h20" },
    { numero: "4º", hora: "10h20 - 11h10" },
    { numero: "5º", hora: "11h10 - 12h00" },
    { numero: "6º", hora: "13h20 - 14h10" },
    { numero: "7º", hora: "14h10 - 15h00" },
    { numero: "8º", hora: "15h20 - 16h10" },
    { numero: "9º", hora: "16h10 - 17h00" }
];

// Estrutura base: [Disciplina, Professor(a), Sala]
// Substitua pelos horários oficiais de cada turma quando quiser
const GRADE_PADRAO = {
    segunda: [
        ["Matemática", "A definir", "Sala 01"],
        ["Matemática", "A definir", "Sala 01"],
        ["Língua Portuguesa", "A definir", "Sala 01"],
        ["Língua Portuguesa", "A definir", "Sala 01"],
        ["História", "A definir", "Sala 01"],
        ["Geografia", "A definir", "Sala 01"],
        ["Biologia", "A definir", "Lab. Ciências"],
        ["Inglês", "A definir", "Sala 01"],
        ["Projeto de Vida", "A definir", "Sala 01"]
    ],
    terca: [
        ["Física", "A definir", "Lab. Ciências"],
        ["Física", "A definir", "Lab. Ciências"],
        ["Química", "A definir", "Lab. Ciências"],
        ["Química", "A definir", "Lab. Ciências"],
        ["Língua Portuguesa", "A definir", "Sala 01"],
        ["Matemática", "A definir", "Sala 01"],
        ["Sociologia", "A definir", "Sala 01"],
        ["Educação Física", "A definir", "Quadra"],
        ["Eletiva", "A definir", "Sala 01"]
    ],
    quarta: [
        ["Língua Portuguesa", "A definir", "Sala 01"],
        ["Arte", "A definir", "Sala 01"],
        ["Matemática", "A definir", "Sala 01"],
        ["Matemática", "A definir", "Sala 01"],
        ["Filosofia", "A definir", "Sala 01"],
        ["História", "A definir", "Sala 01"],
        ["Geografia", "A definir", "Sala 01"],
        ["Itinerário Técnico", "A definir", "Lab. Info"],
        ["Itinerário Técnico", "A definir", "Lab. Info"]
    ],
    quinta: [
        ["Biologia", "A definir", "Lab. Ciências"],
        ["Química", "A definir", "Lab. Ciências"],
        ["Física", "A definir", "Lab. Ciências"],
        ["Língua Portuguesa", "A definir", "Sala 01"],
        ["Língua Portuguesa", "A definir", "Sala 01"],
        ["Matemática", "A definir", "Sala 01"],
        ["Inglês", "A definir", "Sala 01"],
        ["Estudo Orientado", "A definir", "Sala 01"],
        ["Eletiva", "A definir", "Sala 01"]
    ],
    sexta: [
        ["Itinerário Técnico", "A definir", "Lab. Info"],
        ["Itinerário Técnico", "A definir", "Lab. Info"],
        ["Matemática", "A definir", "Sala 01"],
        ["Língua Portuguesa", "A definir", "Sala 01"],
        ["História", "A definir", "Sala 01"],
        ["Geografia", "A definir", "Sala 01"],
        ["Educação Física", "A definir", "Quadra"],
        ["Projeto de Vida", "A definir", "Sala 01"],
        ["Estudo Orientado", "A definir", "Sala 01"]
    ]
};

const TURMAS_LISTA = [
    "1º ANC 01", "1º ANC 02", "1º IPI 01", "1º IPI 02", "1º RDC",
    "2º MCN", "2º ANC 01", "2º ANC 02", "2º IPI 01", "2º IPI 02", "2º MSI",
    "3º ESP", "3º ANC 01", "3º IPI 01", "3º IPI 02", "3º MSI"
];

const HORARIOS_TURMAS = Object.fromEntries(
    TURMAS_LISTA.map(turma => [
        turma,
        {
            segunda: GRADE_PADRAO.segunda.map(a => [...a, turma]),
            terca: GRADE_PADRAO.terca.map(a => [...a, turma]),
            quarta: GRADE_PADRAO.quarta.map(a => [...a, turma]),
            quinta: GRADE_PADRAO.quinta.map(a => [...a, turma]),
            sexta: GRADE_PADRAO.sexta.map(a => [...a, turma])
        }
    ])
);

try {
    usuarioLogado = JSON.parse(localStorage.getItem("ceemti_sessao") || "null");
} catch {
    usuarioLogado = null;
}

const contaDiretor = {
    tipo: "diretor",
    nome: "Direção CEEMTI",
    email: "diretor@ceemti.com",
    senha: "CEEMTI2026!",
    turma: ""
};

if (!usuarios.some(u => u.email === contaDiretor.email)) {
    usuarios.push(contaDiretor);
}

if (
    usuarioLogado &&
    !usuarios.some(u => u.email === usuarioLogado.email && u.tipo === usuarioLogado.tipo)
) {
    usuarioLogado = null;
}

if (mural.length === 0) {
    mural = [
        {
            id: 1,
            categoria: "Cardápio",
            turma: "Todas",
            titulo: "Cardápio em atualização",
            texto: "O cardápio da semana ainda está sendo atualizado pela equipe escolar. Em breve estará disponível aqui!",
            dataEntrega: "",
            autor: "Direção CEEMTI",
            emailAutor: "diretor@ceemti.com",
            data: "Em breve"
        },
        {
            id: 2,
            categoria: "Avisos",
            turma: "Todas",
            titulo: "Sem avisos",
            texto: "Não há avisos publicados no momento.",
            dataEntrega: "",
            autor: "Direção CEEMTI",
            emailAutor: "diretor@ceemti.com",
            data: "Hoje"
        },
        {
            id: 3,
            categoria: "Horário",
            turma: "Todas",
            titulo: "Horário Integral Regular",
            texto: "Entrada às 07h30 e saída às 17h00. Clique na aba Horários para ver a grade da sua turma.",
            dataEntrega: "",
            autor: "Direção CEEMTI",
            emailAutor: "diretor@ceemti.com",
            data: "Hoje"
        }
    ];
}

function salvarTudo() {
    localStorage.setItem("ceemti_usuarios", JSON.stringify(usuarios));
    localStorage.setItem("ceemti_mural", JSON.stringify(mural));
    localStorage.setItem("ceemti_problemas", JSON.stringify(problemas));
    localStorage.setItem("ceemti_denuncias", JSON.stringify(denuncias));
    localStorage.setItem("ceemti_sessao", JSON.stringify(usuarioLogado));
}

function escaparTexto(texto) {
    const div = document.createElement("div");
    div.textContent = String(texto ?? "");
    return div.innerHTML;
}

function formatarData(dataIso) {
    if (!dataIso) return "";
    const p = dataIso.split("-");
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : dataIso;
}

function mostrarTela(nomeTela, manterFiltro = false) {
    const telasRestritas = [
        "mural",
        "horarios",
        "problemas",
        "denuncias",
        "painel"
    ];

    if (telasRestritas.includes(nomeTela) && !usuarioLogado) {
        alert("Entre na sua conta para acessar essa área.");
        nomeTela = "entrar";
    }

    if (nomeTela === "mural" && !manterFiltro) {
        categoriaSelecionada = "";
    }

    if (
        nomeTela === "horarios" &&
        usuarioLogado &&
        usuarioLogado.tipo === "aluno" &&
        usuarioLogado.turma
    ) {
        const seletor = document.getElementById("selectTurmaHorario");

        if (seletor && HORARIOS_TURMAS[usuarioLogado.turma]) {
            seletor.value = usuarioLogado.turma;
        }
    }

    document.querySelectorAll(".tela").forEach(secao => {
        secao.hidden = true;
    });

    const alvo = document.getElementById(`tela-${nomeTela}`);

    if (alvo) {
        alvo.hidden = false;
    }

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.toggle("ativo", btn.dataset.tela === nomeTela);
    });

    renderizarInterface();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function abrirMuralFiltrado(categoria) {
    if (!usuarioLogado) {
        mostrarTela("entrar");
        return;
    }

    categoriaSelecionada = categoria;
    mostrarTela("mural", true);
}

function renderizarHorarios() {
    const seletor = document.getElementById("selectTurmaHorario");
    const container = document.getElementById("gradeHorarioTurma");
    if (!seletor || !container) return;

    const turma = seletor.value;
    const dadosTurma = HORARIOS_TURMAS[turma];

    document.querySelectorAll("#filtrosDia .chip").forEach(chip => {
        chip.classList.toggle("ativo", chip.dataset.dia === diaSelecionado);
    });

    if (!dadosTurma || !dadosTurma[diaSelecionado]) {
        container.innerHTML = "<div class='card'><p>Horário não encontrado para esta turma.</p></div>";
        return;
    }

    const aulasDoDia = dadosTurma[diaSelecionado];
    let linhas = "";

    aulasDoDia.forEach((aula, index) => {
        if (index === 2) {
            linhas += `<tr class="intervalo"><td colspan="4">LANCHE — 09h10 às 09h30</td></tr>`;
        }

        if (index === 5) {
            linhas += `<tr class="intervalo"><td colspan="4">ALMOÇO — 12h00 às 13h20</td></tr>`;
        }

        if (index === 7) {
            linhas += `<tr class="intervalo"><td colspan="4">LANCHE — 15h00 às 15h20</td></tr>`;
        }

        const tempo = TEMPOS_AULA[index] || { numero: `${index + 1}º`, hora: "" };
        const salaExibida = aula[2] && aula[2].startsWith("Lab.") ? aula[2] : (aula[3] || aula[2] || turma);

        linhas += `
            <tr>
                <td><b>${escaparTexto(tempo.numero)}</b> (${escaparTexto(tempo.hora)})</td>
                <td><b>${escaparTexto(aula[0])}</b></td>
                <td>${escaparTexto(aula[1])}</td>
                <td><span class="badge-sala">${escaparTexto(salaExibida)}</span></td>
            </tr>
        `;
    });

    container.innerHTML = `
        <table class="tabela-horario">
            <thead>
                <tr>
                    <th>Horário</th>
                    <th>Disciplina / Atividade</th>
                    <th>Professor(a)</th>
                    <th>Sala / Turma</th>
                </tr>
            </thead>
            <tbody>
                ${linhas}
            </tbody>
        </table>
    `;
}

function renderizarInterface() {
    const logado = Boolean(usuarioLogado);
    const tipo = logado ? usuarioLogado.tipo : "";

    document.getElementById("faixaLogado").hidden = !logado;
    document.getElementById("btnMenuEntrar").hidden = logado;
    document.getElementById("btnMenuPainel").hidden = !logado;

    document.querySelectorAll("[data-area-restrita]").forEach(botao => {
        botao.hidden = !logado;
    });

    document.getElementById("avisoInicioVisitante").hidden = logado;
    document.getElementById("conteudoInicioLogado").hidden = !logado;

    const btnBanner = document.getElementById("btnBannerAcao");
    btnBanner.textContent = logado ? "Ir para meu painel" : "Acessar minha conta";

    if (logado) {
        const papeis = {
            aluno: "Aluno",
            professor: "Professor",
            diretor: "Direção"
        };

        const turmaInfo =
            tipo === "aluno" && usuarioLogado.turma
                ? ` (${usuarioLogado.turma})`
                : "";

        document.getElementById("infoUsuarioLogado").textContent =
            `${usuarioLogado.nome} • ${papeis[tipo] || tipo}${turmaInfo}`;
    }

    document.getElementById("areaAluno").hidden = tipo !== "aluno";
    document.getElementById("areaProfessor").hidden =
        tipo !== "professor" && tipo !== "diretor";
    document.getElementById("areaDiretor").hidden = tipo !== "diretor";

    document.getElementById("tituloPainel").textContent =
        tipo === "diretor"
            ? "Painel da direção"
            : tipo === "professor"
                ? "Painel do professor"
                : "Painel do aluno";

    document.getElementById("msgBoasVindas").textContent =
        logado
            ? `Olá, ${usuarioLogado.nome}! Bem-vindo ao seu espaço escolar.`
            : "";

    document.getElementById("blocoAvisoProblema").hidden = logado;
    document.getElementById("blocoFormProblema").hidden = !logado;

    document.getElementById("blocoAvisoDenuncia").hidden = logado;
    document.getElementById("blocoFormDenuncia").hidden = !logado;

    document.querySelectorAll("#barraFiltros .chip").forEach(chip => {
        chip.classList.toggle("ativo", chip.dataset.cat === categoriaSelecionada);
    });

    const itensVisiveis = mural.filter(item =>
        tipo !== "aluno" ||
        item.turma === "Todas" ||
        item.turma === usuarioLogado.turma
    );

    const itensFiltrados = itensVisiveis.filter(item =>
        !categoriaSelecionada || item.categoria === categoriaSelecionada
    );

    document.getElementById("gridUltimas").innerHTML = itensVisiveis
        .slice(0, 3)
        .map(item => `
            <div class="card">
                <div>
                    <span class="etiqueta">${escaparTexto(item.categoria)}</span>
                    <h3>${escaparTexto(item.titulo)}</h3>
                    <p>${escaparTexto(item.texto)}</p>
                </div>
                <small>Turma: ${escaparTexto(item.turma)}</small>
            </div>
        `)
        .join("") || "<div class='card'><p>Nenhuma publicação recente.</p></div>";

    document.getElementById("gridMural").innerHTML = itensFiltrados
        .map(item => {
            const podeApagar =
                logado &&
                (tipo === "diretor" || item.emailAutor === usuarioLogado.email);

            return `
                <div class="card">
                    <div>
                        <span class="etiqueta">${escaparTexto(item.categoria)}</span>
                        <h3>${escaparTexto(item.titulo)}</h3>
                        <p>${escaparTexto(item.texto)}</p>
                        <p><small>Turma: ${escaparTexto(item.turma)}</small></p>
                        ${item.dataEntrega
                            ? `<p><b>Entrega:</b> ${escaparTexto(formatarData(item.dataEntrega))}</p>`
                            : ""}
                    </div>
                    <div>
                        <small>Por ${escaparTexto(item.autor)} • ${escaparTexto(item.data)}</small>
                        ${podeApagar
                            ? `<br><br><button type="button" class="btn-remover" data-excluir-pub="${item.id}">Excluir</button>`
                            : ""}
                    </div>
                </div>
            `;
        })
        .join("") || "<div class='card'><p>Nenhuma publicação encontrada nesta categoria.</p></div>";

    if (tipo === "aluno") {
        document.getElementById("gridResumoAluno").innerHTML = itensVisiveis
            .slice(0, 4)
            .map(item => `
                <div class="card">
                    <div>
                        <span class="etiqueta">${escaparTexto(item.categoria)}</span>
                        <h3>${escaparTexto(item.titulo)}</h3>
                        <p>${escaparTexto(item.texto)}</p>
                    </div>
                </div>
            `)
            .join("") || "<div class='card'><p>Sem novidades para sua turma.</p></div>";
    }

    const listaProb =
        tipo === "diretor"
            ? problemas
            : problemas.filter(p =>
                logado && p.emailAutor === usuarioLogado.email
            );

    document.getElementById("gridProblemas").innerHTML = listaProb
        .map(p => `
            <div class="card">
                <div>
                    <h3>${escaparTexto(p.categoria)} - ${escaparTexto(p.local)}</h3>
                    <p>${escaparTexto(p.descricao)}</p>
                    <p><b>Situação:</b> ${escaparTexto(p.status)}</p>
                </div>
                ${tipo === "diretor"
                    ? `
                        <div>
                            <button type="button" class="btn-mini" data-status-id="${p.id}" data-status-val="Em andamento">Em andamento</button>
                            <button type="button" class="btn-mini" data-status-id="${p.id}" data-status-val="Resolvido">Resolvido</button>
                        </div>
                    `
                    : ""}
            </div>
        `)
        .join("") || "<div class='card'><p>Nenhuma solicitação registrada.</p></div>";

    if (tipo === "diretor") {
        document.getElementById("numUsuarios").textContent = usuarios.length;
        document.getElementById("numProblemas").textContent = problemas.length;
        document.getElementById("numDenuncias").textContent = denuncias.length;

        document.getElementById("listaUsuarios").innerHTML = usuarios
            .map(u => `
                <div class="linha-usuario">
                    <span>
                        <b>${escaparTexto(u.nome)}</b> —
                        ${escaparTexto(u.tipo)}
                        ${u.turma ? ` (${escaparTexto(u.turma)})` : ""}
                        — ${escaparTexto(u.email)}
                    </span>
                    ${u.email !== contaDiretor.email
                        ? `<button type="button" class="btn-remover" data-remover-user="${escaparTexto(u.email)}">Remover</button>`
                        : ""}
                </div>
            `)
            .join("");

        document.getElementById("listaDenuncias").innerHTML = denuncias
            .map(d => `
                <div class="card">
                    <div>
                        <h3>${escaparTexto(d.tipo)}</h3>
                        <p><b>Local:</b> ${escaparTexto(d.local)}</p>
                        <p>${escaparTexto(d.descricao)}</p>
                        <p><b>Autor:</b> ${escaparTexto(d.autor)}</p>
                    </div>
                    <button type="button" class="btn-remover" data-remover-den="${d.id}">Excluir registro</button>
                </div>
            `)
            .join("") || "<p>Nenhuma denúncia recebida.</p>";
    }

    renderizarHorarios();
}

function voltarEscolhaTipo() {
    tipoAcessoSelecionado = "";

    document.getElementById("escolhaTipoAcesso").hidden = false;
    document.getElementById("blocoLogin").hidden = true;
    document.getElementById("blocoCadastroAluno").hidden = true;
}

function selecionarTipoAcesso(tipo) {
    tipoAcessoSelecionado = tipo;

    document.getElementById("escolhaTipoAcesso").hidden = true;
    document.getElementById("blocoLogin").hidden = false;
    document.getElementById("blocoCadastroAluno").hidden = true;

    const titulos = {
        aluno: "Entrar como aluno",
        professor: "Entrar como professor",
        diretor: "Entrar na direção"
    };

    document.getElementById("tituloTipoAcesso").textContent = titulos[tipo];

    document.getElementById("opcaoCadastroAluno").hidden = tipo !== "aluno";

    const campoEmail = document.getElementById("loginEmail");

    if (tipo === "aluno") {
        campoEmail.placeholder = "seunome@aluno.edu.es.gov.br";
    } else if (tipo === "professor") {
        campoEmail.placeholder = "seunome@educador.edu.es.gov.br";
    } else {
        campoEmail.placeholder = "E-mail da direção";
    }
}

document.getElementById("selectTurmaHorario").addEventListener(
    "change",
    renderizarHorarios
);

document.addEventListener("click", evento => {
    const alvo = evento.target;

    const btnNav = alvo.closest(".nav-btn");
    if (btnNav) {
        mostrarTela(btnNav.dataset.tela);
        return;
    }

    const btnTipo = alvo.closest("[data-escolher-tipo]");
    if (btnTipo) {
        selecionarTipoAcesso(btnTipo.dataset.escolherTipo);
        return;
    }

    if (alvo.closest("#btnVoltarTipo")) {
        voltarEscolhaTipo();
        return;
    }

    if (alvo.closest("#btnMostrarCadastro")) {
        document.getElementById("blocoLogin").hidden = true;
        document.getElementById("blocoCadastroAluno").hidden = false;
        return;
    }

    if (alvo.closest("#btnVoltarLogin")) {
        document.getElementById("blocoCadastroAluno").hidden = true;
        document.getElementById("blocoLogin").hidden = false;
        return;
    }

    const btnFiltro = alvo.closest("[data-filtro]");
    if (btnFiltro) {
        abrirMuralFiltrado(btnFiltro.dataset.filtro);
        return;
    }

    const chipCat = alvo.closest("#barraFiltros .chip");
    if (chipCat) {
        categoriaSelecionada = chipCat.dataset.cat;
        renderizarInterface();
        return;
    }

    const chipDia = alvo.closest("#filtrosDia .chip");
    if (chipDia) {
        diaSelecionado = chipDia.dataset.dia;
        renderizarHorarios();
        return;
    }

    const btnIr = alvo.closest("[data-ir]");
    if (btnIr) {
        mostrarTela(btnIr.dataset.ir);
        return;
    }

    if (alvo.closest("#btnBannerAcao")) {
        mostrarTela(usuarioLogado ? "painel" : "entrar");
        return;
    }

    if (alvo.closest("#btnSair")) {
        usuarioLogado = null;
        salvarTudo();
        mostrarTela("inicio");
        return;
    }

    const btnExcluirPub = alvo.closest("[data-excluir-pub]");
    if (btnExcluirPub) {
        if (!usuarioLogado) return;

        const id = Number(btnExcluirPub.dataset.excluirPub);

        mural = mural.filter(m => m.id !== id);
        salvarTudo();
        renderizarInterface();
        return;
    }

    const btnRemoverUser = alvo.closest("[data-remover-user]");
    if (btnRemoverUser) {
        if (!usuarioLogado || usuarioLogado.tipo !== "diretor") return;

        const email = btnRemoverUser.dataset.removerUser;

        usuarios = usuarios.filter(u => u.email !== email);

        salvarTudo();
        renderizarInterface();
        return;
    }

    const btnStatus = alvo.closest("[data-status-id]");
    if (btnStatus) {
        if (!usuarioLogado || usuarioLogado.tipo !== "diretor") return;

        const id = Number(btnStatus.dataset.statusId);
        const item = problemas.find(p => p.id === id);

        if (item) {
            item.status = btnStatus.dataset.statusVal;
            salvarTudo();
            renderizarInterface();
        }
        return;
    }

    const btnRemoverDen = alvo.closest("[data-remover-den]");
    if (btnRemoverDen) {
        if (!usuarioLogado || usuarioLogado.tipo !== "diretor") return;

        const id = Number(btnRemoverDen.dataset.removerDen);

        denuncias = denuncias.filter(d => d.id !== id);

        salvarTudo();
        renderizarInterface();
    }
});

document.getElementById("formLogin").addEventListener("submit", e => {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const senha = document.getElementById("loginSenha").value;

    if (!tipoAcessoSelecionado) {
        alert("Selecione primeiro o tipo de acesso.");
        return;
    }

    if (
        tipoAcessoSelecionado === "aluno" &&
        !email.endsWith("@aluno.edu.es.gov.br")
    ) {
        alert("Para entrar como aluno, use um e-mail terminado em @aluno.edu.es.gov.br.");
        return;
    }

    if (
        tipoAcessoSelecionado === "professor" &&
        !email.endsWith("@educador.edu.es.gov.br")
    ) {
        alert("Para entrar como professor, use um e-mail terminado em @educador.edu.es.gov.br.");
        return;
    }

    if (
        tipoAcessoSelecionado === "diretor" &&
        email !== contaDiretor.email
    ) {
        alert("Este e-mail não pertence à conta da direção.");
        return;
    }

    const conta = usuarios.find(u =>
        u.email.toLowerCase() === email &&
        u.senha === senha &&
        u.tipo === tipoAcessoSelecionado
    );

    if (!conta) {
        alert("E-mail ou senha incorretos.");
        return;
    }

    usuarioLogado = conta;

    salvarTudo();

    e.target.reset();

    mostrarTela("painel");
});

document.getElementById("formCadastro").addEventListener("submit", e => {
    e.preventDefault();

    const nome = document.getElementById("cadNome").value.trim();
    const email = document.getElementById("cadEmail").value.trim().toLowerCase();
    const turma = document.getElementById("cadTurma").value;
    const senha = document.getElementById("cadSenha").value;

    if (!email.endsWith("@aluno.edu.es.gov.br")) {
        alert("O e-mail precisa terminar em @aluno.edu.es.gov.br.");
        return;
    }

    if (senha.length < 6) {
        alert("A senha precisa ter pelo menos 6 caracteres.");
        return;
    }

    if (usuarios.some(u => u.email.toLowerCase() === email)) {
        alert("Este e-mail já está cadastrado.");
        return;
    }

    const novoAluno = {
        tipo: "aluno",
        nome,
        email,
        turma,
        senha
    };

    usuarios.push(novoAluno);
    usuarioLogado = novoAluno;

    salvarTudo();

    e.target.reset();

    alert("Conta de aluno criada com sucesso!");

    mostrarTela("painel");
});

document.getElementById("formProfessor").addEventListener("submit", e => {
    e.preventDefault();

    if (!usuarioLogado || usuarioLogado.tipo !== "diretor") {
        alert("Somente a direção pode cadastrar professores.");
        return;
    }

    const nome = document.getElementById("profNome").value.trim();
    const email = document.getElementById("profEmail").value.trim().toLowerCase();
    const senha = document.getElementById("profSenha").value;

    if (!email.endsWith("@educador.edu.es.gov.br")) {
        alert("O e-mail do professor precisa terminar em @educador.edu.es.gov.br.");
        return;
    }

    if (senha.length < 6) {
        alert("A senha precisa ter pelo menos 6 caracteres.");
        return;
    }

    if (usuarios.some(u => u.email.toLowerCase() === email)) {
        alert("Este e-mail já está cadastrado.");
        return;
    }

    usuarios.push({
        tipo: "professor",
        nome,
        email,
        senha,
        turma: ""
    });

    salvarTudo();

    e.target.reset();

    renderizarInterface();

    alert("Professor cadastrado com sucesso!");
});

document.getElementById("formPublicar").addEventListener("submit", e => {
    e.preventDefault();

    if (
        !usuarioLogado ||
        (usuarioLogado.tipo !== "professor" && usuarioLogado.tipo !== "diretor")
    ) {
        alert("Você não tem permissão para publicar.");
        return;
    }

    mural.unshift({
        id: Date.now(),
        categoria: document.getElementById("pubCategoria").value,
        turma: document.getElementById("pubTurma").value,
        titulo: document.getElementById("pubTitulo").value.trim(),
        texto: document.getElementById("pubTexto").value.trim(),
        dataEntrega: document.getElementById("pubData").value,
        autor: usuarioLogado.nome,
        emailAutor: usuarioLogado.email,
        data: new Date().toLocaleDateString("pt-BR")
    });

    salvarTudo();

    e.target.reset();

    renderizarInterface();

    alert("Publicação realizada!");
});

document.getElementById("formProblema").addEventListener("submit", e => {
    e.preventDefault();

    if (!usuarioLogado) {
        alert("Entre na sua conta para enviar uma solicitação.");
        return;
    }

    problemas.unshift({
        id: Date.now(),
        categoria: document.getElementById("probCategoria").value,
        local: document.getElementById("probLocal").value.trim(),
        descricao: document.getElementById("probDescricao").value.trim(),
        autor: usuarioLogado.nome,
        emailAutor: usuarioLogado.email,
        status: "Registrado"
    });

    salvarTudo();

    e.target.reset();

    renderizarInterface();

    alert("Solicitação enviada!");
});

document.getElementById("formDenuncia").addEventListener("submit", e => {
    e.preventDefault();

    if (!usuarioLogado) {
        alert("Entre na sua conta para enviar uma denúncia.");
        return;
    }

    const anonima = document.getElementById("denAnonima").value === "sim";

    denuncias.unshift({
        id: Date.now(),
        tipo: document.getElementById("denTipo").value,
        local: document.getElementById("denLocal").value.trim() || "Não informado",
        descricao: document.getElementById("denDescricao").value.trim(),
        autor: anonima ? "Anônimo" : usuarioLogado.nome
    });

    salvarTudo();

    e.target.reset();

    renderizarInterface();

    alert("Denúncia enviada!");
});

renderizarInterface();
