-- Oficina (craft): níveis dos ofícios, receitas do herói e fila da oficina.
-- Guardados no próprio herói (jsonb); a engine valida tudo. Save v2.

alter table public.heroes
  add column oficios jsonb not null default '{}',
  add column receitas text[] not null default '{}',
  add column oficina jsonb not null default '[]';

-- Herói antigo (save v1) vem sem ofícios: a engine migra ao carregar.
create or replace function public.heroi_estado(p_user uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'save_version', h.save_version,
    'id', h.id,
    'userId', h.user_id,
    'nome', h.nome,
    'avatar', h.avatar,
    'classe', h.classe,
    'nivel', h.nivel,
    'xp', h.xp,
    'atributos', h.atributos,
    'pontosAtributo', h.pontos_atributo,
    'pontosHabilidade', coalesce((select jsonb_object_agg(c.classe, c.pontos_habilidade) from hero_classes c where c.hero_id = h.id), '{}'::jsonb),
    'ouro', h.ouro,
    'crystal', h.crystal,
    'hp', jsonb_build_object('valor', h.hp, 'em', ts_para_ms(h.hp_updated_at)),
    'mp', jsonb_build_object('valor', h.mp, 'em', ts_para_ms(h.mp_updated_at)),
    'energia', jsonb_build_object('valor', h.energia, 'em', ts_para_ms(h.energia_updated_at)),
    'area', h.area,
    'espacosBolsa', h.espacos_bolsa,
    'pausarHpAbaixo', h.pausar_hp_abaixo,
    'filaPausada', h.fila_pausada,
    'missoesFeitas', to_jsonb(h.missoes_feitas),
    'itens', coalesce((select jsonb_agg(jsonb_build_object(
        'uid', i.id, 'item', i.item, 'nivel', i.nivel, 'refino', i.refino, 'trancado', i.trancado,
        'slot', i.slot, 'obtidoEm', ts_para_ms(i.obtido_em)) order by i.obtido_em) from hero_items i where i.hero_id = h.id), '[]'::jsonb),
    'materiais', coalesce((select jsonb_object_agg(m.material, m.qtd) from hero_materials m where m.hero_id = h.id), '{}'::jsonb),
    'fila', coalesce((select jsonb_agg(jsonb_build_object(
        'uid', r.id, 'missao', r.missao, 'posicao', r.posicao, 'status', r.status,
        'iniciadaEm', ts_para_ms(r.started_at), 'terminaEm', ts_para_ms(r.ends_at),
        'semente', r.seed, 'energiaGasta', r.energia_gasta, 'snapshot', r.snapshot) order by r.posicao) from mission_runs r where r.hero_id = h.id), '[]'::jsonb),
    'oficios', h.oficios,
    'receitas', to_jsonb(h.receitas),
    'oficina', h.oficina,
    'rev', h.rev
  )
  from heroes h where h.user_id = p_user;
$$;


create or replace function public.salvar_heroi(p_estado jsonb, p_rev int, p_diario jsonb default '[]') returns int
language plpgsql security definer set search_path = public as $$
declare
  v_id uuid := (p_estado->>'id')::uuid;
  v_rev int;
