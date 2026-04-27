import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { InputMask } from 'primereact/inputmask';
import { FiTag } from "react-icons/fi";
import { IoIosCalendar, IoMdTrash } from "react-icons/io";
import { LuClock3 } from "react-icons/lu";
import { TiArrowBack } from "react-icons/ti";
import { MdModeEditOutline, MdAddBox } from "react-icons/md";
import { BsArrowReturnRight } from "react-icons/bs";
import { HiMiniDocumentCheck } from "react-icons/hi2";
import { AiOutlineDelete } from 'react-icons/ai';
import Header from "../../../components/Header"
import Footer from "../../../components/Footer"
import styles from './Ts.module.scss'
import { PlantoesAPI, MembrosAPI } from '../../../services/api'

const Ts = () => {
    const navigate = useNavigate();
    const { params } = useParams();
    const infoDuty = params.split(',');
    const [plantao, setPlantao] = useState({
        id: infoDuty[0],
        diaSemana: infoDuty[1],
        horario: infoDuty[2],
        coordenador: '',
        triunviratos: []
    });
    const [showAssistidos, setShowAssistidos] = useState(false);
    const [showEditDuty, setShowEditDuty] = useState(false);
    const [showAddTriunvirato, setShowAddTriunvirato] = useState(false);
    const [editingTriunvirato, setEditingTriunvirato] = useState(null);
    const [showEditTriunvirato, setShowEditTriunvirato] = useState(false);
    const [availableMembers, setAvailableMembers] = useState({ sajuanos: [], monitores: [] });
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const fetchPlantao = async () => {
        try {
            const [membros, plantaoData] = await Promise.all([
                MembrosAPI.listar({ status: 'Ativo' }),
                PlantoesAPI.buscarPorId(infoDuty[0])
            ]);
            setAvailableMembers({
                sajuanos: membros.filter(m => m.memberType === 'sajuano'),
                monitores: membros.filter(m => m.memberType === 'monitor')
            });
            if (plantaoData) setPlantao(plantaoData);
        } catch (error) {
            console.error('Erro ao carregar dados:', error);
        }
    };

    useEffect(() => { fetchPlantao(); }, []);

    const handleAddTriunvirato = async () => {
        const newTriunvirato = {
            codigo: `T-${(plantao.triunviratos?.length || 0) + 1}`,
            sajuanos: [],
            monitores: [],
            assistidos: []
        };
        try {
            await PlantoesAPI.adicionarTriunvirato(plantao.id, newTriunvirato);
            await fetchPlantao();
            setShowAddTriunvirato(false);
        } catch (error) {
            alert("Erro ao adicionar triunvirato: " + error.message);
        }
    };

    const handleDeleteDuty = async () => {
        try {
            await PlantoesAPI.desativar(plantao.id);
            navigate("/plantao");
        } catch (error) {
            alert("Erro ao excluir plantão: " + error.message);
        }
    };

    const handleEditTriunvirato = (triunvirato) => {
        setEditingTriunvirato(triunvirato);
        setShowEditTriunvirato(true);
    };

    const handleSaveTriunvirato = async (e) => {
        e.preventDefault();
        const selectedSajuanos = Array.from(e.target.sajuanos.selectedOptions).map(o => o.value);
        const selectedMonitor = e.target.monitor.value;
        const updatedTriunvirato = {
            ...editingTriunvirato,
            sajuanos: selectedSajuanos,
            monitores: selectedMonitor ? [selectedMonitor] : [],
        };
        try {
            await PlantoesAPI.atualizarTriunvirato(plantao.id, editingTriunvirato._id, updatedTriunvirato);
            await fetchPlantao();
            setShowEditTriunvirato(false);
            setEditingTriunvirato(null);
        } catch (error) {
            alert("Erro ao salvar triunvirato: " + error.message);
        }
    };

    const handleDeleteTriunvirato = async (triunviratoId) => {
        if (window.confirm("Tem certeza que deseja excluir este triunvirato?")) {
            try {
                await PlantoesAPI.removerTriunvirato(plantao.id, triunviratoId);
                await fetchPlantao();
                setShowEditTriunvirato(false);
            } catch (error) {
                alert("Erro ao excluir triunvirato: " + error.message);
            }
        }
    };

    const handleEditDuty = async (e) => {
        e.preventDefault();
        const form = e.target;
        const updatedData = {
            diaSemana: form.elements["diaSemana"].value,
            horario: `${form.elements["entrada"].value}-${form.elements["saida"].value}`,
            coordenador: form.elements["coordenador"].value
        };
        try {
            await PlantoesAPI.atualizar(plantao.id, updatedData);
            await fetchPlantao();
            setShowEditDuty(false);
        } catch (error) {
            alert("Erro ao editar plantão: " + error.message);
        }
    };

    const renderTriunvirato = (triunvirato) => {
        return (
            <div className={styles.contentCard}>
                <h6>Sajuanos</h6>
                {triunvirato.sajuanos && triunvirato.sajuanos.length > 0 ? (
                    triunvirato.sajuanos.map((sajuanoId, idx) => {
                        const sajuano = availableMembers.sajuanos.find(m => m.id === sajuanoId);
                        return sajuano ? <p key={idx}>{sajuano.name}</p> : <p key={idx}>Sajuano não encontrado</p>;
                    })
                ) : (
                    <p>Nenhum sajuano vinculado</p>
                )}

                <h6 className={styles.monitorTitle}>Monitor</h6>
                {triunvirato.monitores && triunvirato.monitores.length > 0 ? (
                    triunvirato.monitores.map((monitorId, idx) => {
                        const monitor = availableMembers.monitores.find(m => m.id === monitorId);
                        return monitor ? (
                            <div key={idx}>
                                <p>{monitor.name}</p>
                                <p>OAB: {monitor.oab}</p>
                            </div>
                        ) : <p key={idx}>Monitor não encontrado</p>;
                    })
                ) : (
                    <p className={styles.contentMonitor}>Nenhum monitor vinculado</p>
                )}

                {showAssistidos && triunvirato.assistidos && (
                    <>
                        <h6 className={styles.assistidosTitle}>Assistidos</h6>
                        {triunvirato.assistidos.map((assistido, idx) => (
                            <div key={idx}>
                                <p>{assistido.nome}</p>
                                <p><BsArrowReturnRight/> {assistido.processo}</p>
                            </div>
                        ))}
                    </>
                )}
            </div>
        );
    };

    return(
        <>
            <Header/>
            <main className={styles.containerMain}>
                <h3>Plantão {plantao.id}</h3>
                <article className={styles.infoDutyHeader}>
                    <section className={styles.tags}>
                        {infoDuty.map((info, index) => (
                            <div key={index}>
                                {index === 0 ? <FiTag/> : index === 1 ? <IoIosCalendar/> : <LuClock3/>}
                                <h4>{info}</h4>
                            </div>
                        ))}
                    </section>
                    <h4>Coordenador: João Carlos Mercês Almeida dos Santos</h4>
                </article>
                <h4 className={styles.triunvirateTitle}>Triunviratos</h4>
                <article className={styles.containerCards}>
                    {plantao.triunviratos.map((triunvirato, index) => (
                        <section key={index} className={styles.detailsTriunvirateCard}>
                            <h4 className={styles.tagTs}>{triunvirato.codigo}</h4>
                            {renderTriunvirato(triunvirato)}
                            <div className={styles.areaBtns}>
                                <button 
                                className={styles.btnsCard} 
                                onClick={() => setShowAssistidos(!showAssistidos)}>
                                    {showAssistidos ? <> Ver menos </> : <> Ver assistidos </>}</button>
                                <button 
                                    className={styles.btnsCard}
                                    onClick={() => handleEditTriunvirato(triunvirato)}>
                                    Editar
                                </button>
                            </div>
                        </section>
                    ))}
                </article>
                {showEditDuty && (
                    <article className={styles.containerEditDuty}>
                        <h4>Editar Plantão</h4>
                        <form onSubmit={handleEditDuty}>
                            <section className={styles.containerInputs}>
                                <label className={styles.labelInput}>
                                    <span>Identificador</span>
                                    <input type="text" name="identificador" defaultValue={plantao.id} required />
                                </label>
                                <label className={styles.labelInput}>
                                    <span>Dia da semana</span>
                                    <input type="text" name="diaSemana" defaultValue={plantao.diaSemana} required />
                                </label>
                                <label className={styles.labelInput}>
                                    <span>Horário de entrada</span>
                                    <InputMask mask="99:99" name="entrada" defaultValue={plantao.horario.split('-')[0]} required />
                                </label>
                                <label className={styles.labelInput}>
                                    <span>Horário de saída</span>
                                    <InputMask mask="99:99" name="saida" defaultValue={plantao.horario.split('-')[1]} required />
                                </label>
                                <label className={styles.labelInput}>
                                    <span>Coordenador</span>
                                    <input type="text" name="coordenador" defaultValue={plantao.coordenador} className={styles.inputCoordinator} required />
                                </label>
                            </section>
                            <section className={styles.containerButtons}>
                                <button type="submit" className={styles.saveDuty}>
                                    Salvar
                                </button>
                                <button type="button" onClick={() => setShowEditDuty(false)}>
                                    Cancelar
                                </button>
                            </section>
                        </form>
                    </article>
                )}
                <article className={styles.containerButtons}>
                    <button onClick={() => navigate('/plantao')}>
                        <TiArrowBack/> Voltar
                    </button>
                    <button onClick={() => setShowAddTriunvirato(true)}>
                        <MdAddBox/> Adicionar Triunvirato
                    </button>
                    <button 
                        onClick={() => setShowEditDuty(!showEditDuty)} 
                        className={showEditDuty ? styles.saveDuty : ''}
                    > 
                        {showEditDuty ? (
                            <> <HiMiniDocumentCheck/> Salvar </>
                        ) : (
                            <> <MdModeEditOutline/> Editar </>
                        )} 
                    </button>
                    <button onClick={() => setShowDeleteConfirm(true)}>
                        <IoMdTrash/>Excluir
                    </button>
                </article>

                {/* Delete Confirmation Modal */}
                {showDeleteConfirm && (
                    <div className={styles.modalDeleteConfirm}>
                        <div className={styles.modalContent}>
                            <h4>Confirmação</h4>
                            <p>Tem certeza que deseja excluir este plantão?</p>
                            <div className={styles.modalActions}>
                                <button onClick={handleDeleteDuty} className={styles.confirmBtn}>
                                    Confirmar
                                </button>
                                <button onClick={() => setShowDeleteConfirm(false)} className={styles.cancelBtn}>
                                    Cancelar
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {showAddTriunvirato && (
                    <div className={styles.modalAddTriunvirato}>
                        <h4>Novo Triunvirato</h4>
                        <form onSubmit={(e) => {
                            e.preventDefault();
                            handleAddTriunvirato();
                        }}>
                            <button type="submit">Confirmar</button>
                            <button type="button" onClick={() => setShowAddTriunvirato(false)}>
                                Cancelar
                            </button>
                        </form>
                    </div>
                )}

                {showEditTriunvirato && editingTriunvirato && (
                    <div className={styles.modalEditTriunvirato}>
                        <div className={styles.modalHeader}>
                            <h4>Editar Triunvirato {editingTriunvirato.codigo}</h4>
                            <button 
                                type="button" 
                                className={styles.deleteBtn}
                                onClick={() => handleDeleteTriunvirato(editingTriunvirato.id)}
                            >
                                <AiOutlineDelete /> Excluir Triunvirato
                            </button>
                        </div>
                        <form onSubmit={handleSaveTriunvirato}>
                            <div className={styles.formGroup}>
                                <label>
                                    <span>Sajuanos</span>
                                    <select 
                                        multiple 
                                        name="sajuanos"
                                        className={styles.memberSelect}
                                        defaultValue={editingTriunvirato.sajuanos || []}
                                    >
                                        {availableMembers.sajuanos.map(sajuano => (
                                            <option key={sajuano.id} value={sajuano.id}>
                                                {sajuano.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <small>* Segure CTRL para selecionar múltiplos sajuanos</small>
                            </div>

                            <div className={styles.formGroup}>
                                <label>
                                    <span>Monitor</span>
                                    <select 
                                        name="monitor"
                                        className={styles.memberSelect}
                                        defaultValue={editingTriunvirato.monitores?.[0] || ''}
                                    >
                                        <option value="">Selecione um monitor</option>
                                        {availableMembers.monitores.map(monitor => (
                                            <option key={monitor.id} value={monitor.id}>
                                                {monitor.name} - OAB: {monitor.oab}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            </div>

                            <div className={styles.modalButtons}>
                                <button type="submit" className={styles.saveBtn}>
                                    Salvar Alterações
                                </button>
                                <button 
                                    type="button" 
                                    className={styles.cancelBtn}
                                    onClick={() => setShowEditTriunvirato(false)}
                                >
                                    Cancelar
                                </button>
                            </div>
                        </form>
                    </div>
                )}
            </main>
            <Footer/>
        </>
    );
};

export default Ts;