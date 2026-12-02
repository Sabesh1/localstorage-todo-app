# localstorage-todo-app

Interactive To-Do List web application with client-side state management and `localStorage` persistence.

## Features

- Add tasks using the **Add Task** button (`click`) or by pressing **Enter** (`keydown`)
- Mark tasks complete or active with live strikethrough styling and remaining count
- Delete individual tasks or clear all completed tasks at once
- Filter tasks by **All**, **Active**, and **Completed**
- Automatic persistence across page reloads via `window.localStorage` (`taskflow.todos.v1`)
- Responsive layout with automatic light and dark theme support (`prefers-color-scheme`)

## Tech Stack

- Semantic HTML5 ([index.html](index.html))
- Modern CSS ([styles.css](styles.css))
- Vanilla JavaScript ([app.js](app.js)) — DOM manipulation, event listeners, and `localStorage`

## Usage

Open `index.html` directly in your browser, or serve the folder with any static HTTP server:

```bash
python -m http.server 8000
```
