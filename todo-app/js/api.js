/**
 * Модуль для взаимодействия с внешним API (JSONPlaceholder)
 */

const API_URL = 'https://jsonplaceholder.typicode.com/todos';

/**
 * Получение списка задач с сервера (ограничение 10 штук)
 * @returns {Promise<Array>}
 */
export async function fetchTasks() {
    try {
        const response = await fetch(`${API_URL}?_limit=10`);
        if (!response.ok) throw new Error('Ошибка при получении данных с сервера');
        return await response.json();
    } catch (error) {
        console.error('API Fetch Error:', error);
        throw error;
    }
}

/**
 * Имитация создания новой задачи на сервере
 * @param {string} title 
 * @returns {Promise<Object>}
 */
export async function createTask(title) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            body: JSON.stringify({
                title: title,
                completed: false,
                userId: 1
            }),
            headers: {
                'Content-type': 'application/json; charset=UTF-8',
            },
        });
        if (!response.ok) throw new Error('Ошибка при создании задачи на сервере');
        return await response.json();
    } catch (error) {
        console.error('API Post Error:', error);
        throw error;
    }
}

/**
 * Частичное обновление задачи на сервере
 * @param {number|string} id 
 * @param {Object} updates 
 */
export async function updateTask(id, updates) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PATCH',
            body: JSON.stringify(updates),
            headers: {
                'Content-type': 'application/json; charset=UTF-8',
            },
        });
        if (!response.ok) throw new Error('Ошибка при обновлении на сервере');
        return await response.json();
    } catch (error) {
        // Мы игнорируем ошибки для 404 (новые задачи, которых нет в БД JSONPlaceholder)
        console.warn('API Patch Warning (Normal for new items):', error.message);
    }
}

/**
 * Удаление задачи с сервера
 * @param {number|string} id 
 */
export async function deleteTask(id) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE',
        });
        if (!response.ok) throw new Error('Ошибка при удалении на сервере');
    } catch (error) {
        console.warn('API Delete Warning (Normal for new items):', error.message);
    }
}
