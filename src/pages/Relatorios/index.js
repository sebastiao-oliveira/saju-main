// src/pages/Relatorios/index.js

import React, { useState } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import styles from './Relatorios.module.scss';
import { RelatoriosAPI } from '../../services/api';

const Relatorios = () => {
    const [parameters, setParameters] = useState({ startDate: '', endDate: '' });
    const [relatorio, setRelatorio] = useState(null);
    const [loading, setLoading] = useState(false);

    const handleGenerateReport = async () => {
        try {
            setLoading(true);
            const params = {};
            if (parameters.startDate) params.startDate = parameters.startDate;
            if (parameters.endDate) params.endDate = parameters.endDate;
            const data = await RelatoriosAPI.gerar(params);
            setRelatorio(data);
        } catch (error) {
            alert('Erro ao gerar relatório: ' + error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleExportCSV = async () => {
        try {
            const params = {};
            if (parameters.startDate) params.startDate = parameters.startDate;
            if (parameters.endDate) params.endDate = parameters.endDate;
            await RelatoriosAPI.exportarCSV(params);
        } catch (error) {
            alert('Erro ao exportar CSV: ' + error.message);
        }
    };

    return (
        <>
            <Header />
            <main className={styles.containerMain}>
                <h3>Gerar Relatórios</h3>
                <form>
                    <label>
                        Data de Início:
                        <input
                            type="date"
                            value={parameters.startDate}
                            onChange={(e) => setParameters({ ...parameters, startDate: e.target.value })}
                        />
                    </label>
                    <label>
                        Data de Fim:
                        <input
                            type="date"
                            value={parameters.endDate}
                            onChange={(e) => setParameters({ ...parameters, endDate: e.target.value })}
                        />
                    </label>
                    <button type="button" onClick={handleGenerateReport} disabled={loading}>
                        {loading ? 'Gerando...' : 'Gerar Relatório'}
                    </button>
                    <button type="button" onClick={handleExportCSV} style={{ marginLeft: '1rem' }}>
                        Exportar CSV
                    </button>
                </form>

                {relatorio && (
                    <section style={{ marginTop: '2rem' }}>
                        <h4>Resultado</h4>
                        <p><strong>Membros ativos:</strong> {relatorio.membros?.total}</p>
                        <p><strong>Sajuanos:</strong> {relatorio.membros?.sajuanos}</p>
                        <p><strong>Monitores:</strong> {relatorio.membros?.monitores}</p>
                        <p><strong>Total de Assistidos:</strong> {relatorio.assistidos?.total}</p>
                        <p><strong>Total de Processos:</strong> {relatorio.processos?.total}</p>
                        <p><strong>Assistidos com Processo Aberto:</strong> {relatorio.processos?.assistidosComProcessoAberto}</p>
                        <p><strong>Plantões Ativos:</strong> {relatorio.plantoes?.total}</p>
                        <p><strong>Total de Triunviratos:</strong> {relatorio.plantoes?.totalTriunviratos}</p>
                        {relatorio.processos?.porStatus && (
                            <>
                                <h5>Status dos Processos:</h5>
                                {Object.entries(relatorio.processos.porStatus).map(([status, count]) => (
                                    <p key={status}><strong>{status}:</strong> {count}</p>
                                ))}
                            </>
                        )}
                    </section>
                )}
            </main>
            <Footer />
        </>
    );
};

export default Relatorios;
