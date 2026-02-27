/**
 * Модуль для работы с Web Storage (LocalStorage и SessionStorage)
 */

const STORAGE_KEYS = {
    TASKS: 'todo_app_tasks',
    FILTER: 'todo_app_current_filter'
};

/**
 * Загрузка задач из LocalStorage
 * @returns {Array}
 */
export const loadTasks = () => {
    const saved = localStorage.getItem(STORAGE_KEYS.TASKS);
    try {
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        console.error('Error parsing LocalStorage:', e);
        return [];
    }
};

/**
 * Сохранение задач в LocalStorage
 * @param {Array} tasks 
 */
export const saveTasks = (tasks) => {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
};

/**
 * Загрузка последнего использованного фильтра из SessionStorage
 * @returns {string}
 */
export const loadFilter = () => {
    return sessionStorage.getItem(STORAGE_KEYS.FILTER) || 'all';
};

/**
 * Сохранение текущего фильтра в SessionStorage
 * @param {string} filter 
 */
export const saveFilter = (filter) => {
    sessionStorage.setItem(STORAGE_KEYS.FILTER, filter);
};
