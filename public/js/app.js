
import {
    createTask,
    getAllTasks,
    getTaskById,
    updateTask,
    deleteTask,
    getTaskCounts,
    getFilteredTasks,
    bulkUpdateTasks,
    bulkDeleteTasks
} from "./taskService.js";


// GET HTML ELEMENTS

const taskForm = document.getElementById("taskForm");

const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const statusInput = document.getElementById("status");

const formHeading = document.getElementById("formHeading");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");

const message = document.getElementById("message");

const totalCount = document.getElementById("totalCount");
const pendingCount = document.getElementById("pendingCount");
const completedCount = document.getElementById("completedCount");

const searchInput = document.getElementById("searchInput");
const filterStatus = document.getElementById("filterStatus");
const sortOrder = document.getElementById("sortOrder");
const applyButton = document.getElementById("applyButton");

const selectionCount = document.getElementById("selectionCount");

const completeSelectedButton = document.getElementById("completeSelected");
const reopenSelectedButton = document.getElementById("reopenSelected");
const deleteSelectedButton = document.getElementById("deleteSelected");

const selectAll = document.getElementById("selectAll");

const taskTableBody = document.getElementById("taskTableBody");


// APPLICATION STATE

let editingTaskId = null;

let selectedIds = new Set();

let activeSearch = "";
let activeStatus = "all";
let activeSort = "newest";


// SHOW MESSAGE

function showMessage(text) {
    message.textContent = text;
}


// RESET FORM

function resetForm() {

    taskForm.reset();

    editingTaskId = null;

    formHeading.textContent = "Add Task";

    submitButton.textContent = "Add Task";

    cancelButton.hidden = true;
}


// GET VISIBLE TASKS

function getVisibleTasks() {

    return getFilteredTasks(
        activeSearch,
        activeStatus,
        activeSort
    );
}


// UPDATE TASK COUNTS

function updateCounts() {

    const counts = getTaskCounts();

    totalCount.textContent = counts.total;
    pendingCount.textContent = counts.pending;
    completedCount.textContent = counts.completed;
}


// REMOVE HIDDEN OR DELETED TASKS FROM SELECTION

function cleanSelection() {

    const visibleTasks = getVisibleTasks();

    const visibleIds = visibleTasks.map(task => task.id);

    selectedIds.forEach(id => {

        if (!visibleIds.includes(id)) {
            selectedIds.delete(id);
        }

    });
}


// UPDATE SELECTION INFORMATION

function updateSelection() {

    selectionCount.textContent =
        selectedIds.size + " tasks selected";

    const visibleTasks = getVisibleTasks();

    const allSelected =
        visibleTasks.length > 0 &&
        visibleTasks.every(task => selectedIds.has(task.id));

    selectAll.checked = allSelected;

    selectAll.indeterminate =
        visibleTasks.some(task => selectedIds.has(task.id)) &&
        !allSelected;
}


// DISPLAY TASKS

function displayTasks() {

    taskTableBody.replaceChildren();

    const visibleTasks = getVisibleTasks();

    if (visibleTasks.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent = "No tasks found.";

        row.appendChild(cell);

        taskTableBody.appendChild(row);

        updateSelection();

        return;
    }


    visibleTasks.forEach(task => {

        const row = document.createElement("tr");


        // SELECTION CHECKBOX

        const selectCell = document.createElement("td");

        const selectCheckbox = document.createElement("input");

        selectCheckbox.type = "checkbox";

        selectCheckbox.checked = selectedIds.has(task.id);

        selectCheckbox.dataset.action = "select";

        selectCheckbox.dataset.id = task.id;

        selectCell.appendChild(selectCheckbox);


        // TASK ID

        const idCell = document.createElement("td");

        idCell.textContent = "#" + task.id;


        // TASK TITLE AND DESCRIPTION

        const taskCell = document.createElement("td");

        const taskTitle = document.createElement("strong");

        taskTitle.textContent = task.title;

        const taskDescription = document.createElement("p");

        taskDescription.textContent = task.description;

        taskCell.appendChild(taskTitle);

        taskCell.appendChild(taskDescription);


        // INDIVIDUAL STATUS TOGGLE

        const statusCell = document.createElement("td");

        const statusCheckbox = document.createElement("input");

        statusCheckbox.type = "checkbox";

        statusCheckbox.checked = task.status === "completed";

        statusCheckbox.dataset.action = "status";

        statusCheckbox.dataset.id = task.id;

        statusCell.appendChild(statusCheckbox);

        const statusText = document.createElement("span");

        statusText.textContent =
            task.status === "completed" ? " Completed" : " Pending";

        statusCell.appendChild(statusText);


        // ACTION BUTTONS

        const actionCell = document.createElement("td");

        const editButton = document.createElement("button");

        editButton.type = "button";

        editButton.textContent = "Edit";

        editButton.dataset.action = "edit";

        editButton.dataset.id = task.id;


        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.textContent = "Delete";

        deleteButton.dataset.action = "delete";

        deleteButton.dataset.id = task.id;


        actionCell.appendChild(editButton);

        actionCell.appendChild(deleteButton);


        // ADD ALL CELLS TO ROW

        row.appendChild(selectCell);

        row.appendChild(idCell);

        row.appendChild(taskCell);

        row.appendChild(statusCell);

        row.appendChild(actionCell);

        taskTableBody.appendChild(row);

    });


    updateSelection();
}


