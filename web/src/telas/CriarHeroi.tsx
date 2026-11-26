// Criar herói (passo 4): aparência + nome à esquerda, 4 classes no meio, detalhe à direita.
import { useMemo, useState } from 'react';
import { criarHeroi, nomeValido, statusDoHeroi, item as itemCfg, type Classe } from '@hero/engine';
import { useJogo } from '../store';
import { IMG, Ic } from '../ui/icones';
import { nomeDe } from '../ui/comum';
import { Cartao } from '../ui/itens';

const CLASSES: { id: Classe; nome: string; ic: string; cor: string; principal: string; dano: string }[] = [
  { id: 'paladino', nome: 'Paladino', ic: 'espada', cor: 'c-pal', principal: 'Força', dano: 'Físico' },
  { id: 'ladino', nome: 'Ladino', ic: 'espada', cor: 'c-lad', principal: 'Destreza', dano: 'Físico' },
  { id: 'arqueiro', nome: 'Arqueiro', ic: 'arco', cor: 'c-arq', principal: 'Destreza', dano: 'Físico' },
  { id: 'mago', nome: 'Mago', ic: 'pergaminho', cor: 'c-mag', principal: 'Inteligência', dano: 'Mágico' },
];
const NOMES = ['Aldren', 'Brisa', 'Caelum', 'Dara', 'Elowen', 'Faren', 'Ilka', 'Joren', 'Lira', 'Mirek', 'Nyra', 'Oren', 'Selka', 'Tavin'];

export default function CriarHeroi() {
  const { pedir, ocupado, erro, setAba } = useJogo();
  const [avatar, setAvatar] = useState<'masculino' | 'feminino'>('masculino');
  const [nome, setNome] = useState('');
  const [classe, setClasse] = useState<Classe>('ladino');
  const c = CLASSES.find((x) => x.id === classe)!;

  const previa = useMemo(() => {
    let n = 0;
    const h = criarHeroi({ id: 'p', userId: 'p', nome: 'Previa', avatar, classe }, { agora: 0, gerarId: () => `p${++n}`, novaSemente: () => 1 });
    return { s: statusDoHeroi(h), itens: h.itens };
  }, [avatar, classe]);

  const ok = nomeValido(nome.trim());
  const criar = async () => { if (await pedir({ acao: 'criar_heroi', nome: nome.trim(), classe, avatar })) setAba('inicio'); };

  return (
    <>
      <div className="mis-head">
        <div className="passos">
          {['Aparência', 'Nome', 'Classe'].map((p, k) => (
            <span key={p} className={`passo${k !== 1 || ok ? ' on' : ''}`}><i>{k + 1}</i>{p}</span>
          ))}
        </div>
        <div className="rule" />
        <div className="ptitle"><div className="kicker">NOVO HERÓI</div><div className="pt">Criar herói</div></div>
      </div>
      <main className="tl-main criar-grid">
        <section className="panel who">
          <div className="ring big"><div><img src={IMG.avatar(avatar)} alt="" /></div></div>
          <div className="avs">
            {(['masculino', 'feminino'] as const).map((a) => (
              <button key={a} className={`av${avatar === a ? ' on' : ''}`} onClick={() => setAvatar(a)}>
                <img src={IMG.avatar(a)} alt="" />{a === 'masculino' ? 'Masculino' : 'Feminino'}
              </button>
            ))}
          </div>
          <label className="lab" htmlFor="nome">NOME</label>
          <div className="nomebox">
            <input id="nome" value={nome} maxLength={14} onChange={(e) => setNome(e.target.value)} placeholder="Seu herói" />
            <button className="ibtn dado" title="Nome aleatório" onClick={() => setNome(NOMES[Math.floor(Math.random() * NOMES.length)])}>⚄</button>
          </div>
          {nome && !ok && <div className="note dn">Só letras, 3 a 14.</div>}
          <div className="onde"><span>Começa em</span><b>Cidade 1</b></div>
        </section>

        <section className="panel classes">
          <div className="gtabs"><button className="gtab on">Classe</button></div>
          <div className="cgrid">
            {CLASSES.map((k) => (
              <button key={k.id} className={`ccard${classe === k.id ? ' on' : ''}`} onClick={() => setClasse(k.id)}>
                <div className={`ct ${k.cor}`}>
                  <div className="hn">{k.nome}</div>
                  {classe === k.id && <span className="hrun">ESCOLHIDA</span>}
                  <Ic k={k.ic} className="glyphart" />
                </div>
                <div className="hb">
                  <div className="sub"><span>Atributo</span><b>{k.principal}</b></div>
                  <div className="sub"><span>Dano</span><b>{k.dano}</b></div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <aside className="detail">
          <div className={`d-top ${c.cor}`}>
            <div className="d-name">{c.nome}</div>
            <div className="d-type">Poder no Nv. 1</div>
            <div className="bigdur">{previa.s.poder}</div>
            <Ic k={c.ic} className="glyphart" />
          </div>
          <div className="d-body">
            <div className="small">COMEÇA COM</div>
            <div className="comeca">
              {previa.itens.map((i) => <Cartao key={i.uid} id={i.item} estrelas={itemCfg(i.item).estrelas} mini />)}
            </div>
            <div className="note">{nomeDe(previa.itens[0].item)} + Trapos</div>
            <div className="small">NÍVEL 1</div>
            <div className="sub"><span>HP</span><b>{previa.s.hpMax}</b></div>
            <div className="sub"><span>MP</span><b>{previa.s.mpMax}</b></div>
            <div className="sub"><span>Dano</span><b>{previa.s.dano}</b></div>
            <div className="sub"><span>Def. física</span><b>{previa.s.defesaFisica}</b></div>
            <div className="d-actions">
              <button className="btn prim" disabled={!ok || ocupado} onClick={criar}>Começar a jornada</button>
            </div>
            {erro && <div className="note erro-linha">{erro}</div>}
          </div>
        </aside>
      </main>
    </>
  );
}

