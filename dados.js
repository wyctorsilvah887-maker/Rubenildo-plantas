// Edite aqui o contato e os produtos.
const WHATSAPP = ""; // somente números, com 55 + DDD. Ex.: 55DDNNNNNNNNN

const PRODUTOS = {
  vasos: [["🪴", "Vaso cônico", "Clássico, para folhagens e suculentas."],
          ["⚱️", "Vaso bojudo", "Base larga, ideal para plantas de porte médio."],
          ["🌵", "Mini vasos", "Para mesas, prateleiras e lembrancinhas."]],
  flores: [["🌹", "Buquês", "Montados conforme a ocasião."],
           ["🌸", "Orquídeas", "Em vaso, prontas para presentear."],
           ["💐", "Arranjos", "Para eventos e decoração."]],
  viveiro: [["🌿", "Ornamentais", "Folhagens para interior e jardim."],
            ["🍋", "Frutíferas", "Mudas para quintal e vaso grande."],
            ["🌱", "Temperos", "Manjericão, hortelã, alecrim e outros."]],
};

for (const caixa of document.querySelectorAll("[data-lista]")) {
  for (const [icone, nome, texto] of PRODUTOS[caixa.dataset.lista]) {
    const card = document.createElement("article");
    card.innerHTML = `<span>${icone}</span><h3>${nome}</h3><p>${texto}</p><a data-zap="Olá! Tenho interesse em: ${nome}">Consultar</a>`;
    caixa.append(card);
  }
}
for (const link of document.querySelectorAll("[data-zap]")) {
  link.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(link.dataset.zap)}`;
  link.target = "_blank";
  link.rel = "noopener";
}
