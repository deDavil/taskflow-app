const Board = {
    currentProject: null,
    tasks: [],

    async loadProject(project) {
        this.currentProject = project;
        document.getElementById('project-title').textContent = project.name;
        document.getElementById('add-task-btn').hidden = false;
        await this.refresh();
    },

    async refresh() {
        if (!this.currentProject) return;
        this.tasks = await API.getTasks(this.currentProject.id);
        this.render();
    },

    render() {
        const columns = { todo: [], in_progress: [], done: [] };
        for (const task of this.tasks) {
            if (columns[task.status]) columns[task.status].push(task);
        }

        for (const [status, tasks] of Object.entries(columns)) {
            const col = document.getElementById(`col-${status}`);
            const count = document.getElementById(`count-${status}`);
            count.textContent = tasks.length;
            col.innerHTML = '';

            for (const task of tasks.sort((a, b) => a.position - b.position)) {
                col.appendChild(this.createCard(task));
            }
        }
    },

    createCard(task) {
        const card = document.createElement('div');
        card.className = 'task-card';
        card.draggable = true;
        card.dataset.taskId = task.id;

        let meta = `<span class="task-card__badge badge-${task.priority}">${task.priority}</span>`;
        if (task.due_date) meta += `<span class="task-card__due">${task.due_date}</span>`;

        card.innerHTML = `
            <div class="task-card__title">${this.escape(task.title)}</div>
            ${task.description ? `<div class="task-card__desc">${this.escape(task.description)}</div>` : ''}
            <div class="task-card__meta">${meta}</div>
        `;

        card.addEventListener('click', () => this.openTaskModal(task));
        card.addEventListener('dragstart', (e) => {
            card.classList.add('dragging');
            e.dataTransfer.setData('text/plain', task.id);
        });
        card.addEventListener('dragend', () => card.classList.remove('dragging'));

        return card;
    },

    initDragDrop() {
        document.querySelectorAll('.column-cards').forEach(col => {
            col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('drag-over'); });
            col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
            col.addEventListener('drop', async (e) => {
                e.preventDefault();
                col.classList.remove('drag-over');
                const taskId = e.dataTransfer.getData('text/plain');
                const newStatus = col.id.replace('col-', '');
                await API.updateTask(taskId, { status: newStatus });
                await this.refresh();
            });
        });
    },

    openTaskModal(task = null) {
        const modal = document.getElementById('task-modal');
        document.getElementById('modal-title').textContent = task ? 'Edit Task' : 'New Task';
        document.getElementById('task-id').value = task ? task.id : '';
        document.getElementById('task-title').value = task ? task.title : '';
        document.getElementById('task-desc').value = task ? task.description : '';
        document.getElementById('task-priority').value = task ? task.priority : 'medium';
        document.getElementById('task-due').value = task ? (task.due_date || '') : '';
        document.getElementById('task-status').value = task ? task.status : 'todo';
        document.getElementById('task-delete-btn').hidden = !task;
        modal.hidden = false;
    },

    initModal() {
        document.getElementById('modal-close').addEventListener('click', () => {
            document.getElementById('task-modal').hidden = true;
        });
        document.getElementById('task-modal').addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-overlay')) document.getElementById('task-modal').hidden = true;
        });

        document.getElementById('task-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('task-id').value;
            const data = {
                title: document.getElementById('task-title').value,
                description: document.getElementById('task-desc').value,
                priority: document.getElementById('task-priority').value,
                due_date: document.getElementById('task-due').value || null,
                status: document.getElementById('task-status').value,
                project_id: this.currentProject.id,
            };

            if (id) await API.updateTask(id, data);
            else await API.createTask(data);

            document.getElementById('task-modal').hidden = true;
            await this.refresh();
        });

        document.getElementById('task-delete-btn').addEventListener('click', async () => {
            const id = document.getElementById('task-id').value;
            if (id && confirm('Delete this task?')) {
                await API.deleteTask(id);
                document.getElementById('task-modal').hidden = true;
                await this.refresh();
            }
        });

        document.getElementById('add-task-btn').addEventListener('click', () => this.openTaskModal());
    },

    escape(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }
};
