import React, { useState, useEffect, useRef } from 'react';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import styles from './Comissao.module.scss';
import { ComissaoAPI } from '../../services/api';

const Comissao = () => {
    const [currentComissao, setCurrentComissao] = useState('Arquivo');
    const [newMessage, setNewMessage] = useState('');
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const chatBoxRef = useRef(null);

    const fetchMensagens = async (nome) => {
        try {
            setLoading(true);
            const data = await ComissaoAPI.buscar(nome);
            setMessages(data.mensagens || []);
        } catch (error) {
            console.error('Erro ao buscar mensagens:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMensagens(currentComissao); }, [currentComissao]);

    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            await ComissaoAPI.enviarMensagem(currentComissao, newMessage);
            setNewMessage('');
            await fetchMensagens(currentComissao);
        } catch (error) {
            alert('Erro ao enviar mensagem: ' + error.message);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleString('pt-BR', {
            day: '2-digit', month: '2-digit', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
        });
    };

    const comissoes = [
        'Arquivo', 'Capacitação', 'Certificados', 'Colaboração',
        'Comunicação', 'Estrutura', 'Finanças', 'Formação', 'Software'
    ];

    return (
        <>
            <Header />
            <main className={styles.containerMain}>
                <h2>{currentComissao}</h2>
                <div className={styles.container}>
                    <aside className={styles.sidebar}>
                        <ul>
                            {comissoes.map((comissao) => (
                                <li
                                    key={comissao}
                                    className={currentComissao === comissao ? styles.active : ''}
                                    onClick={() => setCurrentComissao(comissao)}
                                >
                                    {comissao}
                                </li>
                            ))}
                        </ul>
                    </aside>

                    <section className={styles.chatContainer}>
                        <h3>Discussões</h3>
                        <div className={styles.chatBox} ref={chatBoxRef}>
                            {loading && <p style={{ textAlign: 'center' }}>Carregando...</p>}
                            {!loading && messages.length === 0 && (
                                <p style={{ textAlign: 'center', color: '#888' }}>Nenhuma mensagem ainda.</p>
                            )}
                            {messages.map((msg) => (
                                <div key={msg._id} className={styles.message}>
                                    <div className={styles.messageHeader}>
                                        <strong>{msg.author}</strong>
                                        <span>{formatDate(msg.timestamp)}</span>
                                    </div>
                                    <p>{msg.text}</p>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleSendMessage} className={styles.messageForm}>
                            <input
                                type="text"
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                placeholder="Digite sua mensagem..."
                                className={styles.inputMessage}
                            />
                            <button type="submit" className={styles.sendButton}>
                                Enviar
                            </button>
                        </form>
                    </section>

                    <aside className={styles.membersList}>
                        <h3>{currentComissao}</h3>
                        <ul>
                            <li>Nome Sobrenome</li>
                            <li>Nome Sobrenome</li>
                        </ul>
                        <button className={styles.addMemberBtn}>Adicionar membro</button>
                    </aside>
                </div>
            </main>
            <Footer />
        </>
    );
};

export default Comissao;
