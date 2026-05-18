'use strict';

/**
 * Generate a unique ID for a todo item.
 * @returns {string}
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

/**
 * Create a new todo object from text.
 * Returns null if text is blank.
 * @param {string} text
 * @returns {{id: string, text: string, completed: boolean}|null}
 */
function createTodo(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) return null;
  return { id: generateId(), text: trimmed, completed: false };
}

/**
 * Add a new todo to the list.
 * Returns the original array unchanged if text is blank.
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
 * @param {Array} todos
 * @param {string} id
 * @returns {Array}
 */
function toggleTodo(todos, id) {
  return todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
}

/**
 * Delete a todo by id.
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
 * Serialize todos array to a JSON string for storage.
 * @param {Array} todos
 * @returns {string}
 */
function serializeTodos(todos) {
  return JSON.stringify(todos);
}

/**
 * Deserialize a JSON string back to a todos array.
 * Returns an empty array on failure.
 * @param {string|null} raw
 * @returns {Array}
 */
function deserializeTodos(raw) {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

module.exports = {
  generateId,
  createTodo,
  addTodo,
  toggleTodo,
  deleteTodo,
  countRemaining,
  serializeTodos,
  deserializeTodos,
};
