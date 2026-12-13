const storageKey = 'todo-list.tasks.v1';
const form = document.querySelector('#task-form');
const titleInput = document.querySelector('#task-title');
const inputMessage = document.querySelector('#input-message');
const storageMessage = document.querySelector('#storage-message');
const list = document.querySelector('#task-list');
const emptyState = document.querySelector('#empty-state');
const chapterResult = document.querySelector('#chapter-result');
const template = document.querySelector('#task-template');

let tasks = loadTasks();

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved)
      ? saved.filter(task =>
          task && typeof task.title === 'string' && typeof task.completed === 'boolean'
        )
      : [];
  } catch {
    storageMessage.textContent = 'Не удалось прочитать сохранённые задачи.';
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    storageMessage.textContent = '';
  } catch {
    storageMessage.textContent = 'Изменения могут пропасть после обновления страницы.';
  }
}

function updateListStatus() {
  emptyState.hidden = tasks.length > 0;
  const chapterCompleted = tasks.length > 0 && tasks.every(task => task.completed);
  chapterResult.textContent = chapterCompleted ? 'Глава завершена' : '';
}

function clearInputError() {
  titleInput.removeAttribute('aria-invalid');
  inputMessage.textContent = '';
}

function appendTask(task) {
  const item = template.content.firstElementChild.cloneNode(true);
  const checkbox = item.querySelector('.task-check');
  const deleteButton = item.querySelector('.delete-button');

  item.querySelector('.task-title').textContent = task.title;
  checkbox.checked = task.completed;
  deleteButton.setAttribute('aria-label', 'Удалить задачу «' + task.title + '»');

  checkbox.addEventListener('change', () => {
    task.completed = checkbox.checked;
    item.classList.toggle('just-completed', task.completed);
    saveTasks();
    updateListStatus();
  });

  deleteButton.addEventListener('click', () => {
    const adjacentItem = item.nextElementSibling ?? item.previousElementSibling;
    tasks = tasks.filter(current => current !== task);
    item.remove();
    saveTasks();
    updateListStatus();
    (adjacentItem?.querySelector('.delete-button') ?? titleInput).focus();
  });

  list.append(item);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const title = titleInput.value.trim();

  if (!title) {
    titleInput.setAttribute('aria-invalid', 'true');
    inputMessage.textContent = 'Введите название задачи.';
    titleInput.focus();
    return;
  }

  const task = { title, completed: false };
  tasks.push(task);
  appendTask(task);
  saveTasks();
  updateListStatus();
  form.reset();
  clearInputError();
  titleInput.focus();
});

titleInput.addEventListener('input', clearInputError);

tasks.forEach(appendTask);
updateListStatus();
