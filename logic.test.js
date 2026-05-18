'use strict';

const {
  createTodo,
  addTodo,
  toggleTodo,
  deleteTodo,
  countRemaining,
  clearCompleted,
  serializeTodos,
  deserializeTodos
} = require('./logic');

/* ---- helpers ---- */
function makeTodo(id, text, completed = false) {
  return { id, text, completed };
}

/* ================================================================
   createTodo
   ================================================================ */
describe('createTodo', () => {
  test('returns an object with id, text, and completed=false', () => {
    const todo = createTodo('Buy milk', '1');
    expect(todo).toEqual({ id: '1', text: 'Buy milk', completed: false });
  });

  test('trims leading/trailing whitespace from text', () => {
    const todo = createTodo('  Walk the dog  ', '2');
    expect(todo.text).toBe('Walk the dog');
  });

  test('returns null for empty string', () => {
    expect(createTodo('')).toBeNull();
  });

  test('returns null for whitespace-only string', () => {
    expect(createTodo('   ')).toBeNull();
  });

  test('returns null for undefined input', () => {
    expect(createTodo(undefined)).toBeNull();
  });

  test('generates a string id when no id override provided', () => {
    const todo = createTodo('Test');
    expect(typeof todo.id).toBe('string');
    expect(todo.id.length).toBeGreaterThan(0);
  });
});

/* ================================================================
   addTodo
   ================================================================ */
describe('addTodo', () => {
  test('adds a new todo to an empty list', () => {
    const result = addTodo([], 'First task');
    expect(result).toHaveLength(1);
    expect(result[0].text).toBe('First task');
    expect(result[0].completed).toBe(false);
  });

  test('appends a todo to an existing list', () => {
    const initial = [makeTodo('1', 'Existing')];
    const result = addTodo(initial, 'New task');
    expect(result).toHaveLength(2);
    expect(result[1].text).toBe('New task');
  });

  test('does NOT mutate the original array', () => {
    const initial = [makeTodo('1', 'Keep me')];
    addTodo(initial, 'Extra');
    expect(initial).toHaveLength(1);
  });

  test('returns the same array reference when text is empty', () => {
    const initial = [makeTodo('1', 'Keep me')];
    const result = addTodo(initial, '');
    expect(result).toBe(initial);
  });

  test('returns the same array reference when text is whitespace', () => {
    const initial = [];
    const result = addTodo(initial, '   ');
    expect(result).toBe(initial);
  });
});

/* ================================================================
   toggleTodo
   ================================================================ */
describe('toggleTodo', () => {
  test('marks an incomplete todo as completed', () => {
    const todos = [makeTodo('1', 'Task', false)];
    const result = toggleTodo(todos, '1');
    expect(result[0].completed).toBe(true);
  });

  test('marks a completed todo as incomplete', () => {
    const todos = [makeTodo('1', 'Task', true)];
    const result = toggleTodo(todos, '1');
    expect(result[0].completed).toBe(false);
  });

  test('only toggles the targeted todo', () => {
    const todos = [
      makeTodo('1', 'First', false),
      makeTodo('2', 'Second', false)
    ];
    const result = toggleTodo(todos, '1');
    expect(result[0].completed).toBe(true);
    expect(result[1].completed).toBe(false);
  });

  test('does NOT mutate the original array', () => {
    const todos = [makeTodo('1', 'Task', false)];
    toggleTodo(todos, '1');
    expect(todos[0].completed).toBe(false);
  });

  test('returns list unchanged when id not found', () => {
    const todos = [makeTodo('1', 'Task', false)];
    const result = toggleTodo(todos, '999');
    expect(result[0].completed).toBe(false);
  });
});

/* ================================================================
   deleteTodo
   ================================================================ */