// REFRESH APPLICATION

function refreshTasks() {

    cleanSelection();

    updateCounts();

    displayTasks();
}


// ADD OR EDIT TASK

taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = titleInput.value.trim();

    const description = descriptionInput.value.trim();

    const status = statusInput.value;


    // VALIDATE TITLE

    if (title === "") {

        showMessage("Please enter a task title.");

        titleInput.focus();

        return;
    }


    // VALIDATE DESCRIPTION

    if (description === "") {

        showMessage("Please enter a task description.");

        descriptionInput.focus();

        return;
    }


    let result;

    if (editingTaskId === null) {

        result = createTask(title, description, status);

    } else {

        result = updateTask(editingTaskId, {
            title,
            description,
            status
        });

    }


    if (!result.success) {

        showMessage(result.message);

        return;
    }


    showMessage(result.message);

    resetForm();

    refreshTasks();

});


// CANCEL EDITING

cancelButton.addEventListener("click", function () {

    resetForm();

    showMessage("Editing cancelled.");

});


// APPLY SEARCH, FILTER AND SORT

applyButton.addEventListener("click", function () {

    activeSearch = searchInput.value.trim();

    activeStatus = filterStatus.value;

    activeSort = sortOrder.value;

    selectedIds.clear();

    displayTasks();

});


// TABLE CLICK EVENTS

taskTableBody.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) {
        return;
    }

    const action = button.dataset.action;

    const id = Number(button.dataset.id);


    // EDIT TASK

    if (action === "edit") {

        const task = getTaskById(id);

        if (!task) {
            showMessage("Task not found.");
            return;
        }

        editingTaskId = id;

        titleInput.value = task.title;

        descriptionInput.value = task.description;

        statusInput.value = task.status;

        formHeading.textContent = "Edit Task";

        submitButton.textContent = "Save Changes";

        cancelButton.hidden = false;

        showMessage("Editing task #" + id);

    }


    // DELETE TASK

    if (action === "delete") {

        const confirmed = confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) {
            return;
        }

        const result = deleteTask(id);

        if (result.success) {

            selectedIds.delete(id);

            if (editingTaskId === id) {
                resetForm();
            }

            showMessage(result.message);

            refreshTasks();

        } else {

            showMessage(result.message);

        }

    }

});


// TABLE CHECKBOX EVENTS

taskTableBody.addEventListener("change", function (event) {

    const checkbox = event.target;

    const action = checkbox.dataset.action;

    const id = Number(checkbox.dataset.id);


    // SELECT TASK FOR BULK ACTION

    if (action === "select") {

        if (checkbox.checked) {

            selectedIds.add(id);

        } else {

            selectedIds.delete(id);

        }

        updateSelection();

        return;
    }


    // INDIVIDUAL STATUS TOGGLE

    if (action === "status") {

        const newStatus = checkbox.checked
            ? "completed"
            : "pending";

        const result = updateTask(id, {
            status: newStatus
        });

        if (!result.success) {

            showMessage(result.message);

            refreshTasks();

            return;
        }


        // Synchronize the edit form if the same task is open
        if (editingTaskId === id) {
            statusInput.value = newStatus;
        }

        showMessage("Task status updated successfully.");

        refreshTasks();

    }

});


// SELECT ALL VISIBLE TASKS

selectAll.addEventListener("change", function () {

    const visibleTasks = getVisibleTasks();

    if (selectAll.checked) {

        visibleTasks.forEach(task => {
            selectedIds.add(task.id);
        });

    } else {

        visibleTasks.forEach(task => {
            selectedIds.delete(task.id);
        });

    }

    displayTasks();

});


// BULK UPDATE STATUS

function changeSelectedStatus(status) {

    const ids = Array.from(selectedIds);

    const result = bulkUpdateTasks(ids, status);

    if (!result.success) {

        showMessage(result.message);

        return;
    }


    // Synchronize the edit form
    if (editingTaskId !== null && ids.includes(editingTaskId)) {

        const task = getTaskById(editingTaskId);

        if (task) {
            statusInput.value = task.status;
        }

    }

    selectedIds.clear();

    showMessage(result.message);

    refreshTasks();

}


// COMPLETE SELECTED

completeSelectedButton.addEventListener("click", function () {

    changeSelectedStatus("completed");

});


// REOPEN SELECTED

reopenSelectedButton.addEventListener("click", function () {

    changeSelectedStatus("pending");

});


// DELETE SELECTED

deleteSelectedButton.addEventListener("click", function () {

    const ids = Array.from(selectedIds);

    if (ids.length === 0) {

        showMessage("Please select at least one task.");

        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete the selected tasks?"
    );

    if (!confirmed) {
        return;
    }

    const result = bulkDeleteTasks(ids);

    if (!result.success) {

        showMessage(result.message);

        return;
    }


    // Reset form if the edited task is being deleted
    if (editingTaskId !== null && ids.includes(editingTaskId)) {
        resetForm();
    }

    selectedIds.clear();

    showMessage(result.message);

    refreshTasks();

});


// INITIAL DISPLAY

refreshTasks();