begin
  if p_rev is null then
    insert into heroes (id, user_id, nome, avatar, classe, nivel, xp, atributos, pontos_atributo, ouro, crystal,
      hp, hp_updated_at, mp, mp_updated_at, energia, energia_updated_at, area, espacos_bolsa,
      pausar_hp_abaixo, fila_pausada, missoes_feitas, save_version, rev)
    values (v_id, (p_estado->>'userId')::uuid, p_estado->>'nome', p_estado->>'avatar', p_estado->>'classe',
      0, 0, '{}', 0, 0, 0, 0, now(), 0, now(), 0, now(), '', 0, null, false, '{}', 0, 0);
    v_rev := 0;
  else
    select rev into v_rev from heroes where id = v_id for update;
    if v_rev is null or v_rev <> p_rev then
      raise exception 'conflito' using errcode = 'P0001';
    end if;
  end if;

  update heroes set
    nome = p_estado->>'nome',
    avatar = p_estado->>'avatar',
    classe = p_estado->>'classe',
    nivel = (p_estado->>'nivel')::int,
    xp = (p_estado->>'xp')::int,
    atributos = p_estado->'atributos',
    pontos_atributo = (p_estado->>'pontosAtributo')::int,
    ouro = (p_estado->>'ouro')::int,
    crystal = (p_estado->>'crystal')::int,
    hp = (p_estado->'hp'->>'valor')::double precision,
    hp_updated_at = ms_para_ts((p_estado->'hp'->>'em')::double precision),
    mp = (p_estado->'mp'->>'valor')::double precision,
    mp_updated_at = ms_para_ts((p_estado->'mp'->>'em')::double precision),
    energia = (p_estado->'energia'->>'valor')::double precision,
    energia_updated_at = ms_para_ts((p_estado->'energia'->>'em')::double precision),
    area = p_estado->>'area',
    espacos_bolsa = (p_estado->>'espacosBolsa')::int,
    pausar_hp_abaixo = (p_estado->>'pausarHpAbaixo')::double precision,
    fila_pausada = (p_estado->>'filaPausada')::boolean,
    missoes_feitas = array(select jsonb_array_elements_text(p_estado->'missoesFeitas')),
    oficios = coalesce(p_estado->'oficios', '{}'::jsonb),
    receitas = array(select jsonb_array_elements_text(coalesce(p_estado->'receitas', '[]'::jsonb))),
    oficina = coalesce(p_estado->'oficina', '[]'::jsonb),
    save_version = (p_estado->>'save_version')::int,
    rev = v_rev + 1
  where id = v_id;

  insert into hero_classes (hero_id, classe, pontos_habilidade)
  select v_id, key, value::int from jsonb_each_text(p_estado->'pontosHabilidade')
  on conflict (hero_id, classe) do update set pontos_habilidade = excluded.pontos_habilidade;

  delete from hero_items where hero_id = v_id;
  insert into hero_items (id, hero_id, item, nivel, refino, trancado, slot, obtido_em)
  select (x->>'uid')::uuid, v_id, x->>'item', (x->>'nivel')::int, (x->>'refino')::int, (x->>'trancado')::boolean,
         x->>'slot', ms_para_ts((x->>'obtidoEm')::double precision)
  from jsonb_array_elements(p_estado->'itens') x;

  delete from hero_materials where hero_id = v_id;
  insert into hero_materials (hero_id, material, qtd)
  select v_id, key, value::int from jsonb_each_text(p_estado->'materiais') where value::int > 0;

  delete from mission_runs where hero_id = v_id;
  insert into mission_runs (id, hero_id, missao, posicao, status, started_at, ends_at, seed, energia_gasta, snapshot)
  select (x->>'uid')::uuid, v_id, x->>'missao', (x->>'posicao')::int, x->>'status',
         ms_para_ts((x->>'iniciadaEm')::double precision), ms_para_ts((x->>'terminaEm')::double precision),
         (x->>'semente')::bigint, (x->>'energiaGasta')::int, nullif(x->'snapshot', 'null'::jsonb)
  from jsonb_array_elements(p_estado->'fila') x;

  insert into journal (id, hero_id, missao, status, started_at, ended_at, resultado)
  select (x->>'uid')::uuid, v_id, x->>'missao', x->>'status',
         ms_para_ts((x->>'iniciadaEm')::double precision), ms_para_ts((x->>'terminadaEm')::double precision),
         nullif(x->'resultado', 'null'::jsonb)
  from jsonb_array_elements(p_diario) x;

  -- Diário: últimas 24h ou 30 missões (ajustes.json → missoes.diarioHoras / diarioMaxMissoes; a função recebe pelo estado)
  delete from journal j where j.hero_id = v_id and j.id not in (
    select id from journal where hero_id = v_id
    and ended_at >= now() - make_interval(hours => coalesce((p_estado->>'_diarioHoras')::int, 24))
    order by ended_at desc limit coalesce((p_estado->>'_diarioMax')::int, 30)
  );

  return v_rev + 1;
end;
$$;

