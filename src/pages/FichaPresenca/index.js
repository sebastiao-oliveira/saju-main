import React, { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import styles from './FichaPresenca.module.scss';
import { MembrosAPI, PresencaAPI } from '../../services/api';

const FichaPresenca = () => {
    const [members, setMembers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedMember, setSelectedMember] = useState(null);
    const [presenceHistory, setPresenceHistory] = useState([]);
    const [filterDate, setFilterDate] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const membrosData = await MembrosAPI.listar({ status: 'Ativo' });
                setMembers(membrosData);

                const presencaData = await PresencaAPI.listar();
                setPresenceHistory(presencaData);
            } catch (error) {
                console.error('Erro ao carregar dados:', error);
            }
        };
        fetchData();
    }, []);

    const handleSearch = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleSelectMember = (member) => {
        setSelectedMember(member);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedMember) {
            alert('Por favor, selecione um membro.');
            return;
        }

        const formData = new FormData(e.target);
        const selectedDate = formData.get('date');

        if (!selectedDate) {
            alert('Por favor, selecione uma data.');
            return;
        }

        const presenceData = {
            memberId: selectedMember._id || selectedMember.id,
            memberName: selectedMember.name,
            date: selectedDate,
            entryTime: `${selectedDate}T${formData.get('entryTime')}`,
            exitTime: `${selectedDate}T${formData.get('exitTime')}`,
        };

        try {
            await PresencaAPI.registrar(presenceData);
            const updated = await PresencaAPI.listar();
            setPresenceHistory(updated);
            alert('Presença registrada com sucesso!');
            setSelectedMember(null);
            e.target.reset();
        } catch (error) {
            alert('Erro ao registrar presença: ' + error.message);
        }
    };

    const handleDateFilterChange = (e) => {
        setFilterDate(e.target.value);
    };

    const filteredMembers = members.filter((member) =>
        member.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredPresenceHistory = presenceHistory.filter((presence) => {
        if (!filterDate) return true;
        return presence.date === filterDate; // Compare the stored date with the filter date
    });

    return (
        <>
            <Header />
            <main className={styles.containerMain}>
                <h3>Ficha de Presença</h3>
                <div>
                    <input
                        type="text"
                        placeholder="Pesquisar membro"
                        value={searchTerm}
                        onChange={handleSearch}
                        className={styles.searchInput}
                    />
                    <ul className={styles.memberList}>
                        {filteredMembers.map((member) => (
                            <li
                                key={member.id}
                                onClick={() => handleSelectMember(member)}
                                className={`${styles.memberItem} ${
                                    selectedMember?.id === member.id ? styles.selected : ''
                                }`}
                            >
                                {member.name}
                            </li>
                        ))}
                    </ul>
                </div>
                <form onSubmit={handleSubmit}>
                    <label>
                        Nome Selecionado:
                        <input
                            type="text"
                            value={selectedMember?.name || ''}
                            readOnly
                            className={styles.readOnlyInput}
                        />
                    </label>
                    <label>
                        Data:
                        <input type="date" name="date" required />
                    </label>
                    <label>
                        Horário de Entrada:
                        <input type="time" name="entryTime" required />
                    </label>
                    <label>
                        Horário de Saída:
                        <input type="time" name="exitTime" required />
                    </label>
                    <button type="submit" className={styles.saveButton}>Salvar</button>
                </form>
                <section className={styles.historySection}>
                    <h4>Histórico de Presenças</h4>
                    <div className={styles.filterDateContainer}>
                        <label htmlFor="filterDate">Filtrar por Data:</label>
                        <input
                            type="date"
                            id="filterDate"
                            value={filterDate}
                            onChange={handleDateFilterChange}
                            className={styles.filterDateInput}
                        />
                    </div>
                    <div className={styles.historyContainer}>
                        <table className={styles.historyTable}>
                            <thead>
                                <tr>
                                    <th>Nome</th>
                                    <th>Data</th>
                                    <th>Horário de Entrada</th>
                                    <th>Horário de Saída</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPresenceHistory.map((presence, index) => (
                                    <tr key={index}>
                                        <td>{presence.name}</td>
                                        <td>{presence.date}</td>
                                        <td>{presence.entryTime.split('T')[1]}</td>
                                        <td>{presence.exitTime.split('T')[1]}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
            <Footer />
        </>
    );
};

export default FichaPresenca;
