// Dados iniciais dos 56 fornecedores transcritos das folhas de armazém
// Dias: 1 = 2ª Feira, 2 = 3ª Feira, 3 = 4ª Feira, 4 = 5ª Feira, 5 = 6ª Feira

const INITIAL_SUPPLIERS = [
  {
    id: "a-colmeia-do-minho",
    name: "A COLMEIA DO MINHO SA",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 5, deliveryDay: 3 }]
  },
  {
    id: "abreu-e-pedra",
    name: "Abreu e Pedra",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 3 }]
  },
  {
    id: "armazem-atlantico",
    name: "ARMAZÉM ATLÂNTICO, LDA",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 1, deliveryDay: 3 }
    ]
  },
  {
    id: "artisandus",
    name: "Artisandus, lda",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "atrian",
    name: "Atrian",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 3, deliveryDay: 4 }
    ]
  },
  {
    id: "aviludo",
    name: "Aviludo",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 2, deliveryDay: 3 },
      { orderDay: 4, deliveryDay: 5 }
    ]
  },
  {
    id: "bread-divine-twisters",
    name: "BREAD DIVINE TWISTERS II LDA",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "bem-brasil",
    name: "BEM BRASIL - INDUSTRIA DE PÃO DE QUEIJO",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 4 }]
  },
  {
    id: "best-trade-carioca",
    name: "BEST TRADE - CARIOCA ALFACINHA LDA",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 3 }]
  },
  {
    id: "cactus-river",
    name: "CACTUS RIVER, LDA",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "central-mexicana",
    name: "CENTRAL MEXICANA PORTUGAL LDA",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 5 }]
  },
  {
    id: "coca-cola",
    name: "COCA COLA",
    cutoff: "11:00",
    obs: "Enviar pedido até às 11 horas",
    type: "fixed",
    rules: [
      { orderDay: 4, deliveryDay: 2 },
      { orderDay: 2, deliveryDay: 4 }
    ]
  },
  {
    id: "comer-autentico",
    name: "COMER AUTENTICO, LDA. (doBeco)",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 4, deliveryDay: 1 },
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "comifrio",
    name: "Comifrio - Prod. Pré-cozinhados S.A.",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 4, deliveryDay: 1 },
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "dietimport",
    name: "DIETIMPORT SA",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5, note: "SOS" }
    ]
  },
  {
    id: "dream-plus",
    name: "Dream Plus",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 4, deliveryDay: 5 }
    ]
  },
  {
    id: "eporifrutas",
    name: "Eporifrutas SA",
    cutoff: "17:30",
    obs: "Enviar pedido até às 17:30 horas",
    specialNote: "ENTREGA TODOS OS DIAS",
    type: "daily",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 2, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 4 },
      { orderDay: 4, deliveryDay: 5 },
      { orderDay: 5, deliveryDay: 1 }
    ]
  },
  {
    id: "farovinhos",
    name: "Farovinhos - Comércio e Distribuição Geral",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 5, deliveryDay: 2 }]
  },
  {
    id: "fbd-vasco-a-rosa",
    name: "FBD Vasco A Rosa Lda",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 3, deliveryDay: 4 }
    ]
  },
  {
    id: "fgc-comercializacao",
    name: "FGC - COMERCIALIZAÇÃO DE PRODUTOS",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 3, deliveryDay: 4 }
    ]
  },
  {
    id: "frimarc",
    name: "FRIMARC - INDÚSTRIA E COMÉRCIO, S.A.",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 4, deliveryDay: 5 }
    ]
  },
  {
    id: "frutorbel",
    name: "Frutorbel - Frutas, Ldas",
    cutoff: "17:30",
    obs: "Enviar pedido até às 17:30 horas",
    specialNote: "ENTREGA TODOS OS DIAS",
    type: "daily",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 2, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 4 },
      { orderDay: 4, deliveryDay: 5 },
      { orderDay: 5, deliveryDay: 1 }
    ]
  },
  {
    id: "fumadis",
    name: "Fumadis - Excelencia Alimentar",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 4, deliveryDay: 5 }
    ]
  },
  {
    id: "garcias",
    name: "GARCIAS, S.A.",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 3 }]
  },
  {
    id: "geltejo",
    name: "Geltejo - Distribuição de Produtos Alimentares",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 3, deliveryDay: 4 }
    ]
  },
  {
    id: "italmarket",
    name: "ITALMARKET LD",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 1, deliveryDay: 3 }
    ]
  },
  {
    id: "jorge-e-cardoso",
    name: "Jorge & Cardoso, Lda",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 3 }]
  },
  {
    id: "keta-foods",
    name: "Keta Foods Imp. de Prod. Alim.",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 4, deliveryDay: 5 }
    ]
  },
  {
    id: "lactalis",
    name: "lactalis portugal, lda",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 4, deliveryDay: 1 },
      { orderDay: 2, deliveryDay: 4 }
    ]
  },
  {
    id: "lactogal",
    name: "lactogal",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    specialNote: "Encomenda 1 vez por Semana",
    type: "fixed",
    rules: [{ orderDay: 3, deliveryDay: 5 }]
  },
  {
    id: "leroy-portugal",
    name: "Leroy Portugal, lda",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 2, deliveryDay: 3 },
      { orderDay: 4, deliveryDay: 5 }
    ]
  },
  {
    id: "luis-sanchez",
    name: "Luis Sanchez & Filhos Lda",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 2 }]
  },
  {
    id: "lusobatata",
    name: "LUSOBATATA, LDA",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    specialNote: "Entrega todos os dias, exceto quinta-feira",
    type: "daily-no-thu",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 2, deliveryDay: 3 },
      { orderDay: 4, deliveryDay: 5 },
      { orderDay: 5, deliveryDay: 1 }
    ]
  },
  {
    id: "manuel-gonzalez-magomar",
    name: "MANUEL GONZALEZ - (MAGOMAR)",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 3, deliveryDay: 4 }
    ]
  },
  {
    id: "manuel-rui-nabeiro-delta",
    name: "Manuel Rui Azinhais Nabeiro - DELTA",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 3 }]
  },
  {
    id: "maxone",
    name: "Maxone",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    specialNote: "Encomenda Mínima de 100€",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 3 }]
  },
  {
    id: "meigao-cacau",
    name: "Meigão Cacau e Chocolates Lda",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 3 }]
  },
  {
    id: "melinda-gourmet",
    name: "MELINDA GOURMET",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 2 }]
  },
  {
    id: "mercado-do-frio",
    name: "Mercado Do Frio - Prod. Alimentares, Lda",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [{ orderDay: 5, deliveryDay: 1 }]
  },
  {
    id: "negrini-portugal",
    name: "NEGRINI PORTUGAL",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 3, deliveryDay: 4 }]
  },
  {
    id: "neto-e-bica",
    name: "NETO & BICA II LDA",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 4, deliveryDay: 5 }
    ]
  },
  {
    id: "nordmann-portugal",
    name: "NORDMANN PORTUGAL, S.A.",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "panicongelados",
    name: "PANICONGELADOS - MASSAS CONGELADAS",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 5, deliveryDay: 2 }]
  },
  {
    id: "pcarnes",
    name: "Pcarnes",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 3, deliveryDay: 4 }
    ]
  },
  {
    id: "plastielvas",
    name: "Plastielvas - Plasticos de Elvas, Lda",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 3 }]
  },
  {
    id: "progelcone",
    name: "PROGELCONE",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "provida",
    name: "PROVIDA",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 5, deliveryDay: 2 }]
  },
  {
    id: "quadrilatero",
    name: "QUADRILÁTERO, LDA",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 3 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "sabores-do-dia",
    name: "SABORES DO DIA (ARTISANI)",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 2 }]
  },
  {
    id: "socimbal",
    name: "SOCIMBAL SOC INDUSTRIAL ALIMENTOS",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [{ orderDay: 5, deliveryDay: 1 }]
  },
  {
    id: "solbel",
    name: "SOLBEL",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 4, deliveryDay: 1 },
      { orderDay: 2, deliveryDay: 4 }
    ]
  },
  {
    id: "super-bock-group",
    name: "Super Bock Group S.A.",
    cutoff: "12:00",
    obs: "Enviar pedido até às 12 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 3, deliveryDay: 4 }
    ]
  },
  {
    id: "touch",
    name: "TOUCH -",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 1, deliveryDay: 2 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "tuga-frozen",
    name: "Tuga Frozen, Lda",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 2 },
      { orderDay: 3, deliveryDay: 5 }
    ]
  },
  {
    id: "viborel",
    name: "VIBOREL - DISTRIBUIÇÃO, S.A.",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [
      { orderDay: 5, deliveryDay: 1 },
      { orderDay: 2, deliveryDay: 3 }
    ]
  },
  {
    id: "wwwt-pt",
    name: "wwwt.pt",
    cutoff: "15:30",
    obs: "Enviar pedido até às 15:30 horas",
    type: "fixed",
    rules: [{ orderDay: 1, deliveryDay: 2 }]
  }
];
