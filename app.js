// Supabase settings loaded from config.json.
let supabaseBaseUrl = "";
let supabaseKey = "";

// Categories loaded from the API.
let allCategories = [];

// The task that is currently being edited.
let editingTaskId = null;

// Number of the newest task request.
let lastTaskRequest = 0;

// Load the Supabase URL and key from config.json.
async function loadConfig() {
  const response = await fetch("config.json");
  if (!response.ok) {
    throw new Error("Could not load config.json.");
  }
  const config = await response.json();
  supabaseBaseUrl = config.supabaseUrl + "/rest/v1";
  supabaseKey = config.supabaseKey;
}

// Headers for read requests.
function getHeaders() {
  return {
    apikey: supabaseKey,
    Authorization: "Bearer " + supabaseKey
  };
}

// Headers for write requests.
function getWriteHeaders() {
  return {
    apikey: supabaseKey,
    Authorization: "Bearer " + supabaseKey,
    "Content-Type": "application/json"
  };
}

// Show a message in the message area.
function showMessage(text, type) {
  const messageBox = document.getElementById("message");
  messageBox.textContent = text;
  messageBox.className = "message " + type;
}

// Clear the message area.
function clearMessage() {
  const messageBox = document.getElementById("message");
  messageBox.textContent = "";
  messageBox.className = "message";
}

// Load all categories from the API.
async function loadCategories() {
  try {
    const response = await fetch(supabaseBaseUrl + "/categories?select=*", {
      headers: getHeaders()
    });
    if (!response.ok) {
      throw new Error("Could not load categories.");
    }
    allCategories = await response.json();
    fillCategorySelects();
    showCategoryList();
  } catch (error) {
    showMessage("Could not load categories: " + error.message, "error");
  }
}

// Put the categories into the two select boxes.
function fillCategorySelects() {
  const taskSelect = document.getElementById("task-category");
  const filterSelect = document.getElementById("filter-category");
  const oldTaskValue = taskSelect.value;
  const oldFilterValue = filterSelect.value;

  // Remove the old options.
  while (taskSelect.firstChild) {
    taskSelect.removeChild(taskSelect.firstChild);
  }
  while (filterSelect.firstChild) {
    filterSelect.removeChild(filterSelect.firstChild);
  }

  // The first option asks the user to choose a category.
  const emptyOption = document.createElement("option");
  emptyOption.value = "";
  emptyOption.textContent = "Choose a category";
  taskSelect.appendChild(emptyOption);

  // The filter starts with all categories.
  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All categories";
  filterSelect.appendChild(allOption);

  // Add one option for each category.
  for (let i = 0; i < allCategories.length; i++) {
    const category = allCategories[i];

    const taskOption = document.createElement("option");
    taskOption.value = String(category.id);
    taskOption.textContent = category.name;
    taskSelect.appendChild(taskOption);

    const filterOption = document.createElement("option");
    filterOption.value = String(category.id);
    filterOption.textContent = category.name;
    filterSelect.appendChild(filterOption);
  }

  // Keep the selected values when the list is reloaded.
  if (oldTaskValue !== "") {
    taskSelect.value = oldTaskValue;
  }
  if (oldFilterValue !== "") {
    filterSelect.value = oldFilterValue;
  }
  if (filterSelect.value === "") {
    filterSelect.value = "all";
  }
}

// Show the category names in a simple list.
function showCategoryList() {
  const list = document.getElementById("category-list");
  while (list.firstChild) {
    list.removeChild(list.firstChild);
  }

  if (allCategories.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No categories found.";
    list.appendChild(item);
    return;
  }

  for (let i = 0; i < allCategories.length; i++) {
    const item = document.createElement("li");
    item.textContent = allCategories[i].name;
    list.appendChild(item);
  }
}

