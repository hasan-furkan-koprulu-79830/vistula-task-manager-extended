// Supabase settings loaded from config.json.
let supabaseBaseUrl = "";
let supabaseKey = "";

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

// Headers for the API requests.
function getHeaders() {
  return {
    apikey: supabaseKey,
    Authorization: "Bearer " + supabaseKey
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

// Count the tasks that belong to one category.
function countTasksForCategory(tasks, categoryId) {
  let count = 0;
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].category_id === categoryId) {
      count = count + 1;
    }
  }
  return count;
}

// Show every category and how many tasks it has.
function showCategoryCounts(categories, tasks) {
  const list = document.getElementById("category-counts");
  while (list.firstChild) {
    list.removeChild(list.firstChild);
  }

  if (categories.length === 0) {
    const item = document.createElement("li");
    item.textContent = "No categories found.";
    list.appendChild(item);
    return;
  }

  for (let i = 0; i < categories.length; i++) {
    const category = categories[i];
    const count = countTasksForCategory(tasks, category.id);
    const item = document.createElement("li");
    item.textContent = category.name + ": " + count + " task(s)";
    list.appendChild(item);
  }
}

// Load the latest data and update all numbers.
async function refreshStatistics() {
  clearMessage();

  try {
    const categoriesResponse = await fetch(supabaseBaseUrl + "/categories?select=*", {
      headers: getHeaders()
    });
    if (!categoriesResponse.ok) {
      throw new Error("Could not load categories.");
    }
    const categories = await categoriesResponse.json();

    const tasksResponse = await fetch(supabaseBaseUrl + "/tasks?select=*", {
      headers: getHeaders()
    });
    if (!tasksResponse.ok) {
      throw new Error("Could not load tasks.");
    }
    const tasks = await tasksResponse.json();

    // Count the tasks and the completed tasks.
    const total = tasks.length;
    let completed = 0;
    for (let i = 0; i < tasks.length; i++) {
      if (tasks[i].completed === true) {
        completed = completed + 1;
      }
    }
    const incomplete = total - completed;

    // Calculate the percentage, or 0 when there are no tasks.
    let percentage = 0;
    if (total > 0) {
      percentage = Math.round((completed / total) * 100);
    }

    // Put the numbers on the page.
    document.getElementById("total-count").textContent = total;
    document.getElementById("completed-count").textContent = completed;
    document.getElementById("incomplete-count").textContent = incomplete;
    document.getElementById("completed-percentage").textContent = percentage + "%";

    showCategoryCounts(categories, tasks);
    showMessage("Statistics updated.", "success");
  } catch (error) {
    showMessage("Could not load statistics: " + error.message, "error");
  }
}

// Start the statistics page.
async function start() {
  document.getElementById("refresh-button").addEventListener("click", refreshStatistics);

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

  await refreshStatistics();
}

start();
