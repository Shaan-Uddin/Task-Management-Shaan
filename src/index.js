
const readline = require("readline");

const {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask,
    getTasksByStatus,
    displayTasks
} = require("./utils/taskUtils");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

console.log("Welcome to the Task Management System!");


function showMenu() {

    console.log(`
========== TASK MANAGEMENT ==========

1. Create Task
2. View All Tasks
3. View Task By ID
4. Update Task
5. Delete Task
6. Filter Tasks By Status
7. Exit

=====================================
`);

    rl.question("Choose an option: ", function (choice) {

        switch (choice) {

            // CREATE TASK
            case "1":

                rl.question("Enter task title: ", function (title) {

                    rl.question("Enter task description: ", function (description) {

                        if (title.trim() === "" || description.trim() === "") {
                            console.log("\nTitle and description cannot be empty.");
                        } else {
                            createTask(title, description);
                        }

                        showMenu();
                    });

                });

                break;

            // VIEW ALL TASKS
            case "2":

                displayTasks(getAllTasks());

                showMenu();

                break;

            // VIEW TASK BY ID
            case "3":

                rl.question("Enter task ID: ", function (input) {

                    const id = Number(input);

                    if (!Number.isInteger(id) || id <= 0) {
                        console.log("\nPlease enter a valid task ID.");
                    } else {
                        const task = getTaskById(id);

                        if (task) {
                            console.log(task);
                        }
                    }

                    showMenu();
                });

                break;

            // UPDATE TASK
            case "4":

                rl.question("Enter task ID to update: ", function (input) {

                    const id = Number(input);
                    const existingTask = getTaskById(id);

                    if (!Number.isInteger(id) || id <= 0 || !existingTask) {
                        console.log("\nInvalid task ID.");
                        showMenu();
                        return;
                    }

                    console.log("\nLeave a field empty to keep its existing value.");

                    rl.question("Enter new title: ", function (title) {

                        rl.question("Enter new description: ", function (description) {

                            rl.question("Enter new status (pending/completed): ", function (status) {

                                const updates = {};

                                if (title.trim() !== "") {
                                    updates.title = title;
                                }

                                if (description.trim() !== "") {
                                    updates.description = description;
                                }

                                if (status.trim() !== "") {
                                    updates.status = status.trim().toLowerCase();
                                }

                                if (Object.keys(updates).length === 0) {
                                    console.log("\nNo changes provided.");
                                } else {
                                    updateTask(id, updates);
                                }

                                showMenu();
                            });

                        });

                    });

                });

                break;

            // DELETE TASK
            case "5":

                rl.question("Enter task ID to delete: ", function (input) {

                    const id = Number(input);

                    if (!Number.isInteger(id) || id <= 0) {
                        console.log("\nPlease enter a valid task ID.");
                    } else {
                        deleteTask(id);
                    }

                    showMenu();
                });

                break;

            // FILTER TASKS BY STATUS
            case "6":

                rl.question("Enter status (pending/completed): ", function (status) {

                    const filteredTasks = getTasksByStatus(status.trim().toLowerCase());

                    displayTasks(filteredTasks);

                    showMenu();
                });

                break;

            // EXIT
            case "7":

                console.log("\nThank you for using Task Management System!");

                rl.close();

                break;

            // INVALID OPTION
            default:

                console.log("\nInvalid option! Please choose between 1 and 7.");

                showMenu();

                break;
        }

    });

}

showMenu();