// Load tasks and apply the two filters.
async function loadTasks() {
  // Increase the counter and remember this request number.
  lastTaskRequest = lastTaskRequest + 1;
  const requestNumber = lastTaskRequest;
  try {
    // Start with the base URL.
    let url = supabaseBaseUrl + "/tasks?select=*,categories(name)&order=id.asc";

    // Add the category filter when a category is selected.
    const categoryValue = document.getElementById("filter-category").value;
    if (categoryValue !== "all" && categoryValue !== "") {
      url = url + "&category_id=eq." + categoryValue;
    }

    // Add the status filter when it is not "All".
    const statusValue = document.getElementById("filter-status").value;
    if (statusValue === "completed") {
      url = url + "&completed=eq.true";
    }
    if (statusValue === "incomplete") {
      url = url + "&completed=eq.false";
    }

    const response = await fetch(url, { headers: getHeaders() });
    // Ignore this answer if a newer request was started.
    if (requestNumber !== lastTaskRequest) {
      return;
    }
    if (!response.ok) {
      throw new Error("Could not load tasks.");
    }
    const tasks = await response.json();
    // Ignore this answer if a newer request was started.
    if (requestNumber !== lastTaskRequest) {
      return;
    }
    showTasks(tasks);
  } catch (error) {
    // Ignore old errors if a newer request was started.
    if (requestNumber !== lastTaskRequest) {
      return;
    }
    showMessage("Could not load tasks: " + error.message, "error");
  }
}

// Show the task list on the page.
function showTasks(tasks) {
  const list = document.getElementById("task-list");
  while (list.firstChild) {
    list.removeChild(list.firstChild);
  }

  // Show a message when there are no tasks.
  if (tasks.length === 0) {
    const item = document.createElement("li");
    item.className = "empty-message";
    item.textContent = "No tasks found.";
    list.appendChild(item);
    return;
  }

  // Create one list item for each task.
  for (let i = 0; i < tasks.length; i++) {
    const task = tasks[i];
    const item = document.createElement("li");
    item.className = "task-item";

    const title = document.createElement("h3");
    title.textContent = task.title;
    item.appendChild(title);

    if (task.description !== null && task.description !== "") {
      const description = document.createElement("p");
      description.textContent = task.description;
      item.appendChild(description);
    }

    // Show the category name that comes from the join.
    let categoryName = "No category";
    if (task.categories !== null) {
      categoryName = task.categories.name;
    }
    const category = document.createElement("p");
    category.className = "task-category";
    category.textContent = "Category: " + categoryName;
    item.appendChild(category);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const checkLabel = document.createElement("label");
    checkLabel.className = "checkbox-label";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed === true;
    checkbox.addEventListener("change", function () {
      toggleTask(task.id, checkbox.checked);
    });
    checkLabel.appendChild(checkbox);
    checkLabel.appendChild(document.createTextNode(" Completed"));
    actions.appendChild(checkLabel);

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "small-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", function () {
      startEdit(task);
    });
    actions.appendChild(editButton);

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "small-button secondary-button";
    deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", function () {
      deleteTask(task.id);
    });
    actions.appendChild(deleteButton);

    item.appendChild(actions);
    list.appendChild(item);
  }
}

// Put a task into the form so it can be edited.
function startEdit(task) {
  editingTaskId = task.id;
  document.getElementById("title").value = task.title;
  if (task.description === null) {
    document.getElementById("description").value = "";
  } else {
    document.getElementById("description").value = task.description;
  }
  if (task.category_id === null) {
    document.getElementById("task-category").value = "";
  } else {
    document.getElementById("task-category").value = String(task.category_id);
  }
  document.getElementById("submit-button").textContent = "Save changes";
  document.getElementById("cancel-edit-button").hidden = false;
  clearMessage();
}

// Stop editing and empty the form.
function resetTaskForm() {
  editingTaskId = null;
  document.getElementById("task-form").reset();
  document.getElementById("submit-button").textContent = "Add task";
  document.getElementById("cancel-edit-button").hidden = true;
}

// Cancel editing.
function handleCancelEdit() {
  resetTaskForm();
  clearMessage();
}

