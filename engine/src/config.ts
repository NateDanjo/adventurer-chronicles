// Todos os números do jogo vêm de config/*.json (exportados das planilhas).
// Nenhum número de balanceamento fica solto no código.
import ajustes from '../../config/ajustes.json';

export type Ajustes = typeof ajustes;

export const config = { ajustes };
