// src/services/api.js
// Serviço central de comunicação com o backend SAJUP

const BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ─── Helpers internos ────────────────────────────────────────────────────────

const getToken = () => sessionStorage.getItem('token');

const buildHeaders = (isFormData = false) => {
    const headers = {};
    const token = getToken();
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!isFormData) headers['Content-Type'] = 'application/json';
    return headers;
};

const handleResponse = async (response) => {
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        const message = data.message || `Erro ${response.status}`;
        throw new Error(message);
    }
    return data;
};

const request = async (method, path, body = null, isFormData = false) => {
    const options = {
        method,
        headers: buildHeaders(isFormData),
    };
    if (body) {
        options.body = isFormData ? body : JSON.stringify(body);
    }
    const response = await fetch(`${BASE_URL}${path}`, options);
    return handleResponse(response);
};

// ─── Auth ─────────────────────────────────────────────────────────────────────

const AuthAPI = {
    login: async ({ cpf, email, password }) => {
        const data = await request('POST', '/auth/login', { cpf, email, password });
        sessionStorage.setItem('token', data.token);
        sessionStorage.setItem('user', JSON.stringify(data.user));
        return data;
    },

    logout: () => {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
    },

    getUser: () => {
        const user = sessionStorage.getItem('user');
        return user ? JSON.parse(user) : null;
    },

    isAuthenticated: () => !!sessionStorage.getItem('token'),

    me: () => request('GET', '/auth/me'),

    recoverPassword: (email) => request('POST', '/auth/recover-password', { email }),

    resetPassword: (token, newPassword) =>
        request('POST', '/auth/reset-password', { token, newPassword }),
};

// ─── Membros ─────────────────────────────────────────────────────────────────

const MembrosAPI = {
    listar: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request('GET', `/membros${query ? '?' + query : ''}`);
    },
    buscarPorId: (id) => request('GET', `/membros/${id}`),
    criar: (data) => request('POST', '/membros', data),
    atualizar: (id, data) => request('PUT', `/membros/${id}`, data),
    desligar: (id) => request('DELETE', `/membros/${id}`),
};

// ─── Assistidos ──────────────────────────────────────────────────────────────

const AssistidosAPI = {
    listar: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request('GET', `/assistidos${query ? '?' + query : ''}`);
    },
    buscarPorId: (id) => request('GET', `/assistidos/${id}`),
    criar: (data) => request('POST', '/assistidos', data),
    atualizar: (id, data) => request('PUT', `/assistidos/${id}`, data),
    arquivar: (id) => request('DELETE', `/assistidos/${id}`),
};

// ─── Processos ───────────────────────────────────────────────────────────────

const ProcessosAPI = {
    listar: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request('GET', `/processos${query ? '?' + query : ''}`);
    },
    buscarPorId: (id) => request('GET', `/processos/${id}`),
    criar: (data) => request('POST', '/processos', data),
    atualizar: (id, data) => request('PUT', `/processos/${id}`, data),
    remover: (id) => request('DELETE', `/processos/${id}`),
    uploadDocumento: (processoId, file, name) => {
        const formData = new FormData();
        formData.append('file', file);
        if (name) formData.append('name', name);
        return request('POST', `/processos/${processoId}/documentos`, formData, true);
    },
    removerDocumento: (processoId, docId) =>
        request('DELETE', `/processos/${processoId}/documentos/${docId}`),
};

// ─── Plantões ────────────────────────────────────────────────────────────────

const PlantoesAPI = {
    listar: () => request('GET', '/plantoes'),
    buscarPorId: (id) => request('GET', `/plantoes/${id}`),
    criar: (data) => request('POST', '/plantoes', data),
    atualizar: (id, data) => request('PUT', `/plantoes/${id}`, data),
    desativar: (id) => request('DELETE', `/plantoes/${id}`),
    adicionarTriunvirato: (plantaoId, data) =>
        request('POST', `/plantoes/${plantaoId}/triunviratos`, data),
    atualizarTriunvirato: (plantaoId, triunviratoId, data) =>
        request('PUT', `/plantoes/${plantaoId}/triunviratos/${triunviratoId}`, data),
    removerTriunvirato: (plantaoId, triunviratoId) =>
        request('DELETE', `/plantoes/${plantaoId}/triunviratos/${triunviratoId}`),
};

// ─── Presença ────────────────────────────────────────────────────────────────

const PresencaAPI = {
    listar: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request('GET', `/presenca${query ? '?' + query : ''}`);
    },
    registrar: (data) => request('POST', '/presenca', data),
    remover: (id) => request('DELETE', `/presenca/${id}`),
};

// ─── Comissão ────────────────────────────────────────────────────────────────

const ComissaoAPI = {
    listar: () => request('GET', '/comissao'),
    buscar: (nome) => request('GET', `/comissao/${encodeURIComponent(nome)}`),
    enviarMensagem: (nome, text) =>
        request('POST', `/comissao/${encodeURIComponent(nome)}/mensagens`, { text }),
    removerMensagem: (nome, msgId) =>
        request('DELETE', `/comissao/${encodeURIComponent(nome)}/mensagens/${msgId}`),
};

// ─── Relatórios ──────────────────────────────────────────────────────────────

const BASE_URL_FULL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const RelatoriosAPI = {
    gerar: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return request('GET', `/relatorios${query ? '?' + query : ''}`);
    },
    exportarCSV: async (params = {}) => {
        const query = new URLSearchParams(params).toString();
        const response = await fetch(`${BASE_URL_FULL}/relatorios/csv${query ? '?' + query : ''}`, {
            headers: buildHeaders()
        });
        if (!response.ok) throw new Error('Erro ao exportar CSV');
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'relatorio-saju.csv';
        a.click();
        window.URL.revokeObjectURL(url);
    },
};

// ─── Exports ─────────────────────────────────────────────────────────────────

export {
    AuthAPI,
    MembrosAPI,
    AssistidosAPI,
    ProcessosAPI,
    PlantoesAPI,
    PresencaAPI,
    ComissaoAPI,
    RelatoriosAPI,
};

export default AuthAPI;
