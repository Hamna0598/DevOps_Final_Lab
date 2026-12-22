
const API_URL = "http://localhost:5000/api/students";
const REPORTS_URL = "http://localhost:5000/api/reports";

let students = [];
let editingStudentId = null;
let departmentChart = null;
let semesterChart = null;
let genderChart = null;

const pageTitles = {
    dashboard: "Dashboard",
    students: "Student Directory",
    "add-student": "Register Student",
    "edit-student": "Edit Student",
    reports: "Student Reports"
};

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || data.message || "Request failed.");
    }

    return data;
}

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const page = document.getElementById(pageId);
    if (page) page.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    const heading = document.getElementById("page-heading");
    if (heading) heading.textContent = pageTitles[pageId] || "Dashboard";

    if (pageId === "dashboard") loadDashboard();
    if (pageId === "students") loadStudents();
    if (pageId === "reports") loadReports();
}

// Sidebar navigation
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
        showPage(link.dataset.page);
    });
});

// Buttons that use data-go in your HTML
document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => {
        showPage(button.dataset.go);
    });
});

function displayMessage(id, message, isError = false) {
    const element = document.getElementById(id);
    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#dc2626" : "#15803d";
}

async function loadStudents() {
    try {
        students = await apiRequest(API_URL);

        renderStudents();
        updateDashboardStats();
        renderRecentStudents();
        updateDepartmentFilter();

    } catch (error) {
        console.error("Unable to load students:", error);

        const table = document.getElementById("studentTable");
        if (table) {
            table.innerHTML =
                `<tr><td colspan="6">${error.message}</td></tr>`;
        }
    }
}

function renderStudents() {
    const table = document.getElementById("studentTable");
    if (!table) return;

    const search = (
        document.getElementById("studentSearch")?.value || ""
    ).toLowerCase();

    const department = (
        document.getElementById("departmentFilter")?.value || ""
    );

    const semester = (
        document.getElementById("semesterFilter")?.value || ""
    );

    const filtered = students.filter(student => {
        const matchesSearch =
            (student.name || "").toLowerCase().includes(search) ||
            (student.email || "").toLowerCase().includes(search) ||
            (student.course || "").toLowerCase().includes(search);

        const matchesDepartment =
            !department || student.department === department;

        const matchesSemester =
            !semester || String(student.semester) === semester;

        return matchesSearch && matchesDepartment && matchesSemester;
    });

    table.innerHTML = "";

    if (filtered.length === 0) {
        table.innerHTML =
            `<tr><td colspan="6">No student records found.</td></tr>`;
    }

    filtered.forEach(student => {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.innerHTML = "";

        const name = document.createElement("strong");
        name.textContent = student.name;

        const email = document.createElement("small");
        email.textContent = student.email;
        email.style.display = "block";
        email.style.marginTop = "5px";

        nameCell.appendChild(name);
        nameCell.appendChild(email);

        const phoneCell = document.createElement("td");
        phoneCell.textContent = student.phone || "-";

        const departmentCell = document.createElement("td");
        departmentCell.textContent = student.department || "-";

        const courseCell = document.createElement("td");
        courseCell.textContent = student.course || "-";

        const semesterCell = document.createElement("td");
        semesterCell.textContent = student.semester || "-";

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "action-btn";
        editButton.addEventListener("click", () => editStudent(student));

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "action-btn delete-btn";
        deleteButton.addEventListener("click", () => deleteStudent(student.id));

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deleteButton);

        row.appendChild(nameCell);
        row.appendChild(phoneCell);
        row.appendChild(departmentCell);
        row.appendChild(courseCell);
        row.appendChild(semesterCell);
        row.appendChild(actionsCell);

        table.appendChild(row);
    });

    const count = document.getElementById("studentCount");
    if (count) {
        count.textContent = `Showing ${filtered.length} of ${students.length} students`;
    }
}

function updateDepartmentFilter() {
    const filter = document.getElementById("departmentFilter");
    if (!filter) return;

    const selected = filter.value;

    const departments = [
        ...new Set(
            students.map(student => student.department).filter(Boolean)
        )
    ];

    filter.innerHTML = '<option value="">All Departments</option>';

    departments.forEach(department => {
        const option = document.createElement("option");
        option.value = department;
        option.textContent = department;
        filter.appendChild(option);
    });

    filter.value = departments.includes(selected) ? selected : "";
}

function updateDashboardStats() {
    const total = document.getElementById("totalStudents");
    const departments = document.getElementById("totalDepartments");
    const semesters = document.getElementById("activeSemesters");
    const recent = document.getElementById("recentRegistrations");

    const departmentCount = new Set(
        students.map(s => s.department).filter(Boolean)
    ).size;

    const semesterCount = new Set(
        students.map(s => s.semester).filter(Boolean)
    ).size;

    if (total) total.textContent = students.length;
    if (departments) departments.textContent = departmentCount;
    if (semesters) semesters.textContent = semesterCount;
    if (recent) recent.textContent = students.length;
}

function renderRecentStudents() {
    const table = document.getElementById("recentStudents");
    if (!table) return;

    table.innerHTML = "";

    const recentStudents = students.slice(0, 5);

    if (recentStudents.length === 0) {
        table.innerHTML =
            '<tr><td colspan="4">No student records available.</td></tr>';
        return;
    }

    recentStudents.forEach(student => {
        const row = document.createElement("tr");

        const name = document.createElement("td");
        name.textContent = student.name;

        const email = document.createElement("td");
        email.textContent = student.email;

        const department = document.createElement("td");
        department.textContent = student.department || "-";

        const semester = document.createElement("td");
        semester.textContent = student.semester || "-";

        row.appendChild(name);
        row.appendChild(email);
        row.appendChild(department);
        row.appendChild(semester);

        table.appendChild(row);
    });
}

