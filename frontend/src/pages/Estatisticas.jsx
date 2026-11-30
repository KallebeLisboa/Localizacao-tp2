import { useState, useEffect, useCallback } from 'react';
import { BarChart3, RefreshCw, MapPin, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { categoriasService, estatisticasService } from '../services/api';

const CENTRO_PADRAO = [-15.7942, -47.8822];

export function Estatisticas() {
  const [categorias, setCategorias] = useState([]);
  const [listaRegioes, setListaRegioes] = useState([]);

  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [regiaoId, setRegiaoId] = useState('');
  const [categoriasSelecionadas, setCategoriasSelecionadas] = useState([]);
  const [granularidade, setGranularidade] = useState('dia');
  const [agrupamentoSazonal, setAgrupamentoSazonal] = useState('mes');

  const [resumo, setResumo] = useState(null);
  const [evolucao, setEvolucao] = useState(null);
  const [regioes, setRegioes] = useState([]);
  const [sazonalidade, setSazonalidade] = useState(null);
  const [reincidencia, setReincidencia] = useState(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    categoriasService.listarPublicas().then(setCategorias).catch(() => {});
  }, []);

  const carregarEstatisticas = useCallback(async () => {
    setCarregando(true);
    setErro('');

    try {
      const filtros = {};
      if (dataInicio) filtros.inicio = `${dataInicio}T00:00:00-03:00`;
      if (dataFim) filtros.fim = `${dataFim}T23:59:59-03:00`;
      if (regiaoId) filtros.regiao_id = Number(regiaoId);
      if (categoriasSelecionadas.length > 0) filtros.categorias = categoriasSelecionadas;

      const [resumoData, evolucaoData, regioesData, sazonalData, reincidenciaData] =
        await Promise.all([
          estatisticasService.resumo(filtros),
          estatisticasService.evolucao({ ...filtros, granularidade }),
          estatisticasService.regioes({
            inicio: filtros.inicio,
            fim: filtros.fim,
            categorias: filtros.categorias,
          }),
          estatisticasService.sazonalidade({ ...filtros, por: agrupamentoSazonal }),
          estatisticasService.reincidencia({ ...filtros, celula_m: 500, minimo: 2, limite: 50 }),
        ]);

      setResumo(resumoData);
      setEvolucao(evolucaoData);
      setRegioes(regioesData || []);
      setSazonalidade(sazonalData);
      setReincidencia(reincidenciaData);

      if (!regiaoId && Array.isArray(regioesData)) {
        setListaRegioes(regioesData.filter((r) => r.regiao_id !== null));
      }
    } catch (err) {
      setErro(err.message || 'Erro ao carregar estatísticas.');
    } finally {
      setCarregando(false);
    }
  }, [dataInicio, dataFim, regiaoId, categoriasSelecionadas, granularidade, agrupamentoSazonal]);

  useEffect(() => {
    carregarEstatisticas();
  }, [carregarEstatisticas]);

  const alternarCategoria = (id) => {
    setCategoriasSelecionadas((atual) =>
      atual.includes(id) ? atual.filter((item) => item !== id) : [...atual, id]
    );
  };

  const limparFiltros = () => {
    setDataInicio('');
    setDataFim('');
    setRegiaoId('');
    setCategoriasSelecionadas([]);
  };

  const pontosEvolucao = evolucao?.pontos || [];
  const maxEvolucao = Math.max(...pontosEvolucao.map((p) => p.total), 1);

  const itensSazonais = sazonalidade?.itens || [];
  const maxSazonal = Math.max(...itensSazonais.map((i) => i.total), 1);

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <BarChart3 className="text-blue-600 dark:text-blue-400" size={22} />
            Estatísticas de Ocorrências (US04)
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Indicadores temporais, sazonais e espaciais agrupados no horário de Brasília.
          </p>
        </div>

        <button
          type="button"
          onClick={carregarEstatisticas}
          disabled={carregando}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium transition self-start sm:self-auto"
        >
          <RefreshCw size={16} className={carregando ? 'animate-spin' : ''} />
          Atualizar
        </button>
      </div>

      {/* Filtros */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Filtros da Análise</h2>
          <button
            type="button"
            onClick={limparFiltros}
            className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
          >
            Limpar filtros
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Início</label>
              <input
                type="date"
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full p-2 text-xs border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Fim</label>
              <input
                type="date"
                value={dataFim}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full p-2 text-xs border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Região</label>
            <select
              value={regiaoId}
              onChange={(e) => setRegiaoId(e.target.value)}
              className="w-full p-2 text-xs border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="">Todas as regiões</option>
              {listaRegioes.map((r) => (
                <option key={r.regiao_id} value={r.regiao_id}>
                  {r.regiao}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Categorias</span>
            <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
              {categorias.map((cat) => {
                const ativa = categoriasSelecionadas.includes(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => alternarCategoria(cat.id)}
                    className={`px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                      ativa
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-gray-50 text-gray-700 border-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600'
                    }`}
                  >
                    {cat.nome}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {erro && (
        <div className="p-3 rounded-lg bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 text-sm">
          {erro}
        </div>
      )}

      {/* Cards de Resumo */}
      {resumo && (
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <span className="text-xs text-gray-500 dark:text-gray-400">Total de Ocorrências</span>
            <p className="text-2xl font-bold mt-1">{resumo.total}</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <span className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
              <AlertCircle size={13} /> Registradas
            </span>
            <p className="text-2xl font-bold mt-1">{resumo.registradas}</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <span className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <Clock size={13} /> Em Análise
            </span>
            <p className="text-2xl font-bold mt-1">{resumo.em_analise}</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
            <span className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1">
              <CheckCircle2 size={13} /> Resolvidas
            </span>
            <p className="text-2xl font-bold mt-1">{resumo.resolvidas}</p>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 col-span-2 lg:col-span-1">
            <span className="text-xs text-gray-500 dark:text-gray-400">Taxa de Resolução</span>
            <p className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">
              {resumo.taxa_resolucao !== null
                ? `${(resumo.taxa_resolucao * 100).toFixed(1)}%`
                : '—'}
            </p>
          </div>
        </div>
      )}

      {/* Evolução Temporal + Sazonalidade */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold">Evolução no Tempo</h2>
            <select
              value={granularidade}
              onChange={(e) => setGranularidade(e.target.value)}
              className="p-1.5 text-xs border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="dia">Por dia</option>
              <option value="semana">Por semana</option>
              <option value="mes">Por mês</option>
            </select>
          </div>

          {pontosEvolucao.length === 0 ? (
            <p className="text-xs text-gray-500 dark:text-gray-400 py-8 text-center">
              Nenhum dado no período selecionado.
            </p>
          ) : (
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
              {pontosEvolucao.map((p) => (
                <div key={p.periodo} className="text-xs flex flex-col gap-1">
                  <div className="flex justify-between text-gray-600 dark:text-gray-300">
                    <span>{p.periodo}</span>
                    <span>
                      <strong>{p.total}</strong> ({p.resolvidas} res. / {p.pendentes} pend.)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden flex">
                    <div
                      className="bg-green-500 h-full"
                      style={{ width: `${(p.resolvidas / maxEvolucao) * 100}%` }}
                    />
                    <div
                      className="bg-amber-500 h-full"
                      style={{ width: `${(p.pendentes / maxEvolucao) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold">Sazonalidade</h2>
            <select
              value={agrupamentoSazonal}
              onChange={(e) => setAgrupamentoSazonal(e.target.value)}
              className="p-1.5 text-xs border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="mes">Por mês do ano</option>
              <option value="dia_semana">Por dia da semana</option>
              <option value="hora">Por hora do dia</option>
            </select>
          </div>

          <div className="flex flex-col gap-2 max-h-72 overflow-y-auto pr-1">
            {itensSazonais.map((item) => (
              <div key={item.chave} className="text-xs flex flex-col gap-1">
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>{item.rotulo}</span>
                  <span>
                    <strong>{item.total}</strong> ({item.resolvidas} res. / {item.pendentes} pend.)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden flex">
                  <div
                    className="bg-blue-600 h-full"
                    style={{ width: `${(item.total / maxSazonal) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Regiões + Mapa de Reincidência */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col gap-3">
          <h2 className="text-sm font-bold">Resolvidas × Pendentes por Região</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b dark:border-gray-700 text-gray-500 dark:text-gray-400">
                  <th className="py-2 pr-2">Região</th>
                  <th className="py-2 px-2 text-right">Total</th>
                  <th className="py-2 px-2 text-right">Resolvidas</th>
                  <th className="py-2 pl-2 text-right">Pendentes</th>
                </tr>
              </thead>
              <tbody>
                {regioes.map((reg, idx) => (
                  <tr key={reg.regiao_id ?? `fora-${idx}`} className="border-b dark:border-gray-700/60">
                    <td className="py-2 pr-2 font-medium">{reg.regiao}</td>
                    <td className="py-2 px-2 text-right font-bold">{reg.total}</td>
                    <td className="py-2 px-2 text-right text-green-600 dark:text-green-400">
                      {reg.resolvidas}
                    </td>
                    <td className="py-2 pl-2 text-right text-amber-600 dark:text-amber-400">
                      {reg.pendentes}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <MapPin size={15} className="text-red-500" />
              Pontos de Reincidência (grade 500m, mín. 2)
            </h2>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {reincidencia?.pontos?.length || 0} foco(s)
            </span>
          </div>

          <div className="overflow-hidden rounded-lg border dark:border-gray-700">
            <MapContainer center={CENTRO_PADRAO} zoom={11} className="w-full h-64 z-0">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              {(reincidencia?.pontos || []).map((pt, idx) => (
                <CircleMarker
                  key={idx}
                  center={[pt.latitude, pt.longitude]}
                  radius={Math.min(8 + pt.total * 3, 26)}
                  pathOptions={{
                    color: '#dc2626',
                    fillColor: '#ef4444',
                    fillOpacity: 0.55,
                  }}
                >
                  <Popup>
                    <div className="text-gray-800 text-xs">
                      <strong>{pt.total} ocorrência(s) neste raio</strong>
                      <p>Resolvidas: {pt.resolvidas}</p>
                      <p>Pendentes: {pt.pendentes}</p>
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
            </MapContainer>
          </div>
        </div>
      </div>
    </div>
  );
}