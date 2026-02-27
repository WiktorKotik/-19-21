/**
 * Модуль управления состоянием списка задач (Business Logic)
 */

// Приватная переменная состояния (инкапсуляция)
let tasks = [];

/**
 * Инициализация списка задач начальными данными
 * @param {Array} initialTasks 
 */
export const initializeTasks = (initialTasks) => {
    tasks = [...initialTasks];
};

/**
 * Получение текущего массива задач
 * @returns {Array}
 */
export const getTasks = () => tasks;

/**
 * Добавление новой задачи
 * @param {string} text 
 * @param {string} priority 
 * @returns {Object} Созданная задача
 */
export const addTask = (text, priority = 'medium') => {
    const newTask = {
        id: Date.now(), // Уникальный локальный ID
        text: text.trim(),
        completed: false,
        priority: priority,
        createdAt: new Date().toISOString()
    };
    tasks.push(newTask);
    return newTask;
};

/**
 * Обновление приоритета существующей задачи
 * @param {number|string} id 
 * @param {string} newPriority 
 */
export const updatePriority = (id, newPriority) => {
    const task = tasks.find(t => String(t.id) === String(id));
    if (task) {
        task.priority = newPriority;
    }
};

/**
 * Переключение статуса выполнения
 * @param {number|string} id 
 */
export const toggleTask = (id) => {
    const task = tasks.find(t => String(t.id) === String(id));
    if (task) {
        task.completed = !task.completed;
    }
};

/**
 * Удаление задачи по ID
 * @param {number|string} id 
 */
export const removeTask = (id) => {
    tasks = tasks.filter(t => String(t.id) !== String(id));
};

/**
 * Массовое удаление выполненных задач
 */
export const clearCompleted = () => {
    tasks = tasks.filter(t => !t.completed);
};

/**
 * Получение отфильтрованного списка
 * @param {string} filter 'all', 'active', 'completed'
 * @returns {Array}
 */
export const getFilteredTasks = (filter) => {
    switch (filter) {
        case 'active':
            return tasks.filter(t => !t.completed);
        case 'completed':
            return tasks.filter(t => t.completed);
        default:
            return tasks;
    }
};
