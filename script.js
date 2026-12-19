
const initialChildren = [
    { name: "Amara M.", group: "Sunflowers", fee: 850, paid: false, present: true },
    { name: "Leo K.", group: "Butterflies", fee: 850, paid: true, present: true },
    { name: "Mia T.", group: "Sunflowers", fee: 850, paid: true, present: false },
    { name: "Noah D.", group: "Butterflies", fee: 850, paid: false, present: true }
];

const initialNotices = [
    {
        title: "Family Fun Day",
        body: "Join us on Friday for games and family activities."
    },
    {
        title: "Monthly School Fees",
        body: "School fees are due on the 5th of each month."
    }
];

let children = structuredClone(initialChildren);
let notices = structuredClone(initialNotices);
let role = "school";
let currentPage = "Overview";

const app = document.getElementById("app");
const navigation = document.getElementById("navigation");

const money = amount =>
    "R" + amount.toLocaleString("en-ZA");

function escapeHTML(value) {
    const element = document.createElement("div");
    element.textContent = value;
    return element.innerHTML;
}

// ROLE SWITCHING

function switchRole(newRole) {
    role = newRole;
    currentPage = role === "school" ? "Overview" : "Home";

    document.getElementById("schoolBtn")
        .classList.toggle("active", role === "school");

    document.getElementById("parentBtn")
        .classList.toggle("active", role === "parent");

    render();
}

function navigate(page) {
    currentPage = page;
    render();
}

// NAVIGATION

function renderNavigation() {
    const pages = role === "school"
        ? ["Overview", "Children", "Payments", "Attendance", "Announcements"]
        : ["Home", "Payments", "Attendance", "Announcements"];

    navigation.innerHTML = pages.map(page => `
        <button
            class="${currentPage === page ? "active" : ""}"
            onclick="navigate('${page}')">
            ${page}
        </button>
    `).join("");
}

// DASHBOARD

function overview() {
    const total = children.reduce((sum, child) => sum + child.fee, 0);

    const collected = children
        .filter(child => child.paid)
        .reduce((sum, child) => sum + child.fee, 0);

    const percentage = Math.round(collected / total * 100);

    return `
        <section class="welcome">
            <p>ADMINISTRATOR DASHBOARD</p>
            <h2>School <span>Overview</span></h2>
            <p>Welcome to Little Stars Crèche.</p>
        </section>

        <div class="stats">
            <div class="stat">
                <p>Enrolled Children</p>
                <strong>${children.length}</strong>
            </div>

            <div class="stat">
                <p>Fees Collected</p>
                <strong>${money(collected)}</strong>
            </div>

            <div class="stat">
                <p>Outstanding Fees</p>
                <strong>${money(total - collected)}</strong>
            </div>

            <div class="stat">
                <p>Present Today</p>
                <strong>${children.filter(c => c.present).length}</strong>
            </div>

            <div class="stat">
                <p>Absent Today</p>
                <strong>${children.filter(c => !c.present).length}</strong>
            </div>

            <div class="stat">
                <p>Collection Rate</p>
                <strong>${percentage}%</strong>
            </div>
        </div>

        <div class="panel">
            <h2>Monthly Fee <span>Collection</span></h2>

            <div class="progress">
                <span style="width:${percentage}%"></span>
            </div>

            <p>${money(collected)} of ${money(total)} collected.</p>
        </div>

        ${paymentTable()}
    `;
}

// CHILDREN

