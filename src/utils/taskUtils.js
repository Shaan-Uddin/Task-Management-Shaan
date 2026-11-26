
let tasks = [];
let nextId = 1;

// CREATE TASK
function createTask(title, description) {
    const newTask = {
        id: nextId++,
        title: title,
        description: description,
        status: "pending"
    };

    tasks.push(newTask);

    console.log("\nTask Created Successfully!");
    console.log(newTask);
}

// GET ALL TASKS
function getAllTasks() {
    return tasks;
}

// GET TASK BY ID
function getTaskById(id) {
    const task = tasks.find(task => task.id === id);

    if (!task) {
        console.log("\nTask is not there...");
        return null;
    }

    return task;
}

// UPDATE TASK
function updateTask(id, updates) {
    const task = tasks.find(task => task.id === id);

    if (!task) {
        console.log("\nTask is not there...");
        return null;
    }

    if (updates.title !== undefined) {
        task.title = updates.title;
    }

    if (updates.description !== undefined) {
        task.description = updates.description;
    }

    if (updates.status !== undefined) {

        if (!["pending", "completed"].includes(updates.status)) {
            console.log("\nInvalid task status. Use pending or completed.");
            return null;
        }

        task.status = updates.status;
    }

    console.log("\nTask Updated Successfully!");
    console.log(task);

    return task;
}

// DELETE TASK
function deleteTask(id) {
    const taskIndex = tasks.findIndex(task => task.id === id);

    if (taskIndex === -1) {
        console.log("\nTask is not there...");
        return false;
    }

    tasks.splice(taskIndex, 1);

    console.log("\nTask Deleted Successfully!");

    return true;
}

// GET TASKS BY STATUS
function getTasksByStatus(status) {
    if (!["pending", "completed"].includes(status)) {
        console.log("\nInvalid task status.");
        return [];
    }

    return tasks.filter(task => task.status === status);
}

// DISPLAY TASKS
function displayTasks(taskList) {
    if (taskList.length === 0) {
        console.log("\nNo tasks found!");
        return;
    }

    console.log("\n========== TASK LIST ==========");

    taskList.forEach(task => {
        console.log(`
ID          : ${task.id}
Title       : ${task.title}
Description : ${task.description}
Status      : ${task.status}
-------------------------------
`);
    });
}

module.exports = {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask,
    getTasksByStatus,
    displayTasks
};
