const App = {
    user: null,

    init() {
        Auth.init();
        Board.initDragDrop();
        Board.initModal();
        this.initProjectModal();

        if (API.token) {
            this.showMain({ name: 'User' });
        }
    },

    async showMain(user) {
        this.user = user;
        document.getElementById('auth-screen').hidden = true;
        document.getElementById('main-app').hidden = false;
        await this.loadProjects();

        document.getElementById('logout-btn').addEventListener('click', () => {
            API.setToken(null);
            location.reload();
        });
    },

    async loadProjects() {
        const projects = await API.getProjects();
        const list = document.getElementById('project-list');
        list.innerHTML = '';

        for (const project of projects) {
            const li = document.createElement('li');
            li.textContent = project.name;
            li.dataset.projectId = project.id;

            const count = document.createElement('span');
            count.className = 'task-count';
            count.textContent = project.task_count || 0;
            li.appendChild(count);

            li.addEventListener('click', () => {
                list.querySelectorAll('li').forEach(l => l.classList.remove('active'));
                li.classList.add('active');
                Board.loadProject(project);
            });
            list.appendChild(li);
        }

        if (projects.length > 0) {
            list.firstChild.click();
        }
    },

    initProjectModal() {
        const modal = document.getElementById('project-modal');
        document.getElementById('add-project-btn').addEventListener('click', () => { modal.hidden = false; });
        document.getElementById('project-modal-close').addEventListener('click', () => { modal.hidden = true; });
        modal.addEventListener('click', (e) => { if (e.target.classList.contains('modal-overlay')) modal.hidden = true; });

        document.getElementById('project-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('project-name').value;
            const desc = document.getElementById('project-desc').value;
            await API.createProject(name, desc);
            modal.hidden = true;
            document.getElementById('project-form').reset();
            await this.loadProjects();
        });
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
