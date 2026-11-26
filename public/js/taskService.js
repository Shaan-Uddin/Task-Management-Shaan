
let tasks = [];
let nextId = 1;

// CREATE TASK
export function createTask(title, description, status = "pending") {

    // Validate title
    if (!title || title.trim() === "") {
        return {
            success: false,
            message: "Please enter a task title."
        };
    }

    // Validate description
    if (!description || description.trim() === "") {
        return {
            success: false,
            message: "Please enter a task description."
        };
    }

    // Validate status
    if (!["pending", "completed"].includes(status)) {
        return {
            success: false,
            message: "Invalid task status."
        };
    }

    const newTask = {
        id: nextId++,
        title: title.trim(),
        description: description.trim(),
        status: status
    };

    tasks.push(newTask);

    return {
        success: true,
        message: "Task created successfully.",
        data: newTask
    };
}


// GET ALL TASKS
export function getAllTasks() {
    return tasks;
}


// GET TASK BY ID
export function getTaskById(id) {
    return tasks.find(task => task.id === id) || null;
}


// UPDATE TASK
export function updateTask(id, updates) {

    const task = getTaskById(id);

    if (!task) {
        return {
            success: false,
            message: "Task not found."
        };
    }

    // Validate title if supplied
    if (updates.title !== undefined &&
        (!updates.title || updates.title.trim() === "")) {

        return {
            success: false,
            message: "Task title is required."
        };
    }

    // Validate description if supplied
    if (updates.description !== undefined &&
        (!updates.description || updates.description.trim() === "")) {

        return {
            success: false,
            message: "Task description is required."
        };
    }

    // Validate status if supplied
    if (updates.status !== undefined &&
        !["pending", "completed"].includes(updates.status)) {

        return {
            success: false,
            message: "Invalid task status."
        };
    }

    // Apply updates only after validation
    if (updates.title !== undefined) {
        task.title = updates.title.trim();
    }

    if (updates.description !== undefined) {
        task.description = updates.description.trim();
    }

    if (updates.status !== undefined) {
        task.status = updates.status;
    }

    return {
        success: true,
        message: "Task updated successfully.",
        data: task
    };
}


// DELETE TASK
export function deleteTask(id) {

    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
        return {
            success: false,
            message: "Task not found."
        };
    }

    tasks.splice(taskIndex, 1);

    return {
        success: true,
        message: "Task deleted successfully."
    };
}


// GET TASK COUNTS
export function getTaskCounts() {

    const total = tasks.length;

    const pending = tasks.filter(
        task => task.status === "pending"
    ).length;

    const completed = tasks.filter(
        task => task.status === "completed"
    ).length;

    return {
        total,
        pending,
        completed
    };
}


// SEARCH, FILTER AND SORT
export function getFilteredTasks(searchText, status, sortOrder) {

    let filteredTasks = [...tasks];

    // Search by title
    if (searchText.trim() !== "") {

        filteredTasks = filteredTasks.filter(task =>
            task.title.toLowerCase().includes(searchText.toLowerCase())
        );
    }

    // Filter by status
    if (status !== "all") {

        filteredTasks = filteredTasks.filter(
            task => task.status === status
        );
    }

    // Sort tasks
    if (sortOrder === "newest") {

        filteredTasks.sort((a, b) => b.id - a.id);

    } else if (sortOrder === "oldest") {

        filteredTasks.sort((a, b) => a.id - b.id);

    } else if (sortOrder === "title") {

        filteredTasks.sort((a, b) => {

            const result = a.title.localeCompare(b.title);

            return result !== 0 ? result : a.id - b.id;
        });
    }

    return filteredTasks;
}


// BULK UPDATE
export function bulkUpdateTasks(ids, status) {

    if (!["pending", "completed"].includes(status)) {
        return {
            success: false,
            message: "Invalid task status."
        };
    }

    if (ids.length === 0) {
        return {
            success: false,
            message: "Please select at least one task."
        };
    }

    // Check every ID before updating
    const selectedTasks = ids.map(id => getTaskById(id));

    if (selectedTasks.some(task => task === null)) {
        return {
            success: false,
            message: "One or more tasks were not found."
        };
    }

    selectedTasks.forEach(task => {
        task.status = status;
    });

    return {
        success: true,
        message: "Selected tasks updated successfully."
    };
}


// BULK DELETE
export function bulkDeleteTasks(ids) {

    if (ids.length === 0) {
        return {
            success: false,
            message: "Please select at least one task."
        };
    }

    // Check every ID before deleting
    const selectedTasks = ids.map(id => getTaskById(id));

    if (selectedTasks.some(task => task === null)) {
        return {
            success: false,
            message: "One or more tasks were not found."
        };
    }

    tasks = tasks.filter(task => !ids.includes(task.id));

    return {
        success: true,
        message: "Selected tasks deleted successfully."
    };
}
