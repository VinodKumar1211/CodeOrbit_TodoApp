// To-Do app: add, edit, complete, delete. Tasks persist in localStorage.
const STORAGE_KEY = "codeorbit_todos";

const form = document.getElementById("addForm");
const input = document.getElementById("taskInput");
const errorEl = document.getElementById("error");
const listEl = document.getElementById("list");
const emptyEl = document.getElementById("empty");
const countEl = document.getElementById("count");
const clearBtn = document.getElementById("clearDone");

let todos = load();
let filter = "all";
let editingId = null;

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(todos)); } catch (e) {}
}

function addTodo(text) {
  todos.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text, done: false });
  save(); render();
}
function toggleTodo(id) {
  const t = todos.find((x) => x.id === id);
  if (t) { t.done = !t.done; save(); render(); }
}
function deleteTodo(id) {
  todos = todos.filter((x) => x.id !== id);
  save(); render();
}
function updateTodo(id, text) {
  const t = todos.find((x) => x.id === id);
  if (t) t.text = text;
  editingId = null;
  save(); render();
}

function render() {
  const visible = todos.filter((t) => filter === "all" || (filter === "done" ? t.done : !t.done));
  listEl.innerHTML = "";

  visible.forEach((t) => {
    const li = document.createElement("li");
    li.className = "item" + (t.done ? " done" : "");

    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = t.done;
    box.setAttribute("aria-label", "Mark done: " + t.text);
    box.addEventListener("change", () => toggleTodo(t.id));
    li.appendChild(box);

    if (editingId === t.id) {
      const edit = document.createElement("input");
      edit.className = "edit-input";
      edit.value = t.text;
      edit.maxLength = 120;
      edit.setAttribute("aria-label", "Edit task");
      edit.addEventListener("keydown", (e) => {
        if (e.key === "Enter") commitEdit(t.id, edit.value);
        if (e.key === "Escape") { editingId = null; render(); }
      });
      li.appendChild(edit);
      li.appendChild(button("Save", "act", () => commitEdit(t.id, edit.value)));
      li.appendChild(button("Cancel", "act", () => { editingId = null; render(); }));
      setTimeout(() => edit.focus(), 0);
    } else {
      const span = document.createElement("span");
      span.className = "text";
      span.textContent = t.text; // textContent prevents HTML injection
      li.appendChild(span);
      li.appendChild(button("Edit", "act", () => { editingId = t.id; render(); }));
      li.appendChild(button("Delete", "act del", () => deleteTodo(t.id)));
    }
    listEl.appendChild(li);
  });

  const remaining = todos.filter((t) => !t.done).length;
  countEl.textContent = todos.length
    ? `${remaining} of ${todos.length} tasks left`
    : "";
  emptyEl.hidden = visible.length > 0;
  emptyEl.textContent = todos.length === 0
    ? "No tasks yet. Add your first task above."
    : filter === "done" ? "No completed tasks yet." : "Nothing left to do.";
  clearBtn.hidden = !todos.some((t) => t.done);
}

function commitEdit(id, value) {
  const text = value.trim();
  if (!text) { deleteTodo(id); editingId = null; return; } // empty edit removes the task
  updateTodo(id, text);
}
function button(label, cls, onClick) {
  const b = document.createElement("button");
  b.type = "button"; b.className = cls; b.textContent = label;
  b.addEventListener("click", onClick);
  return b;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) { errorEl.textContent = "Enter a task before adding it."; return; }
  errorEl.textContent = "";
  addTodo(text);
  input.value = "";
  input.focus();
});
input.addEventListener("input", () => (errorEl.textContent = ""));

document.querySelectorAll(".filters button").forEach((b) =>
  b.addEventListener("click", () => {
    filter = b.dataset.filter;
    document.querySelectorAll(".filters button").forEach((x) => x.classList.toggle("on", x === b));
    render();
  })
);
clearBtn.addEventListener("click", () => { todos = todos.filter((t) => !t.done); save(); render(); });

render();
