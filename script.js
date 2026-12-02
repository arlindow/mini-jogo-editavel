class Personagem {
    constructor(nome, imagem) {
        this.nome = nome;
        this.x = 50;
        this.y = 0;
        this.vidas = 3;
        this.moedas = 0;
        this.moedaColetada = false;
        this.pulando = false;
        this.invulneravel = false;
        this.ativo = true;
        this.timeoutPulo = null;
        this.timeoutDano = null;

        const heroi = document.getElementById("heroi");
        heroi.src = imagem;
        heroi.style.display = "block";
        heroi.classList.remove("dano");
        this.atualizar();
    }

    mover(direcao) {
        if (!this.ativo) return;

        const jogo = document.getElementById("jogo");
        const heroi = document.getElementById("heroi");
        const limiteDireito = jogo.clientWidth - heroi.offsetWidth;

        if (direcao === "direita") {
            this.x = Math.min(limiteDireito, this.x + 15);
        }
        if (direcao === "esquerda") {
            this.x = Math.max(0, this.x - 15);
        }

        this.atualizar();
        this.verificarMoeda();
        this.verificarObstaculo();
        this.verificarChegada();
    }

    pular() {
        if (!this.ativo || this.pulando) return;

        this.pulando = true;
        this.y = 110;
        this.atualizar();

        this.timeoutPulo = setTimeout(() => {
            if (!this.ativo) return;
            this.y = 0;
            this.pulando = false;
            this.atualizar();
            this.verificarMoeda();
            this.verificarObstaculo();
            this.verificarChegada();
        }, 500);
    }

    colidiu(elemento, margem = 8) {
        if (!elemento || elemento.style.display === "none") return false;

        const jogoRect = document.getElementById("jogo").getBoundingClientRect();
        const heroi = document.getElementById("heroi");
        const heroiLeft = jogoRect.left + this.x;
        const heroiRight = heroiLeft + heroi.offsetWidth;
        const heroiBottom = jogoRect.bottom - this.y;
        const heroiTop = heroiBottom - heroi.offsetHeight;

        const elemRect = elemento.getBoundingClientRect();

        return (
            heroiLeft + margem < elemRect.right - margem &&
            heroiRight - margem > elemRect.left + margem &&
            heroiTop + margem < elemRect.bottom - margem &&
            heroiBottom - margem > elemRect.top + margem
        );
    }

    verificarMoeda() {
        if (this.moedaColetada) return;

        const moeda = document.getElementById("moeda");
        if (this.colidiu(moeda, 6)) {
            this.moedaColetada = true;
            this.moedas++;
            document.getElementById("moedas").textContent = this.moedas;
            moeda.style.display = "none";
        }
    }

    verificarObstaculo() {
        if (!this.ativo || this.invulneravel) return;

        const obstaculo = document.getElementById("obstaculo");
        if (this.colidiu(obstaculo, 12)) {
            this.vidas--;
            document.getElementById("vidas").textContent = this.vidas;

            if (this.vidas <= 0) {
                this.destruir();
                document.getElementById("gameOver").style.display = "block";
            } else {
                this.invulneravel = true;
                const heroi = document.getElementById("heroi");
                heroi.classList.add("dano");
                this.timeoutDano = setTimeout(() => {
                    this.invulneravel = false;
                    heroi.classList.remove("dano");
                }, 1000);
            }
        }
    }

    verificarChegada() {
        if (!this.ativo) return;

        const chegada = document.getElementById("chegada");
        if (this.colidiu(chegada, 10)) {
            this.destruir();
            setTimeout(() => {
                alert(`Parabéns, ${this.nome}! Você venceu com ${this.moedas} moeda(s)!`);
            }, 50);
        }
    }

    atualizar() {
        const heroi = document.getElementById("heroi");
        heroi.style.left = this.x + "px";
        heroi.style.bottom = this.y + "px";
    }

    destruir() {
        this.ativo = false;
        clearTimeout(this.timeoutPulo);
        clearTimeout(this.timeoutDano);
        const heroi = document.getElementById("heroi");
        if (heroi) heroi.classList.remove("dano");
    }
}

let jogador = null;
let imagemUrlAtual = null;
let cenarioUrlAtual = null;
let nomeAtual = "";

function iniciar() {
    const nome = document.getElementById("nome").value.trim();
    const imagemArquivo = document.getElementById("personagem").files[0];
    const cenarioArquivo = document.getElementById("cenario").files[0];

    if (!nome || !imagemArquivo || !cenarioArquivo) {
        alert("Preencha todos os campos!");
        return;
    }

    const novaImagemUrl = URL.createObjectURL(imagemArquivo);
    const novoCenarioUrl = URL.createObjectURL(cenarioArquivo);

    const testeCenario = new Image();
    testeCenario.onload = function () {
        if (imagemUrlAtual) URL.revokeObjectURL(imagemUrlAtual);
        if (cenarioUrlAtual) URL.revokeObjectURL(cenarioUrlAtual);

        nomeAtual = nome;
        imagemUrlAtual = novaImagemUrl;
        cenarioUrlAtual = novoCenarioUrl;

        document.getElementById("jogo").style.backgroundImage = `url("${cenarioUrlAtual}")`;
        iniciarPartida();
    };
    testeCenario.onerror = function () {
        URL.revokeObjectURL(novaImagemUrl);
        URL.revokeObjectURL(novoCenarioUrl);
        alert("Não foi possível carregar a imagem do cenário.");
    };
    testeCenario.src = novoCenarioUrl;
}

function iniciarPartida() {
    if (jogador) {
        jogador.destruir();
    }

    document.getElementById("gameOver").style.display = "none";
    document.getElementById("moeda").style.display = "block";
    document.getElementById("moedas").textContent = 0;
    document.getElementById("vidas").textContent = 3;

    jogador = new Personagem(nomeAtual, imagemUrlAtual);

    if (document.activeElement) {
        document.activeElement.blur();
    }
}

function reiniciar() {
    if (!nomeAtual || !imagemUrlAtual || !cenarioUrlAtual) {
        iniciar();
        return;
    }
    iniciarPartida();
}

document.addEventListener("keydown", function (event) {
    if (!jogador || !jogador.ativo) return;
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;

    if (event.key === "ArrowRight") {
        event.preventDefault();
        jogador.mover("direita");
    }
    if (event.key === "ArrowLeft") {
        event.preventDefault();
        jogador.mover("esquerda");
    }
    if (event.code === "Space") {
        event.preventDefault();
        jogador.pular();
    }
});