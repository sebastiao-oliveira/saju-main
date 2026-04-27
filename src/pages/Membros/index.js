import { useState, useEffect } from 'react'
import ModalDelete from '../../components/ModalsMember/Delete'
import {AiOutlineSearch} from 'react-icons/ai'
import styles from './Membros.module.scss'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import { Link } from 'react-router-dom'
import { MembrosAPI } from '../../services/api'

const Membros = () => {
    const [DeleteModal, setDeleteModal] = useState(false)
    const [selectedMember, setSelectedMember] = useState(null)
    const [memberType, setMemberType] = useState('all')
    const [membros, setMembros] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchMembros = async () => {
        try {
            setLoading(true);
            const params = {};
            if (memberType !== 'all') params.memberType = memberType === 'sajuanos' ? 'sajuano' : 'monitor';
            if (search) params.search = search;
            const data = await MembrosAPI.listar(params);
            setMembros(data);
        } catch (error) {
            console.error('Erro ao buscar membros:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMembros(); }, [memberType]);

    const handleSearch = (e) => {
        if (e.key === 'Enter') fetchMembros();
    };

    const handleDelete = async () => {
        try {
            await MembrosAPI.desligar(selectedMember._id || selectedMember.cpf);
            await fetchMembros();
            setDeleteModal(false);
            setSelectedMember(null);
        } catch (error) {
            alert('Erro ao desligar membro: ' + error.message);
        }
    };

    return(
        <>
            <Header/>
            <main className={styles.containerBody}>
                <h3>Membros</h3>
                <div className={styles.filterButtons}>
                    <button
                        className={`${styles.filterBtn} ${memberType === 'sajuanos' ? styles.active : ''}`}
                        onClick={() => setMemberType('sajuanos')}
                    >
                        Sajuanos
                    </button>
                    <button
                        className={`${styles.filterBtn} ${memberType === 'monitores' ? styles.active : ''}`}
                        onClick={() => setMemberType('monitores')}
                    >
                        Monitores
                    </button>
                </div>
                <div className={styles.containerSearchMember}>
                    <input
                        type='text'
                        placeholder='Pesquisar membro'
                        className={styles.inputSearch}
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={handleSearch}
                    />
                    <AiOutlineSearch className={styles.searchMember} onClick={fetchMembros}/>
                </div>
                <article className={styles.contentBody}>
                    {loading ? (
                        <p style={{ textAlign: 'center', padding: '2rem' }}>Carregando...</p>
                    ) : (
                        <table>
                            <thead>
                            <tr className={styles.mobileTrStyle}>
                                    <th className={styles.sajuanos}>
                                        {memberType === 'all' ? 'Todos' :
                                         memberType === 'sajuanos' ? 'Sajuanos' : 'Monitores'}
                                    </th>
                                    <th className={styles.center}>Nome</th>
                                <th className={styles.duty}>Plantão</th>
                                <th></th>
                            </tr>
                            </thead>
                            <tbody>
                                {membros.map((membro, index) => (
                                    <tr key={membro._id || index} className={styles.mobileTrStyle}>
                                <td></td>
                                        <td className={styles.center}>{membro.name}</td>
                                        <td className={styles.rightDutyTime}>{membro.entryDuty} - {membro.exitDuty}</td>
                                <td className={styles.right}>
                                            <button className={styles.btnTable}>
                                                <Link to={`/membros/vermais/${membro.cpf}`}>Ver mais</Link>
                                            </button>
                                            <button
                                                className={styles.btnTable}
                                                onClick={() => {
                                                    setSelectedMember(membro);
                                                    setDeleteModal(true);
                                                }}
                                            >
                                                Desligar
                                            </button>
                                </td>
                            </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </article>
                <Link to="/membros/novo" className={styles.btnNewMember}>
                    Novo membro
                </Link>
                {DeleteModal && (
                    <ModalDelete
                        close={() => {
                            setDeleteModal(false);
                            setSelectedMember(null);
                        }}
                        confirm={handleDelete}
                        memberName={selectedMember?.name}
                    />
                )}
            </main>
            <Footer/>
        </>
    )
}

export default Membros