function childrenPage() {
    return `
        <section class="welcome">
            <h2>Children <span>Management</span></h2>
            <p>View enrolled children and their classes.</p>
        </section>

        <div class="panel">
            <table>
                <thead>
                    <tr>
                        <th>Child</th>
                        <th>Class</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    ${children.map(child => `
                        <tr>
                            <td>${child.name}</td>
                            <td>${child.group}</td>
                            <td><span class="pill">Enrolled</span></td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

// PAYMENTS

function paymentTable() {
    return `
        <div class="panel">
            <h2>School Fee <span>Payments</span></h2>

            <table>
                <thead>
                    <tr>
                        <th>Child</th>
                        <th>Monthly Fee</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    ${children.map((child, index) => `
                        <tr>
                            <td>${child.name}</td>
                            <td>${money(child.fee)}</td>

                            <td>
                                <span class="pill ${child.paid ? "" : "due"}">
                                    ${child.paid ? "Paid" : "Outstanding"}
                                </span>
                            </td>

                            <td>
                                <button onclick="${child.paid
                                    ? `showReceipt(${index})`
                                    : `simulatePayment(${index})`}">

                                    ${child.paid ? "Receipt" : "Record Payment"}
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function simulatePayment(index) {
    const child = children[index];

    if (child.paid) return;

    openModal(`
        <h2>Confirm <span>Payment</span></h2>

        <p>Child: ${child.name}</p>
        <p>Amount: ${money(child.fee)}</p>

        <p>This is a simulated payment.
        No money will be transferred.</p>

        <button class="primary"
            onclick="confirmPayment(${index})">
            Confirm Demo Payment
        </button>
    `);
}

function confirmPayment(index) {
    if (children[index].paid) return;

    children[index].paid = true;

    closeModal();
    render();
    showReceipt(index);
}

// RECEIPTS

function showReceipt(index) {
    const child = children[index];

    if (!child.paid) return;

    openModal(`
        <h2>Payment <span>Successful</span></h2>

        <p class="cyan">GODZYA EDU — DEMO RECEIPT</p>

        <p>Institution: Little Stars Crèche</p>
        <p>Child: ${child.name}</p>
        <p>Amount: ${money(child.fee)}</p>
        <p>Reference: EDU-DEMO-00${index + 1}</p>

        <span class="pill">Paid</span>

        <p>Sample receipt — not a real transaction.</p>

        <button class="primary"
            onclick="downloadReceipt(${index})">
            Download Receipt
        </button>
    `);
}

function downloadReceipt(index) {
    const child = children[index];

    if (!child.paid) return;

    const receipt = [
        "GODZYA EDU",
        "DEMO PAYMENT RECEIPT",
        "----------------------------",
        "Little Stars Crèche",
        "Child: " + child.name,
        "Amount: " + money(child.fee),
        "Status: Paid",
        "Reference: EDU-DEMO-00" + (index + 1),
        "----------------------------",
        "Not a real transaction.",
        "Powered by GODZYA GROUP"
    ].join("\n");

    const blob = new Blob([receipt], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "GODZYA-EDU-Demo-Receipt.txt";
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ATTENDANCE

function attendancePage() {
    return `
        <section class="welcome">
            <h2>Daily <span>Attendance</span></h2>
            <p>Manage children's daily attendance.</p>
        </section>

        <div class="panel">
            <table>
                <thead>
                    <tr>
                        <th>Child</th>
                        <th>Class</th>
                        <th>Attendance</th>
                        <th>Action</th>
                    </tr>
                </thead>

                <tbody>
                    ${children.map((child, index) => `
                        <tr>
                            <td>${child.name}</td>
                            <td>${child.group}</td>

                            <td>
                                <span class="pill ${child.present ? "" : "due"}">
                                    ${child.present ? "Present" : "Absent"}
                                </span>
                            </td>

                            <td>
                                <button onclick="toggleAttendance(${index})">
                                    ${child.present ? "Mark Absent" : "Mark Present"}
                                </button>
                            </td>
                        </tr>
                    `).join("")}
                </tbody>
            </table>
        </div>
    `;
}

function toggleAttendance(index) {
    children[index].present = !children[index].present;
    render();
}

// ANNOUNCEMENTS

function announcementsPage() {
    return `
        <div class="panel">
            <h2>School <span>Announcements</span></h2>

            ${notices.map(notice => `
                <div class="notice">
                    <h3>${escapeHTML(notice.title)}</h3>
                    <p>${escapeHTML(notice.body)}</p>
                </div>
            `).join("")}

            ${role === "school" ? `
                <form onsubmit="publishNotice(event)">
                    <input class="field"
                        id="noticeTitle"
                        placeholder="Announcement title"
                        required>

                    <textarea class="field"
                        id="noticeBody"
                        placeholder="Message to parents"
                        required></textarea>

                    <button class="primary" type="submit">
                        Publish Announcement
                    </button>
                </form>
            ` : ""}
        </div>
    `;
}

function publishNotice(event) {
    event.preventDefault();

    notices.unshift({
        title: document.getElementById("noticeTitle").value,
        body: document.getElementById("noticeBody").value
    });

    render();
}

// PARENT PORTAL

function parentPortal() {
    const child = children[0];

    return `
        <div class="parent-view">

            <section class="welcome">
                <p>PARENT PORTAL</p>
                <h2>Welcome, <span>Parent</span></h2>
                <p>${child.name} — ${child.group} Class</p>
            </section>

            ${["Home", "Payments"].includes(currentPage) ? `
                <div class="panel">
                    <h2>Monthly <span>School Fees</span></h2>

                    <p>Outstanding balance</p>

                    <h1 class="cyan">
                        ${money(child.paid ? 0 : child.fee)}
                    </h1>

                    <p>
                        <span class="pill ${child.paid ? "" : "due"}">
                            ${child.paid ? "Paid in Full" : "Payment Due"}
                        </span>
                    </p>

                    <button class="primary"
                        onclick="${child.paid
                            ? "showReceipt(0)"
                            : "simulatePayment(0)"}">

                        ${child.paid ? "View Receipt" : "Pay School Fees"}
                    </button>
                </div>
            ` : ""}

            ${["Home", "Attendance"].includes(currentPage) ? `
                <div class="panel">
                    <h2>Today's <span>Attendance</span></h2>

                    <span class="pill ${child.present ? "" : "due"}">
                        ${child.present ? "Present at Crèche" : "Absent"}
                    </span>
                </div>
            ` : ""}

            ${["Home", "Announcements"].includes(currentPage)
                ? announcementsPage()
                : ""}
        </div>
    `;
}

// MODAL

function openModal(content) {
    document.getElementById("modalBody").innerHTML = content;
    document.getElementById("modal").showModal();
}

function closeModal() {
    document.getElementById("modal").close();
}

// RESET

function resetDemo() {
    children = structuredClone(initialChildren);
    notices = structuredClone(initialNotices);

    switchRole("school");
}

// MAIN RENDER

function render() {
    renderNavigation();

    if (role === "parent") {
        app.innerHTML = parentPortal();
        return;
    }

    switch (currentPage) {
        case "Children":
            app.innerHTML = childrenPage();
            break;

        case "Payments":
            app.innerHTML = paymentTable();
            break;

        case "Attendance":
            app.innerHTML = attendancePage();
            break;

        case "Announcements":
            app.innerHTML = announcementsPage();
            break;

        default:
            app.innerHTML = overview();
    }
}

render();
