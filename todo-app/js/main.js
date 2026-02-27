/**
 * Основной модуль приложения. Оркестрация событий и UI.
 */
import * as api from './api.js';
import * as taskManager from './tasks.js';
import * as storage from './storage.js';

// --- Инициализация переменных ---
let currentFilter = storage.loadFilter();

// DOM Элементы
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const prioritySelect = document.getElementById('priority-select');
const todoList = document.getElementById('todo-list');
const filtersContainer = document.getElementById('filters-container');
const loadServerBtn = document.getElementById('load-server-btn');
const clearCompletedBtn = document.getElementById('clear-completed-btn');
const totalCountEl = document.getElementById('total-count');
const completedCountEl = document.getElementById('completed-count');

// --- Функционал ---

/**
 * Сохраняет состояние и перерисовывает интерфейс
 */
const saveAndRender = () => {
    const tasks = taskManager.getTasks();
    storage.saveTasks(tasks);
    renderTasks();
};

/**
 * Отрисовка списка задач с учетом фильтров
 */
const renderTasks = () => {
    const filteredTasks = taskManager.getFilteredTasks(currentFilter);
    const allTasks = taskManager.getTasks();
    
    // Очистка контейнера
    todoList.innerHTML = '';

    // Маппинг цветов для приоритетов
    const priorityColors = {
        low: 'bg-green-500',
        medium: 'bg-yellow-500',
        high: 'bg-red-500'
    };

    filteredTasks.forEach(task => {
        const li = document.createElement('li');
        li.dataset.id = task.id;
        li.className = `task-item flex items-center p-4 bg-white hover:bg-gray-50 transition-colors group`;
        
        const priorityColor = priorityColors[task.priority] || 'bg-gray-400';

        li.innerHTML = `
            <div class="flex items-center flex-grow">
                <input type="checkbox" ${task.completed ? 'checked' : ''} 
                    class="task-checkbox w-5 h-5 text-blue-600 rounded focus:ring-blue-500 cursor-pointer">
                <div class="ml-4 flex-grow">
                    <span class="task-text text-gray-800 font-medium ${task.completed ? 'completed-task' : ''}">
                        ${task.text}
                    </span>
                    <div class="flex items-center mt-1">
                        <span class="w-3 h-3 rounded-full ${priorityColor} mr-2"></span>
                        <span class="text-xs text-gray-500 uppercase tracking-tighter">${task.priority}</span>
                    </div>
                </div>
            </div>
            <button class="delete-btn opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-2">
                <i class="fas fa-trash-alt"></i>
            </button>
        `;

        // Обработка двойного клика для смены приоритета
        li.addEventListener('dblclick', (e) => {
            if (e.target.closest('.delete-btn') || e.target.closest('input')) return;
            startPriorityEdit(task, li);
        });

        todoList.appendChild(li);
    });

    // Обновление статистики
    totalCountEl.textContent = allTasks.length;
    completedCountEl.textContent = allTasks.filter(t => t.completed).length;
    
    // Обновление активной кнопки фильтра
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === currentFilter);
    });
};

/**
 * Логика редактирования приоритета через выпадающий список
 */
const startPriorityEdit = (task, liElement) => {
    const textContainer = liElement.querySelector('.task-text');
    
    const select = document.createElement('select');
    select.className = "ml-2 px-2 py-1 text-xs border rounded bg-white focus:outline-none focus:ring-1 focus:ring-blue-500";
    
    ['low', 'medium', 'high'].forEach(p => {
        const opt = document.createElement('option');
        opt.value = p;
        opt.textContent = p.toUpperCase();
        if (task.priority === p) opt.selected = true;
        select.appendChild(opt);
    });

    const finishEdit = async () => {
        const newPriority = select.value;
        if (newPriority !== task.priority) {
            taskManager.updatePriority(task.id, newPriority);
            saveAndRender();
        } else {
            select.remove();
        }
    };

    select.addEventListener('change', finishEdit);
    select.addEventListener('blur', finishEdit);
    
    textContainer.insertAdjacentElement('afterend', select);
    select.focus();
};

// --- Обработчики событий (Делегирование) ---

// Делегирование для списка задач (Чекбоксы и Удаление)
todoList.addEventListener('change', async (e) => {
    if (e.target.classList.contains('task-checkbox')) {
        const id = e.target.closest('li').dataset.id;
        taskManager.toggleTask(id);
        
        // Синхронизация с сервером
        const task = taskManager.getTasks().find(t => String(t.id) === String(id));
        if (task && String(id).startsWith('server-')) {
            const serverId = id.replace('server-', '');
            await api.updateTask(serverId, { completed: task.completed });
        }
        
        saveAndRender();
    }
});

todoList.addEventListener('click', async (e) => {
    const deleteBtn = e.target.closest('.delete-btn');
    if (deleteBtn) {
        const id = deleteBtn.closest('li').dataset.id;
        
        if (confirm('Вы действительно хотите удалить эту задачу?')) {
            taskManager.removeTask(id);
            
            // Если задача с сервера
            if (String(id).startsWith('server-')) {
                const serverId = id.replace('server-', '');
                await api.deleteTask(serverId);
            }
            
            saveAndRender();
        }
    }
});

// Добавление новой задачи
todoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = todoInput.value.trim();
    const priority = prioritySelect.value;
    
    if (!text) return;

    // Локальное добавление
    taskManager.addTask(text, priority);
    
    // Имитация отправки на сервер
    try {
        await api.createTask(text);
    } catch (err) {
        console.error("Failed to sync with server", err);
    }

    todoInput.value = '';
    prioritySelect.value = 'medium';
    saveAndRender();
});

// Фильтрация
filtersContainer.addEventListener('click', (e) => {
    const filter = e.target.dataset.filter;
    if (filter) {
        currentFilter = filter;
        storage.saveFilter(filter);
        renderTasks();
    }
});

// Загрузка с сервера
loadServerBtn.addEventListener('click', async () => {
    try {
        loadServerBtn.disabled = true;
        const originalHtml = loadServerBtn.innerHTML;
        loadServerBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i> Загрузка...';

        const serverTasks = await api.fetchTasks();
        const currentTasks = taskManager.getTasks();
        
        // Предотвращение дубликатов по названию
        const existingTitles = new Set(currentTasks.map(t => t.text.toLowerCase()));
        
        let addedCount = 0;
        serverTasks.forEach(st => {
            if (!existingTitles.has(st.title.toLowerCase())) {
                const newTask = taskManager.addTask(st.title, 'medium');
                // Меняем ID на серверный префикс
                newTask.id = `server-${st.id}`;
                newTask.completed = st.completed;
                addedCount++;
            }
        });

        alert(`Загружено задач: ${addedCount}`);
        saveAndRender();
        
        loadServerBtn.innerHTML = originalHtml;
        loadServerBtn.disabled = false;
    } catch (err) {
        alert('Не удалось загрузить данные с сервера');
        loadServerBtn.disabled = false;
    }
});

// Очистка выполненных
clearCompletedBtn.addEventListener('click', () => {
    if (confirm('Удалить все выполненные задачи?')) {
        taskManager.clearCompleted();
        saveAndRender();
    }
});

// --- Старт приложения ---
const init = () => {
    const savedTasks = storage.loadTasks();
    taskManager.initializeTasks(savedTasks);
    renderTasks();
};

init();
