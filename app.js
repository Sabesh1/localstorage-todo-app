(() => {
  const STORAGE_KEY = "taskflow.todos.v1";

  const taskInput = document.getElementById("task-input");
  const addTaskBtn = document.getElementById("add-task-btn");
  const inputFeedback = document.getElementById("input-feedback");
  const taskList = document.getElementById("task-list");
  const emptyState = document.getElementById("empty-state");
  const taskSummary = document.getElementById("task-summary");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");
  const filterButtons = document.querySelectorAll(".filter-btn");

  let tasks = loadTasks();
  let activeFilter = "all";

  /** Read persisted tasks from LocalStorage with safe fallback. */
  function loadTasks() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.text === "string" &&
          typeof item.completed === "boolean"
      );
    } catch {
      return [];
    }
  }

  /** Persist current task state to LocalStorage. */
  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      setFeedback("Unable to save changes to LocalStorage.");
    }
  }

  function createTaskId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function setFeedback(message) {
    inputFeedback.textContent = message;
  }

  function getFilteredTasks() {
    if (activeFilter === "active") {
      return tasks.filter((task) => !task.completed);
    }
    if (activeFilter === "completed") {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  function buildTaskElement(task) {
    const item = document.createElement("li");
    item.className = "task-item";
    item.dataset.id = task.id;
    if (task.completed) {
      item.classList.add("is-completed");
    }

    const label = document.createElement("label");
    label.className = "task-toggle";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark "${task.text}" as complete`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    label.append(checkbox, text);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete "${task.text}"`);
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    item.append(label, deleteBtn);
    return item;
  }

  function render() {
    const visibleTasks = getFilteredTasks();
    const fragment = document.createDocumentFragment();

    for (const task of visibleTasks) {
      fragment.appendChild(buildTaskElement(task));
    }

    taskList.replaceChildren(fragment);

    const remainingCount = tasks.filter((task) => !task.completed).length;
    const completedCount = tasks.length - remainingCount;
    const noun = remainingCount === 1 ? "task" : "tasks";
    taskSummary.textContent = `${remainingCount} ${noun} left`;

    clearCompletedBtn.disabled = completedCount === 0;
    emptyState.hidden = visibleTasks.length > 0;
    if (visibleTasks.length === 0) {
      emptyState.textContent =
        tasks.length === 0
          ? "No tasks here yet. Add one above to get started."
          : `No ${activeFilter} tasks.`;
    }
  }

  function addTask() {
    const text = taskInput.value.trim();
    if (!text) {
      setFeedback("Please enter a task before adding.");
      taskInput.focus();
      return;
    }

    tasks.unshift({
      id: createTaskId(),
      text,
      completed: false,
      createdAt: Date.now(),
    });

    taskInput.value = "";
    setFeedback("");
    saveTasks();
    render();
    taskInput.focus();
  }

  function toggleTask(id) {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
  }

  function setFilter(nextFilter) {
    activeFilter = nextFilter;
    for (const button of filterButtons) {
      const isCurrent = button.dataset.filter === nextFilter;
      button.classList.toggle("is-active", isCurrent);
      button.setAttribute("aria-pressed", String(isCurrent));
    }
    render();
  }

  // Event listeners: click, Enter key, filter switching, and input feedback reset.
  addTaskBtn.addEventListener("click", addTask);

  taskInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      addTask();
    }
  });

  taskInput.addEventListener("input", () => {
    if (inputFeedback.textContent) {
      setFeedback("");
    }
  });

  clearCompletedBtn.addEventListener("click", clearCompleted);

  for (const button of filterButtons) {
    button.addEventListener("click", () => {
      setFilter(button.dataset.filter || "all");
    });
  }

  render();
})();
