// PAINEL DE TESTE (só aparece no "npm run dev"). Serve para testar o servidor do Marco 3
// antes das telas de verdade (Marco 4). Não é tela do jogo.
import { useState } from 'react';
import { config, type Classe } from '@hero/engine';
import { useJogo } from '../store';

const fmt = (ms: number) => new Date(ms).toLocaleTimeString('pt-BR');

export default function PainelTeste() {
  const { heroi, leitura, ultimoDiario, ocupado, erro, pedir } = useJogo();
  const [nome, setNome] = useState('');
  const [classe, setClasse] = useState<Classe>('ladino');
  const [missao, setMissao] = useState(config.missoes[0].id);

  if (!heroi) {
    return (
      <section className="panel teste">
        <div className="kick">TESTE · CRIAR HERÓI</div>
        <div className="linha">
          <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome" />
          <select value={classe} onChange={(e) => setClasse(e.target.value as Classe)}>
            {['paladino', 'ladino', 'arqueiro', 'mago'].map((c) => <option key={c}>{c}</option>)}
          </select>
          <button className="btn prim" disabled={ocupado} onClick={() => pedir({ acao: 'criar_heroi', nome, classe, avatar: 'masculino' })}>Criar</button>
        </div>
        {erro && <p className="aviso">{erro}</p>}
      </section>
    );
  }

  return (
    <section className="panel teste">
      <div className="kick">TESTE · SERVIDOR</div>
      <p>
        <b>{heroi.nome}</b> · {heroi.classe} · Nv. {heroi.nivel} · <b>XP</b> {heroi.xp} · ouro {heroi.ouro} ·
        HP {Math.floor(leitura?.hp ?? 0)}/{leitura?.status.hpMax} · energia {Math.floor(leitura?.energia ?? 0)} ·
        Poder {leitura?.status.poder} · pontos {heroi.pontosAtributo}
      </p>
      <p>
        Fila{heroi.filaPausada ? ' (PAUSADA)' : ''}:{' '}
        {heroi.fila.length === 0 ? 'livre' : heroi.fila.map((f) => `${f.missao} [${f.status}${f.terminaEm ? ' até ' + fmt(f.terminaEm) : ''}]`).join(' → ')}
      </p>
      <div className="linha">
        <select value={missao} onChange={(e) => setMissao(e.target.value)}>
          {config.missoes.map((m) => <option key={m.id} value={m.id}>{m.nome} ({m.duracaoMin} min)</option>)}
        </select>
        <button className="btn prim" disabled={ocupado} onClick={() => pedir({ acao: 'iniciar_missao', missao })}>Iniciar</button>
        <button className="btn" disabled={ocupado} onClick={() => pedir({ acao: 'coletar' })}>Coletar</button>
        <button className="btn" disabled={ocupado} onClick={() => pedir({ acao: 'fugir' })}>Fugir</button>
        <button className="btn" disabled={ocupado} onClick={() => pedir({ acao: 'continuar' })}>Continuar</button>
        <button className="btn" disabled={ocupado} onClick={() => pedir({ acao: 'usar_estalagem' })}>Estalagem</button>
      </div>
      {erro && <p className="aviso">{erro}</p>}
      {ultimoDiario.length > 0 && (
        <pre>{ultimoDiario.map((d) => `${d.missao}: ${d.status} · ${d.resultado ? `+${d.resultado.xp} XP, +${d.resultado.ouro} ouro, HP ${Math.floor(d.resultado.hpFinal)}, espólio ${JSON.stringify(d.resultado.espolio)}` : ''}`).join('\n')}</pre>
      )}
      <p>Materiais: {JSON.stringify(heroi.materiais)} · Bolsa: {heroi.itens.filter((i) => !i.slot).length}/{heroi.espacosBolsa}</p>
    </section>
  );
}
