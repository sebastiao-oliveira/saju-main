import { useState } from 'react'
import { InputMask } from 'primereact/inputmask';
import styles from './Login.module.scss'
import Footer from '../../components/Footer'
import logoVermelho from '../../assets/logo saju vermelha 1.png'
import logoBranco from '../../assets/logo saju branca 2.svg'
import { Link, useNavigate } from 'react-router-dom'
import escritorioImg from '../../assets/escritorio.jpeg'
import { AuthAPI } from '../../services/api';

const Login = () => {
    const [infoLogin, setInfoLogin] = useState(true)
    const [cpf, setCpf] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg('');
        setInfoLogin(true);

        try {
            await AuthAPI.login({ cpf, email, password });
            navigate('/home');
        } catch (error) {
            setInfoLogin(false);
            setErrorMsg(error.message || 'Credenciais inválidas.');
        } finally {
            setLoading(false);
        }
    };

    return(
        <>
            <header className={styles.headerLogin}>
                <img src={logoBranco} alt='logo-img-small'/>
            </header>
            <main className={styles.containerLogin}>
                <div className={styles.formContainer}>
                <h4>Acesse sua conta</h4>
                    <img src={logoVermelho} alt='logo-img-large'/>
                    <form onSubmit={handleSubmit}>
                        <InputMask
                            mask='999.999.999-99'
                            placeholder='CPF'
                            type='text'
                            value={cpf}
                            onChange={(e) => setCpf(e.target.value)}
                        />
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Email"
                        />
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Senha"
                            required
                        />
                        {!infoLogin && (<span>{errorMsg || 'Credenciais inválidas.'}</span>)}
                        <button type="submit" disabled={loading}>
                            {loading ? 'Entrando...' : 'Entrar'}
                        </button>
                        <Link to="/recuperar-senha">Esqueci minha senha</Link>
                    </form>
                </div>
                <img src={escritorioImg} alt='img-login'/>
            </main>
            <Footer/>
        </>
    )
}
export default Login