const API = {
    base: '/api',
    token: localStorage.getItem('token'),

    headers() {
        const h = { 'Content-Type': 'application/json' };
        if (this.token) h['Authorization'] = `Bearer ${this.token}`;
        return h;
    },

    setToken(token) {
        this.token = token;
        if (token) localStorage.setItem('token', token);
        else localStorage.removeItem('token');
    },

    async request(method, path, body) {
        const opts = { method, headers: this.headers() };
        if (body) opts.body = JSON.stringify(body);
        const resp = await fetch(this.base + path, opts);
        if (resp.status === 401) { this.setToken(null); location.reload(); return; }
        if (resp.status === 204) return null;
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Request failed');
        return data;
    },

    register(email, password, name) { return this.request('POST', '/auth/register', { email, password, name }); },
    login(email, password) { return this.request('POST', '/auth/login', { email, password }); },
    getProjects() { return this.request('GET', '/projects'); },
    createProject(name, description) { return this.request('POST', '/projects', { name, description }); },
    deleteProject(id) { return this.request('DELETE', `/projects/${id}`); },
    getTasks(projectId) { return this.request('GET', `/tasks?project_id=${projectId}`); },
    createTask(data) { return this.request('POST', '/tasks', data); },
    updateTask(id, data) { return this.request('PUT', `/tasks/${id}`, data); },
    deleteTask(id) { return this.request('DELETE', `/tasks/${id}`); },
};
