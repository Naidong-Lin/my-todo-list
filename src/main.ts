// 1. 定义接口 (Interface)：这是 TS 的灵魂！
// 我们告诉 TS："Todo" 长什么样。以后谁敢少传一个 id，TS 就报错。
interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

// 2. 获取 DOM 元素 (类型断言)
// 'as HTMLInputElement' 是告诉 TS："相信我，这确实是一个输入框，它有 value 属性"
const todoInput = document.getElementById('todo-input') as HTMLInputElement;
const addBtn = document.getElementById('add-btn') as HTMLButtonElement;
const todoList = document.getElementById('todo-list') as HTMLUListElement;
const itemsLeft = document.getElementById('items-left') as HTMLSpanElement;
const clearBtn = document.getElementById('clear-btn') as HTMLButtonElement;
const filterAll = document.getElementById('filter-all') as HTMLSpanElement;
const filterActive = document.getElementById('filter-active') as HTMLSpanElement;
const filterCompleted = document.getElementById('filter-completed') as HTMLSpanElement;

// 3. 状态管理
// : Todo[] 告诉 TS，这个数组只能存 Todo 类型的数据，存别的就报错
let todos: Todo[] = JSON.parse(localStorage.getItem('todos') || '[]');
let currentFilter: 'all' | 'active' | 'completed' = 'all'; // 限制 filter 只能是这三个字符串之一

// --- 初始化 ---
render();

// --- 事件监听 (Event Listeners) ---
// 注意：在模块化开发中，不能在 HTML 里写 onclick="..."，必须用 addEventListener
addBtn.addEventListener('click', addTodo);
clearBtn.addEventListener('click', clearCompleted);

// 绑定回车键
todoInput.addEventListener('keypress', (e: KeyboardEvent) => {
  if (e.key === 'Enter') addTodo();
});

// 绑定筛选器
filterAll.addEventListener('click', () => setFilter('all'));
filterActive.addEventListener('click', () => setFilter('active'));
filterCompleted.addEventListener('click', () => setFilter('completed'));

// --- 核心逻辑 ---

function addTodo(): void {
  const text = todoInput.value.trim();
  if (text === '') return;

  const newTodo: Todo = {
    id: Date.now(),
    text: text,
    completed: false
  };

  todos.push(newTodo);
  saveAndRender();
  todoInput.value = '';
}

// 这里的 id 必须是 number 类型
function toggleTodo(id: number): void {
  todos = todos.map(todo => {
    if (todo.id === id) return { ...todo, completed: !todo.completed };
    return todo;
  });
  saveAndRender();
}

function deleteTodo(id: number): void {
  todos = todos.filter(todo => todo.id !== id);
  saveAndRender();
}

function clearCompleted(): void {
  todos = todos.filter(todo => !todo.completed);
  saveAndRender();
}

function setFilter(filter: 'all' | 'active' | 'completed'): void {
  currentFilter = filter;
  // 更新 UI 样式
  [filterAll, filterActive, filterCompleted].forEach(el => el.classList.remove('active'));
  if (filter === 'all') filterAll.classList.add('active');
  if (filter === 'active') filterActive.classList.add('active');
  if (filter === 'completed') filterCompleted.classList.add('active');
  
  render();
}

function saveAndRender(): void {
  localStorage.setItem('todos', JSON.stringify(todos));
  render();
}

function render(): void {
  todoList.innerHTML = '';

  const filteredTodos = todos.filter(todo => {
    if (currentFilter === 'active') return !todo.completed;
    if (currentFilter === 'completed') return todo.completed;
    return true;
  });

  const activeCount = todos.filter(t => !t.completed).length;
  itemsLeft.innerText = `${activeCount} items left`;

  filteredTodos.forEach(todo => {
    const li = document.createElement('li');
    if (todo.completed) li.classList.add('completed');

    // 注意：这里我们创建了 DOM 元素，所以需要手动绑定事件
    // 不能用 onclick="toggleTodo(...)" 字符串了
    
    const taskGroup = document.createElement('div');
    taskGroup.className = 'task-group';
    taskGroup.addEventListener('click', () => toggleTodo(todo.id));

    const checkbox = document.createElement('div');
    checkbox.className = 'checkbox';

    const span = document.createElement('span');
    span.innerText = todo.text; // 自动转义，防止 XSS

    taskGroup.appendChild(checkbox);
    taskGroup.appendChild(span);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.innerText = '×';
    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // 防止触发 toggleTodo
        deleteTodo(todo.id);
    });

    li.appendChild(taskGroup);
    li.appendChild(deleteBtn);
    todoList.appendChild(li);
  });
}