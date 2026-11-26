import { config, type Atributos, type Classe } from './config';
import { totaisVazios, type TotaisItens } from './itens';

export interface EntradaStatus {
  classe: Classe;
  nivel: number;
  atributos: Atributos;
  itens?: Partial<TotaisItens>;
}

export interface Status {
  hpMax: number;
  mpMax: number;
  dano: number;
  chanceCritica: number; // fração (0,06 = 6%)
  danoCritico: number; // multiplicador (1,5 = 150%)
  danoMedio: number;
  esquiva: number; // fração
  defesaFisica: number;
  defesaMagica: number;
  agilidade: number;
  bonusXp: number;
  bonusOuro: number;
  hpPerdido: number;
  poder: number;
}

export function calcularStatus(e: EntradaStatus): Status {
  const S = config.ajustes.status;
  const P = config.ajustes.poder;
  const it = { ...totaisVazios(), ...e.itens };
  const at = e.atributos;
  const principal = config.ajustes.atributos.principalPorClasse[e.classe] as keyof Atributos;

  const hpMax = S.hpBase + S.hpPorNivel * (e.nivel - 1) + S.hpPorVitalidade * at.vitalidade + it.hp;
  const mpMax = S.mpBase + S.mpPorEspirito * at.espirito;
  const dano = it.danoArma + S.danoPorAtributoPrincipal * at[principal];
  const chanceCritica = S.criticoBase + S.criticoPorDestreza * at.destreza + it.criticoPorcento / 100;
  const danoCritico = S.danoCriticoBase + it.danoCriticoPorcento / 100;
  const esquiva = S.esquivaPorDestreza * at.destreza;
  const defesaFisica = S.defesaFisicaPorResistencia * at.resistencia + it.defesaFisica;
  const defesaMagica = S.defesaMagicaPorInteligencia * at.inteligencia + it.defesaMagica;
  const danoMedio = dano * (1 + Math.min(chanceCritica, 1) * (danoCritico - 1));

  const poder = Math.round(
    danoMedio * P.pesoDanoMedio +
      (defesaFisica + defesaMagica) * P.pesoDefesa +
      hpMax / P.hpPorPonto +
      esquiva * 100 * P.pesoEsquivaPorPorcento +
      it.agilidade * P.pesoAgilidade,
  );

  return {
    hpMax, mpMax, dano, chanceCritica, danoCritico, danoMedio, esquiva, defesaFisica, defesaMagica,
    agilidade: it.agilidade, bonusXp: it.bonusXp, bonusOuro: it.bonusOuro, hpPerdido: it.hpPerdido, poder,
  };
}

/** Atributos de um herói novo (todos no valor inicial). */
export function atributosIniciais(): Atributos {
  const v = config.ajustes.atributos.valorInicial;
  return { forca: v, destreza: v, resistencia: v, inteligencia: v, vitalidade: v, espirito: v };
}
