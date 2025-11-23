const cardContainer = document.querySelector(".card-container");
const campoBusca = document.querySelector("#campo-busca");
let dados = [];
let dadosCarregados = false;

const placeholderImage = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="280"><rect width="100%" height="100%" fill="#ddd"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#666" font-family="Arial, Helvetica, sans-serif" font-size="20">Sem imagem</text></svg>');
const READ_ONLY = true;


async function carregarDados() {
    if (!dadosCarregados) {
        try {
            const resposta = await fetch("Data.json");
            dados = await resposta.json();
            dadosCarregados = true;
            renderizarCards(dados);
        } catch (error) {
            console.error("Erro ao carregar os dados:", error);
            cardContainer.innerHTML = "<p>Houve um erro ao carregar os livros. Tente novamente mais tarde.</p>";
        }
    }
}

function IniciarBusca() {
    const termoBusca = campoBusca.value.toLowerCase().trim();

    
    if (termoBusca === "") {
        renderizarCards(dados);
        return;
    }

    const resultados = dados.filter(livro =>
        livro.nome.toLowerCase().includes(termoBusca) ||
        livro.descricao.toLowerCase().includes(termoBusca)
    );
    renderizarCards(resultados);
}

function renderizarCards(livros) {
    cardContainer.innerHTML = ""; 

    if (livros.length === 0) {
        cardContainer.innerHTML = "<p>Nenhum livro encontrado com o termo pesquisado.</p>";
        return;
    }

    for (const livro of livros) {
        const article = document.createElement("article");
        article.classList.add("card");

        const storageKey = 'img_' + livro.nome;
        const storedImage = localStorage.getItem(storageKey);
        const imgSrc = storedImage || livro.imagem || placeholderImage;

        if (READ_ONLY) {
            article.innerHTML = `
                <div class="card-media">
                    <img class="card-img" src="${imgSrc}" alt="Capa de ${livro.nome}">
                </div>
                <h2>${livro.nome}</h2>
                <p><strong>Ano:</strong> ${livro.ano}</p>
                <p>${livro.descricao}</p>
                <a href="${livro.Link}" target="_blank">Ver na Amazon</a>
            `;
        } else {
            article.innerHTML = `
                <div class="card-media">
                    <img class="card-img" src="${imgSrc}" alt="Capa de ${livro.nome}">
                    <div class="card-note">
                        <input type="text" class="img-note" value="${storedImage ? 'Imagem salva no navegador' : (livro.imagem || '')}" placeholder="Caminho da imagem ou nota">
                        <div class="img-controls">
                            <label class="img-upload-btn">Escolher imagem
                                <input type="file" accept="image/*" class="img-input" style="display:none">
                            </label>
                            <button class="note-apply-btn">Aplicar</button>
                            <button class="img-remove-btn">Remover imagem</button>
                        </div>
                    </div>
                </div>
                <h2>${livro.nome}</h2>
                <p><strong>Ano:</strong> ${livro.ano}</p>
                <p>${livro.descricao}</p>
                <a href="${livro.Link}" target="_blank">Ver na Amazon</a>
            `;
        }

     
        const imgEl = article.querySelector('.card-img');
        if (!READ_ONLY) {
            const inputFile = article.querySelector('.img-input');
            const removeBtn = article.querySelector('.img-remove-btn');
            const noteInput = article.querySelector('.img-note');
            const applyBtn = article.querySelector('.note-apply-btn');

        inputFile.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function(ev) {
                const dataURL = ev.target.result;
                imgEl.src = dataURL;
                try {
                    localStorage.setItem(storageKey, dataURL);
                } catch (err) {
                    console.warn('Não foi possível salvar a imagem no localStorage:', err);
                }
            };
            reader.readAsDataURL(file);
        });

        removeBtn.addEventListener('click', () => {
            localStorage.removeItem(storageKey);
            imgEl.src = livro.imagem || placeholderImage;
        });

            applyBtn.addEventListener('click', () => {
                const val = noteInput.value.trim();
                if (!val) {
                    alert('Digite um caminho de imagem relativo ou URL para aplicar.');
                    return;
                }
                
                imgEl.src = val;
                try {
                    
                    localStorage.setItem(storageKey, val);
                } catch (err) {
                    console.warn('Não foi possível salvar a imagem no localStorage:', err);
                }
            });
        }

        cardContainer.appendChild(article);
    }
}

document.addEventListener("DOMContentLoaded", carregarDados);

campoBusca.addEventListener("input", IniciarBusca);