// Arte de cada item do jogo (pasta Arts/Organizado, convertida para WebP em web/public/assets).
// Sem arte ainda: o cartão mostra o glifo do tipo de slot.
// Escolhas provisórias para os sets sem arte própria: Cobre = "mercenario", Ferro = "veterano" (tanque).

/** Base dos arquivos ("/" no jogo, "./" no artefato do Claude). */
const B = import.meta.env.BASE_URL;
const E = `${B}assets/equipamentos`;
const M = `${B}assets/materiais`;

const ARTE: Record<string, string> = {
  // Trapos (inicial)
  'capuz-de-trapos': `${E}/todas/inicial/capuz.webp`,
  'camisa-de-trapos': `${E}/todas/inicial/peitoral.webp`,
  'calca-de-trapos': `${E}/todas/inicial/calca.webp`,
  'sandalias-de-trapos': `${E}/todas/inicial/botas.webp`,
  // Andarilho
  'capuz-do-andarilho': `${E}/todas/viajante-verde/cabeca.webp`,
  'peitoral-do-andarilho': `${E}/todas/viajante-verde/peito.webp`,
  'calca-do-andarilho': `${E}/todas/viajante-verde/pernas.webp`,
  'botas-do-andarilho': `${E}/todas/viajante-verde/pes.webp`,
  // Aventureiro
  'chapeu-do-aventureiro': `${E}/todas/aventureiro/cabeca.webp`,
  'gibao-do-aventureiro': `${E}/todas/aventureiro/peito.webp`,
  'calcas-do-aventureiro': `${E}/todas/aventureiro/pernas.webp`,
  'botas-do-aventureiro': `${E}/todas/aventureiro/pes.webp`,
  // Cobre / Ferro (provisório)
  'elmo-de-cobre': `${E}/tanque/mercenario/cabeca.webp`,
  'peitoral-de-cobre': `${E}/tanque/mercenario/peito.webp`,
  'grevas-de-cobre': `${E}/tanque/mercenario/pernas.webp`,
  'botas-de-cobre': `${E}/tanque/mercenario/pes.webp`,
  'elmo-de-ferro': `${E}/tanque/veterano/cabeca.webp`,
  'peitoral-de-ferro': `${E}/tanque/veterano/peito.webp`,
  'grevas-de-ferro': `${E}/tanque/veterano/pernas.webp`,
  'botas-de-ferro': `${E}/tanque/veterano/pes.webp`,
  // Armas
  'espada-velha': `${E}/todas/inicial/espada-velha.webp`,
  'espada-de-cobre': `${E}/todas/inicial/espada.webp`,
  'espada-de-ferro': `${E}/todas/inicial/espada.webp`,
  'adaga-velha': `${E}/ladino/trio-marrom/arma.webp`,
  'adaga-de-cobre': `${E}/ladino/arsenal-marrom/arma.webp`,
  'adaga-de-ferro': `${E}/ladino/arsenal-sombrio/arma.webp`,
  'arco-curto': `${E}/arqueiro/patrulheiro/arma.webp`,
  'arco-de-carvalho': `${E}/arqueiro/cacador/arma.webp`,
  'arco-longo': `${E}/arqueiro/batedor/arma.webp`,
  // Materiais, consumíveis
  'essencia-de-slime': `${M}/drops/essencia-verde.webp`,
  'pele-de-lobo': `${M}/coleta/couro.webp`,
  'moeda-antiga': `${M}/minerios/ouro.webp`,
  'minerio-de-cobre': `${M}/minerios/cobre.webp`,
  'minerio-de-ferro': `${M}/minerios/ferro.webp`,
  'erva-curativa': `${M}/coleta/erva.webp`,
  'tora-de-carvalho': `${M}/coleta/madeira.webp`,
  'pocao-de-vida': `${B}assets/consumiveis/pocao-hp.webp`,
  'pocao-de-mana': `${B}assets/consumiveis/pocao-mp.webp`,
  'racao-de-viagem': `${B}assets/hud/energia.webp`,
  'couro-curtido': `${M}/coleta/couro.webp`,
};

export const arteDe = (id: string): string | null => ARTE[id] ?? null;
