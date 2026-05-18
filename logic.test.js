'use strict';

const {
  generateId,
  createTodo,
  addTodo,
  toggleTodo,
  deleteTodo,
  countRemaining,
  serializeTodos,
  deserializeTodos,
} = require('./logic');

// ---------------------------------------------------------------------------
// generateId
// ---------------------------------------------------------------------------
describe('generateId', () => {
  test('returns a non-empty string', () => {
    expect(typeof generateId()).toBe('string');
    expect(generateId().length).toBeGreaterThan(0);
  });

  test('returns unique values on successive calls', () => {
    const ids = new Set(Array.from({ length: 100 }, () => generateId()));
    expect(ids.size).toBe(100);
  });
});

// ---------------------------------------------------------------------------
// createTodo
// ---------------------------------------------------------------------------
describe('createTodo', () => {
  test('creates a todo with trimmed text and completed=false', () => {
    const todo = createTodo('  Buy milk  ');
    expect(todo).not.toBeNull();
    expect(todo.text).toBe('Buy milk');
    expect(todo.completed).toBe(false);
    expect(typeof todo.id).toBe('string');
  });

  test('returns null for empty string', () => {
    expect(createTodo('')).toBeNull();
  });

  test('returns null for whitespace-only string', () => {
    expect(createTodo('   ')).toBeNull();
  });

  test('returns null for undefined / null input', () => {
    expect(createTodo(null)).toBeNull();
    expect(createTodo(undefined)).toBeNull();
  });

  test('each call produces a unique id', () => {
    const a = createTodo('Task A');
    const b = createTodo('Task B');
    expect(a.id).not.toBe(b.id);
  });
});

// ---------------------------------------------------------------------------
// addTodo
// ---------------------------------------------------------------------------
describe('addTodo', () => {
  test('appends a new todo to an empty list', () => {
    const result = addTodo([], 'Walk the dog');
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('Walk the dog');
    expect(result[0].completed).toBe(false);
  });

  test('appends a new todo to an existing list', () => {
    const initial = addTodo([], 'First task');
    const result = addTodo(initial, 'Second task');
    expect(result).toHaveLength(2);
    expect(result[1].text).toBe('Second task');
  });

  test('returns original array unchanged when text is blank', () => {
    const initial = addTodo([], 'Existing');
    const result = addTodo(initial, '   ');
    expect(result).toBe(initial); // same reference
    expect(result).toHaveLength(1);
  });

  test('does not mutate the original array', () => {
    const original = [];
    const result = addTodo(original, 'New item');
    expect(original).toHaveLength(0);
    expect(result).toHaveLength(1);
  });
});

// ---------------------------------------------------------------------------
// toggleTodo
// ---------------------------------------------------------------------------
describe('toggleTodo', () => {
  let todos;
  beforeEach(() => {
    todos = addTodo(addTodo([], 'Task 1'), 'Task 2');
  });

  test('marks an incomplete todo as completed', () => {
    const id = todos[0].id;
    const result = toggleTodo(todos, id);
    expect(result[0].completed).toBe(true);
    expect(result[1].completed).toBe(false); // unaffected
  });

  test('marks a completed todo as incomplete', () => {
    const id = todos[0].id;
    const toggled = toggleTodo(todos, id);
    const unToggled = toggleTodo(toggled, id);
    expect(unToggled[0].completed).toBe(false);
  });

  test('does not affect other todos', () => {
    const id = todos[0].id;
    const result = toggleTodo(todos, id);
    expect(result[1].completed).toBe(false);
    expect(result[1].text).toBe('Task 2');
  });

  test('returns list unchanged when id does not exist', () => {
    const result = toggleTodo(todos, 'non-existent-id');
    result.forEach(t => expect(t.completed).toBe(false));
  });

  test('does not mutate the original array', () => {
    const id = todos[0].id;
    toggleTodo(todos, id);
    expect(todos[0].completed).toBe(false);
  });
});

// ---------------------------------------------------------------------------
// deleteTodo
// ---------------------------------------------------------------------------
describe('deleteTodo', () => {
  let todos;
  beforeEach(() => {
    todos = addTodo(addTodo(addTodo([], 'A'), 'B'), 'C');
  });

  test('removes the todo with the matching id', () => {
    const id = todos[1].id;
    const result = deleteTodo(todos, id);
    expect(result).toHaveLength(2);
    expect(result.find(t => t.id === id)).toBeUndefined();
  });

  test('preserves the order of remaining todos', () => {
    const id = todos[0].id;
    const result = deleteTodo(todos, id);
    expect(result[0].text).toBe('B');
    expect(result[1].text).toBe('C');
  });

  test('returns an empty array when the only item is deleted', () => {
    const single = addTodo([], 'Only task');
    const result = deleteTodo(single, single[0].id);
    expect(result).toHaveLength(0);
  });

  test('returns list unchanged when id does not exist', () => {
    const result = deleteTodo(todos, 'ghost-id');
    expect(result).toHaveLength(3);
  });

  test('does not mutate the original array', () => {
    const id = todos[0].id;
    deleteTodo(todos, id);
    expect(todos).toHaveLength(3);
  });
});

// ---------------------------------------------------------------------------
// countRemaining
// ---------------------------------------------------------------------------
describe('countRemaining', () => {
  test('returns 0 for an empty list', () => {
    expect(countRemaining([])).toBe(0);
  });

  test('counts all items when none are completed', () => {
    const todos = addTodo(addTodo([], 'A'), 'B');
    expect(countRemaining(todos)).toBe(2);
  });

  test('returns 0 when all items are completed', () => {
    let todos = addTodo(addTodo([], 'A'), 'B');
    todos = toggleTodo(todos, todos[0].id);
    todos = toggleTodo(todos, todos[1].id);
    expect(countRemaining(todos)).toBe(0);
  });

  test('counts only incomplete items', () => {
    let todos = addTodo(addTodo(addTodo([], 'A'), 'B'), 'C');
    todos = toggleTodo(todos, todos[0].id);
    expect(countRemaining(todos)).toBe(2);
  });
});

// ---------------------------------------------------------------------------
// serializeTodos / deserializeTodos
// ---------------------------------------------------------------------------
describe('serializeTodos', () => {
  test('produces a valid JSON string', () => {
    const todos = addTodo([], 'Test');
    const json = serializeTodos(todos);
    expect(typeof json).toBe('string');
    expect(() => JSON.parse(json)).not.toThrow();
  });

  test('serialises an empty array', () => {
    expect(serializeTodos([])).toBe('[]');
  });
});

describe('deserializeTodos', () => {
  test('round-trips todos through serialize/deserialize', () => {
    const todos = addTodo(addTodo([], 'First'), 'Second');
    const json = serializeTodos(todos);
    const result = deserializeTodos(json);
    expect(result).toHaveLength(2);
    expect(result[0].text).toBe('First');
    expect(result[1].text).toBe('Second');
  });

  test('returns empty array for null input', () => {
    expect(deserializeTodos(null)).toEqual([]);
  });

  test('returns empty array for undefined input', () => {
    expect(deserializeTodos(undefined)).toEqual([]);
  });

  test('returns empty array for invalid JSON', () => {
    expect(deserializeTodos('not-json{{')).toEqual([]);
  });

  test('returns empty array when parsed value is not an array', () => {
    expect(deserializeTodos(JSON.stringify({ foo: 'bar' }))).toEqual([]);
  });

  test('returns empty array for an empty string', () => {
    expect(deserializeTodos('')).toEqual([]);
  });
});