describe('deleteTodo', () => {
  test('removes the todo with the given id', () => {
    const todos = [makeTodo('1', 'A'), makeTodo('2', 'B')];
    const result = deleteTodo(todos, '1');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  test('returns empty array when last todo is deleted', () => {
    const todos = [makeTodo('1', 'Only one')];
    const result = deleteTodo(todos, '1');
    expect(result).toHaveLength(0);
  });

  test('does NOT mutate the original array', () => {
    const todos = [makeTodo('1', 'Task')];
    deleteTodo(todos, '1');
    expect(todos).toHaveLength(1);
  });

  test('returns the same items when id not found', () => {
    const todos = [makeTodo('1', 'Task')];
    const result = deleteTodo(todos, '999');
    expect(result).toHaveLength(1);
  });
});

/* ================================================================
   countRemaining
   ================================================================ */
describe('countRemaining', () => {
  test('returns 0 for an empty list', () => {
    expect(countRemaining([])).toBe(0);
  });

  test('counts only incomplete todos', () => {
    const todos = [
      makeTodo('1', 'A', false),
      makeTodo('2', 'B', true),
      makeTodo('3', 'C', false)
    ];
    expect(countRemaining(todos)).toBe(2);
  });

  test('returns 0 when all todos are completed', () => {
    const todos = [makeTodo('1', 'A', true), makeTodo('2', 'B', true)];
    expect(countRemaining(todos)).toBe(0);
  });

  test('returns total count when none are completed', () => {
    const todos = [makeTodo('1', 'A'), makeTodo('2', 'B'), makeTodo('3', 'C')];
    expect(countRemaining(todos)).toBe(3);
  });
});

/* ================================================================
   clearCompleted
   ================================================================ */
describe('clearCompleted', () => {
  test('removes completed todos and keeps incomplete ones', () => {
    const todos = [
      makeTodo('1', 'Keep', false),
      makeTodo('2', 'Remove', true),
      makeTodo('3', 'Keep too', false)
    ];
    const result = clearCompleted(todos);
    expect(result).toHaveLength(2);
    expect(result.map(t => t.id)).toEqual(['1', '3']);
  });

  test('returns empty array when all are completed', () => {
    const todos = [makeTodo('1', 'A', true), makeTodo('2', 'B', true)];
    expect(clearCompleted(todos)).toHaveLength(0);
  });

  test('returns the same items when none are completed', () => {
    const todos = [makeTodo('1', 'A', false), makeTodo('2', 'B', false)];
    const result = clearCompleted(todos);
    expect(result).toHaveLength(2);
  });

  test('does NOT mutate the original array', () => {
    const todos = [makeTodo('1', 'A', true)];
    clearCompleted(todos);
    expect(todos).toHaveLength(1);
  });
});

/* ================================================================
   serializeTodos / deserializeTodos
   ================================================================ */
describe('serializeTodos', () => {
  test('serializes an array of todos to a JSON string', () => {
    const todos = [makeTodo('1', 'Hello', false)];
    const result = serializeTodos(todos);
    expect(typeof result).toBe('string');
    expect(JSON.parse(result)).toEqual(todos);
  });

  test('serializes an empty array', () => {
    expect(serializeTodos([])).toBe('[]');
  });
});

describe('deserializeTodos', () => {
  test('parses a valid JSON string back to an array', () => {
    const todos = [makeTodo('1', 'Hello', false)];
    const raw = JSON.stringify(todos);
    expect(deserializeTodos(raw)).toEqual(todos);
  });

  test('returns empty array for null', () => {
    expect(deserializeTodos(null)).toEqual([]);
  });

  test('returns empty array for undefined', () => {
    expect(deserializeTodos(undefined)).toEqual([]);
  });

  test('returns empty array for invalid JSON', () => {
    expect(deserializeTodos('not json {')).toEqual([]);
  });

  test('returns empty array when JSON is not an array', () => {
    expect(deserializeTodos('{"key":"value"}')).toEqual([]);
  });

  test('round-trips correctly with serializeTodos', () => {
    const todos = [
      makeTodo('1', 'Task one', false),
      makeTodo('2', 'Task two', true)
    ];
    expect(deserializeTodos(serializeTodos(todos))).toEqual(todos);
  });
});
