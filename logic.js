'use strict';

/**
 * Create a new todo object from a text string.
 * Returns null if the text is empty or whitespace-only.
 * @param {string} text
 * @param {string} [id] - optional id override (useful for testing)
 * @returns {{ id: string, text: string, completed: boolean } | null}
 */
function createTodo(text, id) {
  const trimmed = (text || '').trim();
  if (!trimmed) return null;
  return {
    id: id !== undefined ? id : Date.now().toString(),
    text: trimmed,
    completed: false
  };
}

/**
 * Add a new todo to the list.
 * Returns the original array unchanged if text is empty.
 * @param {Array} todos
 * @param {string} text
 * @returns {Array}
 */
function addTodo(todos, text) {
  const todo = createTodo(text);
  if (!todo) return todos;
  return [...todos, todo];
}

/**
 * Toggle the completed state of a todo by id.
 * Returns the original array if the id is not found.
 * @param {Array} todos
 * @param {string} id
 * @returns {Array}
 */
function toggleTodo(todos, id) {
  return todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
}

/**
 * Remove a todo by id.
 * Returns the original array if the id is not found.
 * @param {Array} todos
 * @param {string} id
 * @returns {Array}
 */
function deleteTodo(todos, id) {
  return todos.filter(t => t.id !== id);
}

/**
 * Count the number of incomplete todos.
 * @param {Array} todos
 * @returns {number}
 */
function countRemaining(todos) {
  return todos.filter(t => !t.completed).length;
}

/**
 * Remove all completed todos from the list.
 * @param {Array} todos
 * @returns {Array}
 */
function clearCompleted(todos) {
  return todos.filter(t => !t.completed);
}

/**
 * Serialize todos to a JSON string for storage.
 * @param {Array} todos
 * @returns {string}
 */
function serializeTodos(todos) {
  return JSON.stringify(todos);
}

/**
 * Deserialize todos from a JSON string.
 * Returns an empty array on any error or if input is null/undefined.
 * @param {string|null} raw
 * @returns {Array}
 */
function deserializeTodos(raw) {
  try {
    if (raw === null || raw === undefined) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

module.exports = {
  createTodo,
  addTodo,
  toggleTodo,
  deleteTodo,
  countRemaining,
  clearCompleted,
  serializeTodos,
  deserializeTodos
};
