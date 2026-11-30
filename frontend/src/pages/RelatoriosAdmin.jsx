import { useState, useEffect, useCallback } from 'react';
import { FileSpreadsheet, Download, RefreshCw, Users, Search, Map } from 'lucide-react';
import { relatoriosService } from '../services/api';
import { formatarDataHora } from '../utils/ocorrencias';

export function RelatoriosAdmin() {
  const [dataInicio, setDataInicio] = useState('');
  const [dataFim, setDataFim] = useState('');
  const [limiteTermos, setLimiteTermos] = useState(10);

  const [relatorio, setRelatorio] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [baixandoCsv, setBaixandoCsv] = useState(false);
  const [erro, setErro] = useState('');

  const montarFiltros = useCallback(() => {
    const filtros = { limite_termos: Number(limiteTermos) || 10 };
    if (dataInicio) filtros.inicio = `${dataInicio}T00:00:00-03:00`;
    if (dataFim) filtros.fim = `${dataFim}T23:59:59-03:00`;
    return filtros;
  }, [dataInicio, dataFim, limiteTermos]);

  const carregarRelatorio = useCallback(async () => {
    setCarregando(true);
    setErro('');
    try {
      const dados = await relatoriosService.gerencial(montarFiltros());
      setRelatorio(dados);
    } catch (err) {
      setErro(err.message || 'Erro ao gerar relatório gerencial.');
    } finally {
      setCarregando(false);
    }
  }, [montarFiltros]);

  useEffect(() => {
    carregarRelatorio();
  }, [carregarRelatorio]);

  const handleExportarCsv = async () => {
    setBaixandoCsv(true);
    setErro('');
    try {
      await relatoriosService.baixarCsv(montarFiltros());
    } catch (err) {
      setErro(err.message || 'Erro ao exportar CSV.');
    } finally {
      setBaixandoCsv(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <FileSpreadsheet className="text-blue-600 dark:text-blue-400" size={22} />
            Relatório Gerencial (US06)
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {relatorio
              ? `Gerado em ${formatarDataHora(relatorio.gerado_em)}`
              : 'Consolidado administrativo de usuários, pesquisas e chamados por região.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={carregarRelatorio}
            disabled={carregando}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-200 text-sm font-medium transition"
          >
            <RefreshCw size={16} className={carregando ? 'animate-spin' : ''} />
            Atualizar
          </button>

          <button
            type="button"
            onClick={handleExportarCsv}
            disabled={baixandoCsv}
            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-60 text-sm font-medium transition"
          >
            <Download size={16} />
            {baixandoCsv ? 'Exportando...' : 'Exportar CSV'}
          </button>
        </div>
      </div>

      {/* Parâmetros */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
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
        <div>
          <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">
            Limite do Ranking de Termos (1–50)
          </label>
          <input
            type="number"
            min={1}
            max={50}
            value={limiteTermos}
            onChange={(e) => setLimiteTermos(e.target.value)}
            className="w-full p-2 text-xs border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setDataInicio('');
            setDataFim('');
            setLimiteTermos(10);
          }}
          className="px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
        >
          Limpar período
        </button>
      </div>

      {erro && (
        <div className="p-3 rounded-lg bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300 text-sm">
          {erro}
        </div>
      )}

      {relatorio && (
        <>
          {/* Bloco Usuários */}
          <div>
            <h2 className="text-sm font-bold mb-2 flex items-center gap-1.5">
              <Users size={16} className="text-blue-600 dark:text-blue-400" />
              Resumo de Usuários
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
                <span className="text-xs text-gray-500 dark:text-gray-400">Contas Ativas (Hoje)</span>
                <p className="text-2xl font-bold mt-1 text-green-600 dark:text-green-400">
                  {relatorio.usuarios.contas_ativas}
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
                <span className="text-xs text-gray-500 dark:text-gray-400">Contas Inativas (Hoje)</span>
                <p className="text-2xl font-bold mt-1 text-gray-500">
                  {relatorio.usuarios.contas_inativas}
                </p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
                <span className="text-xs text-gray-500 dark:text-gray-400">Novos no Período</span>
                <p className="text-2xl font-bold mt-1">{relatorio.usuarios.novos_no_periodo}</p>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  Com Ocorrência no Período
                </span>
                <p className="text-2xl font-bold mt-1 text-blue-600 dark:text-blue-400">
                  {relatorio.usuarios.com_ocorrencia_no_periodo}
                </p>
              </div>
            </div>
          </div>

          {/* Ranking de Termos + Chamados por Região */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col gap-3">
              <h2 className="text-sm font-bold flex items-center gap-1.5">
                <Search size={16} className="text-blue-600 dark:text-blue-400" />
                Termos Mais Pesquisados
              </h2>

              {relatorio.termos_mais_pesquisados.length === 0 ? (
                <p className="text-xs text-gray-500 dark:text-gray-400 py-6 text-center">
                  Nenhuma pesquisa registrada no período.
                </p>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b dark:border-gray-700 text-gray-500 dark:text-gray-400">
                      <th className="py-2 pr-2">#</th>
                      <th className="py-2 px-2">Termo</th>
                      <th className="py-2 pl-2 text-right">Buscas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorio.termos_mais_pesquisados.map((item, idx) => (
                      <tr key={item.termo} className="border-b dark:border-gray-700/60">
                        <td className="py-2 pr-2 text-gray-400">{idx + 1}</td>
                        <td className="py-2 px-2 font-medium">{item.termo}</td>
                        <td className="py-2 pl-2 text-right font-bold">{item.quantidade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow p-4 flex flex-col gap-3">
              <h2 className="text-sm font-bold flex items-center gap-1.5">
                Chamados por Região
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b dark:border-gray-700 text-gray-500 dark:text-gray-400">
                      <th className="py-2 pr-2">Região</th>
                      <th className="py-2 px-2 text-right">Total</th>
                      <th className="py-2 px-2 text-right">Registrado</th>
                      <th className="py-2 px-2 text-right">Em Análise</th>
                      <th className="py-2 pl-2 text-right">Resolvido</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatorio.chamados_por_regiao.map((reg) => (
                      <tr key={reg.regiao} className="border-b dark:border-gray-700/60">
                        <td className="py-2 pr-2 font-medium">{reg.regiao}</td>
                        <td className="py-2 px-2 text-right font-bold">{reg.total}</td>
                        <td className="py-2 px-2 text-right text-red-600 dark:text-red-400">
                          {reg.registrado}
                        </td>
                        <td className="py-2 px-2 text-right text-amber-600 dark:text-amber-400">
                          {reg.em_analise}
                        </td>
                        <td className="py-2 pl-2 text-right text-green-600 dark:text-green-400">
                          {reg.resolvido}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}