async function loadDashboard() {
    await loadStudents();
}

// Add student
const addForm = document.getElementById("studentForm");

if (addForm) {
    addForm.addEventListener("submit", async event => {
        event.preventDefault();

        const student = {
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            phone: document.getElementById("phone").value.trim(),
            gender: document.getElementById("gender").value,
            department: document.getElementById("department").value,
            course: document.getElementById("course").value.trim(),
            semester: Number(document.getElementById("semester").value)
        };

        try {
            await apiRequest(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(student)
            });

            displayMessage("message", "Student registered successfully!");

            addForm.reset();
            await loadStudents();
            showPage("students");

        } catch (error) {
            displayMessage("message", error.message, true);
        }
    });
}

// Edit student
function editStudent(student) {
    editingStudentId = student.id;

    document.getElementById("editName").value = student.name || "";
    document.getElementById("editEmail").value = student.email || "";
    document.getElementById("editPhone").value = student.phone || "";
    document.getElementById("editGender").value =
        student.gender || "Not specified";
    document.getElementById("editDepartment").value =
        student.department || "General";
    document.getElementById("editCourse").value = student.course || "";
    document.getElementById("editSemester").value =
        String(student.semester || 1);

    displayMessage("editMessage", "");
    showPage("edit-student");
}

const editForm = document.getElementById("editStudentForm");

if (editForm) {
    editForm.addEventListener("submit", async event => {
        event.preventDefault();

        if (editingStudentId === null) return;

        const updatedStudent = {
            name: document.getElementById("editName").value.trim(),
            email: document.getElementById("editEmail").value.trim(),
            phone: document.getElementById("editPhone").value.trim(),
            gender: document.getElementById("editGender").value,
            department: document.getElementById("editDepartment").value,
            course: document.getElementById("editCourse").value.trim(),
            semester: Number(document.getElementById("editSemester").value)
        };

        try {
            await apiRequest(`${API_URL}/${editingStudentId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(updatedStudent)
            });

            editingStudentId = null;
            await loadStudents();
            showPage("students");

        } catch (error) {
            displayMessage("editMessage", error.message, true);
        }
    });
}

function cancelEdit() {
    editingStudentId = null;
    showPage("students");
}

document.getElementById("cancelEdit")?.addEventListener("click", cancelEdit);
document.getElementById("cancelEditBottom")?.addEventListener("click", cancelEdit);

// Delete student
async function deleteStudent(id) {
    if (!confirm("Are you sure you want to delete this student?")) return;

    try {
        await apiRequest(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        await loadStudents();

    } catch (error) {
        alert(error.message);
    }
}

// Search and filters
document.getElementById("studentSearch")?.addEventListener(
    "input", renderStudents
);

document.getElementById("departmentFilter")?.addEventListener(
    "change", renderStudents
);

document.getElementById("semesterFilter")?.addEventListener(
    "change", renderStudents
);

// Reports
async function loadReports() {
    try {
        const reports = await apiRequest(REPORTS_URL);

        const total = document.getElementById("reportTotal");
        const departmentTotal = document.getElementById("reportDepartments");

        if (total) total.textContent = reports.total_students;

        if (departmentTotal) {
            departmentTotal.textContent = reports.departments.length;
        }

        const departmentLabels = reports.departments.map(
            item => item.department || "General"
        );

        const departmentValues = reports.departments.map(
            item => Number(item.total)
        );

        const semesterLabels = reports.semesters.map(
            item => `Semester ${item.semester}`
        );

        const semesterValues = reports.semesters.map(
            item => Number(item.total)
        );

        const genderLabels = reports.genders.map(
            item => item.gender || "Not specified"
        );

        const genderValues = reports.genders.map(
            item => Number(item.total)
        );

        if (typeof Chart === "undefined") {
            console.error("Chart.js could not be loaded.");
            return;
        }

        if (departmentChart) departmentChart.destroy();
        if (semesterChart) semesterChart.destroy();
        if (genderChart) genderChart.destroy();

        const departmentCanvas = document.getElementById("departmentChart");

        if (departmentCanvas) {
            departmentChart = new Chart(departmentCanvas, {
                type: "bar",
                data: {
                    labels: departmentLabels,
                    datasets: [{
                        label: "Students",
                        data: departmentValues,
                        backgroundColor: "#4169e1"
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true
                }
            });
        }

        const semesterCanvas = document.getElementById("semesterChart");

        if (semesterCanvas) {
            semesterChart = new Chart(semesterCanvas, {
                type: "bar",
                data: {
                    labels: semesterLabels,
                    datasets: [{
                        label: "Students",
                        data: semesterValues,
                        backgroundColor: "#19a77a"
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true
                }
            });
        }

        const genderCanvas = document.getElementById("genderChart");

        if (genderCanvas) {
            genderChart = new Chart(genderCanvas, {
                type: "doughnut",
                data: {
                    labels: genderLabels,
                    datasets: [{
                        data: genderValues,
                        backgroundColor: ["#4169e1", "#19a77a", "#e28a35"]
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: true
                }
            });
        }

    } catch (error) {
        console.error("Unable to load reports:", error);
    }
}

document.getElementById("refreshReports")?.addEventListener(
    "click", loadReports
);

// Initial page loading
loadDashboard();