// Create a new task or save an edited task.
async function handleTaskSubmit(event) {
  event.preventDefault();
  clearMessage();

  const title = document.getElementById("title").value.trim();
  const description = document.getElementById("description").value.trim();
  const categoryValue = document.getElementById("task-category").value;

  // The title is required.
  if (title === "") {
    showMessage("Please enter a task title.", "error");
    return;
  }

  // Every task must belong to a category.
  if (categoryValue === "") {
    showMessage("Please choose a category.", "error");
    return;
  }
  const categoryId = Number(categoryValue);

  const body = {
    title: title,
    description: description,
    category_id: categoryId
  };

  try {
    // Create a new task.
    if (editingTaskId === null) {
      const response = await fetch(supabaseBaseUrl + "/tasks", {
        method: "POST",
        headers: getWriteHeaders(),
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        throw new Error("Could not create the task.");
      }
      showMessage("Task created.", "success");
    } else {
      // Update the task that is being edited.
      const url = supabaseBaseUrl + "/tasks?id=eq." + editingTaskId;
      const response = await fetch(url, {
        method: "PATCH",
        headers: getWriteHeaders(),
        body: JSON.stringify(body)
      });
      if (!response.ok) {
        throw new Error("Could not update the task.");
      }
      showMessage("Task updated.", "success");
    }

    resetTaskForm();
    await loadTasks();
  } catch (error) {
    showMessage("Could not save the task: " + error.message, "error");
  }
}

// Mark a task as completed or incomplete.
async function toggleTask(taskId, completed) {
  clearMessage();
  try {
    const url = supabaseBaseUrl + "/tasks?id=eq." + taskId;
    const response = await fetch(url, {
      method: "PATCH",
      headers: getWriteHeaders(),
      body: JSON.stringify({ completed: completed })
    });
    if (!response.ok) {
      throw new Error("Could not change the task.");
    }
    await loadTasks();
  } catch (error) {
    showMessage("Could not change the task: " + error.message, "error");
  }
}

// Delete a task.
async function deleteTask(taskId) {
  clearMessage();
  const sure = window.confirm("Do you want to delete this task?");
  if (sure === false) {
    return;
  }

  try {
    const url = supabaseBaseUrl + "/tasks?id=eq." + taskId;
    const response = await fetch(url, {
      method: "DELETE",
      headers: getWriteHeaders()
    });
    if (!response.ok) {
      throw new Error("Could not delete the task.");
    }
    if (editingTaskId === taskId) {
      resetTaskForm();
    }
    showMessage("Task deleted.", "success");
    await loadTasks();
  } catch (error) {
    showMessage("Could not delete the task: " + error.message, "error");
  }
}

// Create a new category.
async function handleCategorySubmit(event) {
  event.preventDefault();
  clearMessage();

  const name = document.getElementById("category-name").value.trim();
  if (name === "") {
    showMessage("Please enter a category name.", "error");
    return;
  }

  try {
    const response = await fetch(supabaseBaseUrl + "/categories", {
      method: "POST",
      headers: getWriteHeaders(),
      body: JSON.stringify({ name: name })
    });
    if (!response.ok) {
      throw new Error("Could not create the category.");
    }
    document.getElementById("category-form").reset();
    showMessage("Category created.", "success");
    await loadCategories();
    await loadTasks();
  } catch (error) {
    showMessage("Could not save the category: " + error.message, "error");
  }
}

// Connect the forms and filters to the page.
function setupEventListeners() {
  document.getElementById("task-form").addEventListener("submit", handleTaskSubmit);
  document.getElementById("cancel-edit-button").addEventListener("click", handleCancelEdit);
  document.getElementById("category-form").addEventListener("submit", handleCategorySubmit);
  document.getElementById("filter-category").addEventListener("change", loadTasks);
  document.getElementById("filter-status").addEventListener("change", loadTasks);
}

// Start the application.
async function start() {
  setupEventListeners();

  try {
    await loadConfig();
  } catch (error) {
    showMessage("Could not load config.json. Please check the file.", "error");
    return;
  }

  if (supabaseBaseUrl.indexOf("SUPABASE_URL_HERE") !== -1) {
    showMessage("Please add your Supabase URL and public anon key to config.json.", "error");
    return;
  }

  await loadCategories();
  await loadTasks();
}

start();
