// Ícones: glifos brancos recortados por máscara CSS e pintados com degradê (como nos mockups).
// SVGs vêm do mockup Missões v2; os PNG (Black Icons) vêm de ../Arts/Icons/PNG via script.
import type { CSSProperties } from 'react';

/** Base dos arquivos ("/" no jogo, "./" no artefato do Claude). */
const B = import.meta.env.BASE_URL;

const S = (b: string) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${b}</svg>`;
const W = 'fill="#fff"';

const SVG: Record<string, string> = {
  bigorna: S(`<path ${W} d="M2 6h15c2.5 0 4.5 1.2 5 3-2.2 0-4 .8-5 2.2V13c0 1-.8 2-2 2.3V17h2.5v3h-13v-3H7v-1.7C5 14.8 3.5 13 3.2 11L2 10z"/>`),
  panela: S(`<path ${W} d="M3 10h18v1.5h-1.2V17a4 4 0 0 1-4 4H8.2a4 4 0 0 1-4-4v-5.5H3zM1 11h2v2H1zM21 11h2v2h-2z"/><path fill="none" stroke="#fff" stroke-linecap="round" stroke-width="1.6" d="M9 3.5c-1 1.2 1 2.2 0 3.5M12.5 3c-1 1.2 1 2.2 0 3.5M16 3.5c-1 1.2 1 2.2 0 3.5"/>`),
  pele: S(`<path ${W} d="M7 2.5c1.5 1 3.2 1.5 5 1.5s3.5-.5 5-1.5l1.5 3c1.5.3 3 1.3 3.5 3-1.2.5-2 1.6-2 3 0 2 1 3 2 4-.8 1.8-2.3 2.8-4 3l-1.5 3.5c-1.4-.9-2.9-1.3-4.5-1.3s-3.1.4-4.5 1.3L6 18.5c-1.7-.2-3.2-1.2-4-3 1-1 2-2 2-4 0-1.4-.8-2.5-2-3 .5-1.7 2-2.7 3.5-3z"/>`),
  voce: S(`<circle ${W} cx="12" cy="7.5" r="4.5"/><path ${W} d="M3.5 21.5c.5-5 4-8 8.5-8s8 3 8.5 8z"/>`),
  mestre: S(`<path ${W} d="M6 3h12a2.5 2.5 0 0 1 0 5h-1v11a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-1h11v1a1 1 0 0 0 2 0V5a2.5 2.5 0 0 0-.5-1.5H6z"/><path ${W} d="M4 5.5a2.5 2.5 0 0 1 4.5-1.5H6v12H4z" opacity=".75"/>`),
  anel: S(`<path ${W} d="M9 2h6l1.6 3-4.6 3.5L7.4 5z"/><path ${W} d="M12 8.2a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 2.6a4.4 4.4 0 1 0 0 8.8 4.4 4.4 0 0 0 0-8.8z"/>`),
  adaga: S(`<path ${W} d="M20.5 2.5L22 4l-8.6 10.2-2.6-2.6z"/><path ${W} d="M8.5 11.8l3.7 3.7-1.4 1.4-1-1-3.6 3.6.8.8-1.4 1.4-2.8-2.8 1.4-1.4.8.8 3.6-3.6-1-1z"/>`),
  cajado: S(`<path ${W} d="M17 1.5a4 4 0 0 1 2 7.4L7 22.5l-1.6-1.3L16 8.6A4 4 0 0 1 17 1.5zm0 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z"/>`),
  foice: S(`<path ${W} d="M4 3c7-1.5 14 1.5 17 7-4-2.5-8.5-3.2-12.5-2L8 9.2 19.5 21.5l-1.5 1.3L6.3 10.5C4.8 11 3.5 11.8 2.5 13 2 9 2.5 5.5 4 3z"/>`),
  couro: S(`<path ${W} d="M3 5h15a3 3 0 0 1 3 3v11H6a3 3 0 0 1-3-3z"/><path fill="none" stroke="#000" opacity=".4" stroke-width="1.2" stroke-dasharray="2 2" d="M5.5 7.5h12.5v9H5.5z"/>`),
  gota: S(`<path ${W} d="M12 2c3.5 5 7 8.8 7 12.5A7 7 0 0 1 5 14.5C5 10.8 8.5 7 12 2z"/>`),
  tora: S(`<path ${W} d="M5 6h12a4 6 0 0 1 0 12H5a4 6 0 0 1 0-12z"/><ellipse fill="#000" opacity=".4" cx="17" cy="12" rx="2.6" ry="4.2"/>`),
  classe: S(`<path ${W} d="M19.5 2.5l2 2-9.2 11.4-2.2-2.2zM9.2 14l.8.8L7.4 17.4l1.4 1.4-1.6 1.6-1.4-1.4-2.3 2.3c-.6.6-1.5.6-2 0-.6-.6-.6-1.5 0-2l2.3-2.3-1.4-1.4 1.6-1.6 1.4 1.4z"/><path ${W} d="M8.3 8.6l2.5-1.2-1 2.6z" opacity=".6"/>`),
  frasco: S(`<path ${W} d="M9 2h6v2h-1v4.2c3 1.1 5 3.9 5 7.3A7.5 7.5 0 0 1 11.5 23h1A7.5 7.5 0 0 1 5 15.5c0-3.4 2-6.2 5-7.3V4H9z"/><path fill="#000" opacity=".45" d="M6.6 15h10.8a5.4 5.4 0 0 1-10.8 0z"/>`),
  cadeado: S(`<path ${W} d="M7 10V7a5 5 0 0 1 10 0v3h1.5v12h-13V10zm2.5 0h5V7a2.5 2.5 0 0 0-5 0z"/><path fill="#000" opacity=".5" d="M11 14h2v4h-2z"/>`),
  casa: S(`<path ${W} d="M12 2.5l10 8.5h-3v10.5h-5V15h-4v6.5H5V11H2z"/>`),
  folha: S(`<path ${W} d="M20.5 3.5C11 3 4 7.5 4 15.5c0 1.6.4 3 1 4.2L3 21.8l1.2 1.2 2.1-2.1c1.2.6 2.6 1 4.2 1 8-0 12.5-7 10-18.4zM7.4 18.3c2.4-4.6 6-8 10.6-10.4-3.7 3-6.6 6.6-8.8 11.1z"/>`),
  machado: S(`<path ${W} d="M13.6 2.6c2.8-.2 5.6.9 7.6 2.9l.6.6-3.3 3.3c-.9.9-2.4.9-3.3 0L13.4 7.6 4.6 21.9c-.4.6-1.3.7-1.8.2s-.4-1.4.2-1.8l14.3-8.8-1.8-1.8c-.9-.9-.9-2.4 0-3.3z"/>`),
  peixe: S(`<path ${W} d="M2 12c2.7-4 6.4-6 10.4-6 3.6 0 6.6 1.8 8.6 4.3L23 8v8l-2-2.3C19 16.2 16 18 12.4 18 8.4 18 4.7 16 2 12zm6.2-1.2a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4z"/>`),
  mapa: S(`<path ${W} d="M2 5.5l6-2.5 8 3 6-2.5v15.5l-6 2.5-8-3-6 2.5zM9 5.6v12.3l6 2.3V7.9z"/>`),
  sync: S(`<path ${W} d="M12 3a9 9 0 0 1 8.5 6h-2.3A7 7 0 0 0 6.1 7.6L8.5 10H2V3.5l2.7 2.7A9 9 0 0 1 12 3zM3.5 15h2.3a7 7 0 0 0 12.1 1.4L15.5 14H22v6.5l-2.7-2.7A9 9 0 0 1 3.5 15z"/>`),
};

/** Glifos PNG (máscara). Mesmos nomes do mockup. */
const PNG: Record<string, string> = {
  caveira: `${B}assets/hud/glyph-caveira.webp`,
  tempo: `${B}assets/hud/glyph-tempo.webp`,
  espada: `${B}assets/hud/glyph-espada.webp`,
  arco: `${B}assets/hud/glyph-arco.webp`,
  picareta: `${B}assets/hud/glyph-picareta.webp`,
  pergaminho: `${B}assets/hud/glyph-pergaminho.webp`,
};

export const IMG = {
  ouro: `${B}assets/hud/ouro.webp`,
  energia: `${B}assets/hud/energia.webp`,
  crystal: `${B}assets/hud/crystal.webp`,
  hp: `${B}assets/hud/hp.webp`,
  mp: `${B}assets/hud/mp.webp`,
  xp: `${B}assets/hud/xp.webp`,
  materiais: `${B}assets/materiais/minerios/cobre.webp`,
  manuscrito: `${B}assets/hud/missoes/recado.webp`,
  missao: (tipo: string) => `${B}assets/hud/missoes/${({ cidade: 'recado', cacada: 'cacada', coleta: 'coleta', masmorra: 'masmorra' } as Record<string, string>)[tipo] ?? 'recado'}.webp`,
  cenario: `${B}assets/cenarios/floresta.webp`,
  avatar: (a: string) => `${B}assets/avatares/avatar-${a}.webp`,
};

export function mascara(k: string): CSSProperties {
  const url = PNG[k] ? `url("${PNG[k]}")` : SVG[k] ? `url("data:image/svg+xml,${encodeURIComponent(SVG[k])}")` : 'none';
  return { WebkitMaskImage: url, maskImage: url };
}

/** Glifo com degradê dourado. */
export function Ic({ k, className = 'ic' }: { k: string; className?: string }) {
  return <i className={className} style={mascara(k)} />;
}

export function Medal({ k, tam = '' }: { k: string; tam?: '' | 'xs' | 'sm' | 'lg' }) {
  return (
    <span className={`medal ${tam}`}>
      <Ic k={k} />
    </span>
  );
}
