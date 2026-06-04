const TERMS = {
  term1: { label: "Term 1", months: "June to September", ratio: 1 / 3 },
  term2: { label: "Term 2", months: "October to January", ratio: 1 / 3 },
  term3: { label: "Term 3", months: "February to June", ratio: 1 / 3 },
};

const APP_TIME_ZONE = "Asia/Kolkata";
const APP_TIME_ZONE_LABEL = "IST";
const SESSION_KEY = "rainbow-school-session-v1";
const TOKEN_KEY = "rainbow-school-token-v1";

const initialState = {
  academicYear: getDefaultAcademicYear(),
  students: [],
  payments: [],
  staff: [],
  staffLeaves: [],
  salaries: [],
  expenses: [],
  reminderHistory: [],
  openingBalances: {},
};

let state = { ...initialState };

const money = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const els = {
  academicYear: document.querySelector("#academicYear"),
  loginForm: document.querySelector("#loginForm"),
  loginUsername: document.querySelector("#loginUsername"),
  loginPassword: document.querySelector("#loginPassword"),
  loginMessage: document.querySelector("#loginMessage"),
  showForgotPassword: document.querySelector("#showForgotPassword"),
  forgotPasswordForm: document.querySelector("#forgotPasswordForm"),
  forgotUsername: document.querySelector("#forgotUsername"),
  forgotChannel: document.querySelector("#forgotChannel"),
  requestOtpButton: document.querySelector("#requestOtpButton"),
  forgotOtp: document.querySelector("#forgotOtp"),
  forgotNewPassword: document.querySelector("#forgotNewPassword"),
  forgotMessage: document.querySelector("#forgotMessage"),
  signedInAs: document.querySelector("#signedInAs"),
  logoutButton: document.querySelector("#logoutButton"),
  accountForm: document.querySelector("#accountForm"),
  accountEmail: document.querySelector("#accountEmail"),
  accountMobile: document.querySelector("#accountMobile"),
  accountCurrentPassword: document.querySelector("#accountCurrentPassword"),
  accountNewPassword: document.querySelector("#accountNewPassword"),
  accountConfirmPassword: document.querySelector("#accountConfirmPassword"),
  accountMessage: document.querySelector("#accountMessage"),
  metricFees: document.querySelector("#metricFees"),
  metricCollected: document.querySelector("#metricCollected"),
  metricDues: document.querySelector("#metricDues"),
  metricExpenses: document.querySelector("#metricExpenses"),
  metricUnpaidSalaries: document.querySelector("#metricUnpaidSalaries"),
  metricBalance: document.querySelector("#metricBalance"),
  studentForm: document.querySelector("#studentForm"),
  studentRows: document.querySelector("#studentRows"),
  studentSearch: document.querySelector("#studentSearch"),
  tcSearch: document.querySelector("#tcSearch"),
  tcRows: document.querySelector("#tcRows"),
  paymentForm: document.querySelector("#paymentForm"),
  paymentStudent: document.querySelector("#paymentStudent"),
  paymentStudentSearch: document.querySelector("#paymentStudentSearch"),
  paymentStudentSelected: document.querySelector("#paymentStudentSelected"),
  paymentStudentResults: document.querySelector("#paymentStudentResults"),
  paymentRows: document.querySelector("#paymentRows"),
  paymentDate: document.querySelector("#paymentDate"),
  staffForm: document.querySelector("#staffForm"),
  staffRows: document.querySelector("#staffRows"),
  inactiveStaffSearch: document.querySelector("#inactiveStaffSearch"),
  inactiveStaffRows: document.querySelector("#inactiveStaffRows"),
  staffLeaveForm: document.querySelector("#staffLeaveForm"),
  staffLeaveStaff: document.querySelector("#staffLeaveStaff"),
  staffLeaveMonth: document.querySelector("#staffLeaveMonth"),
  staffLeaveCalendarField: document.querySelector("#staffLeaveCalendarField"),
  staffLeaveCalendarToggle: document.querySelector("#staffLeaveCalendarToggle"),
  staffLeaveCalendar: document.querySelector("#staffLeaveCalendar"),
  staffLeaveDays: document.querySelector("#staffLeaveDays"),
  staffLeaveRows: document.querySelector("#staffLeaveRows"),
  salaryForm: document.querySelector("#salaryForm"),
  salaryStaff: document.querySelector("#salaryStaff"),
  salaryRows: document.querySelector("#salaryRows"),
  salaryMonth: document.querySelector("#salaryMonth"),
  salaryLeaveSummary: document.querySelector("#salaryLeaveSummary"),
  expenseForm: document.querySelector("#expenseForm"),
  expenseRows: document.querySelector("#expenseRows"),
  expenseDate: document.querySelector("#expenseDate"),
  reminderRows: document.querySelector("#reminderRows"),
  whatsappReminderHistoryRows: document.querySelector("#whatsappReminderHistoryRows"),
  sendAllWhatsappReminders: document.querySelector("#sendAllWhatsappReminders"),
  printReminders: document.querySelector("#printReminders"),
  receiptPrintArea: document.querySelector("#receiptPrintArea"),
  termReport: document.querySelector("#termReport"),
  expenseReport: document.querySelector("#expenseReport"),
  salaryReport: document.querySelector("#salaryReport"),
  duesReport: document.querySelector("#duesReport"),
  balanceSheetReport: document.querySelector("#balanceSheetReport"),
  openingBalance: document.querySelector("#openingBalance"),
  balanceSheetMonth: document.querySelector("#balanceSheetMonth"),
  seedData: document.querySelector("#seedData"),
  downloadBalanceSheet: document.querySelector("#downloadBalanceSheet"),
  downloadMonthlyBalanceSheet: document.querySelector("#downloadMonthlyBalanceSheet"),
  printReport: document.querySelector("#printReport"),
  userForm: document.querySelector("#userForm"),
  userUsername: document.querySelector("#userUsername"),
  userFullName: document.querySelector("#userFullName"),
  userEmail: document.querySelector("#userEmail"),
  userMobile: document.querySelector("#userMobile"),
  userRole: document.querySelector("#userRole"),
  userStatus: document.querySelector("#userStatus"),
  userPassword: document.querySelector("#userPassword"),
  userRows: document.querySelector("#userRows"),
  saveUserButton: document.querySelector("#saveUserButton"),
  cancelUserEdit: document.querySelector("#cancelUserEdit"),
  emailGatewayStatus: document.querySelector("#emailGatewayStatus"),
};

let currentRole = sessionStorage.getItem(SESSION_KEY) || "";
let currentUserName = sessionStorage.getItem(`${SESSION_KEY}-name`) || "";
let currentUserEmail = sessionStorage.getItem(`${SESSION_KEY}-email`) || "";
let currentUserMobile = sessionStorage.getItem(`${SESSION_KEY}-mobile`) || "";
let mustChangePassword = sessionStorage.getItem(`${SESSION_KEY}-must-change`) === "true";
let authToken = sessionStorage.getItem(TOKEN_KEY) || "";
let selectedStaffLeaveDates = [];

function getDefaultAcademicYear() {
  const today = indiaDateParts();
  const year = today.month >= 6 ? today.year : today.year - 1;
  return `${year}-${year + 1}`;
}

function normalizeState(data) {
  try {
    const parsed = { ...initialState, ...data };
    parsed.students = parsed.students.map((item) => ({ academicYear: parsed.academicYear, ...item }));
    parsed.payments = parsed.payments.map((item) => ({ academicYear: parsed.academicYear, ...item }));
    parsed.staff = (parsed.staff || []).map((item) => ({
      academicYear: parsed.academicYear,
      type: "Teaching",
      designation: item.role || "",
      subject: item.role || "",
      contactNumber: "",
      phoneNumber: "",
      address: "",
      emergencyContact: "",
      bloodGroup: "",
      joinDate: "",
      ...item,
    }));
    parsed.staffLeaves = (parsed.staffLeaves || []).map((item) => ({
      academicYear: parsed.academicYear,
      date: item.date || "",
      dates: Array.isArray(item.dates) ? item.dates : item.date ? [item.date] : [],
      notes: "",
      ...item,
      days: Number(item.days || item.leaveDays || (Array.isArray(item.dates) ? item.dates.length : item.date ? 1 : 0)),
    }));
    parsed.salaries = (parsed.salaries || []).map((item) => {
      const grossAmount = Number(item.grossAmount ?? item.amount ?? 0);
      const leaveDays = Number(item.leaveDays || 0);
      const leaveDeduction = Number(item.leaveDeduction ?? (grossAmount / 30) * leaveDays);
      const netAmount = Number(item.netAmount ?? Math.max(grossAmount - leaveDeduction, 0));
      return { academicYear: parsed.academicYear, ...item, grossAmount, leaveDays, leaveDeduction, netAmount };
    });
    parsed.expenses = parsed.expenses.map((item) => ({ academicYear: parsed.academicYear, ...item }));
    parsed.reminderHistory = (parsed.reminderHistory || []).map((item) => ({ academicYear: parsed.academicYear, ...item }));
    parsed.users = (parsed.users || []).map((item) => ({
      active: true,
      email: "",
      mobile: "",
      mustChangePassword: false,
      ...item,
    }));
    parsed.openingBalances = parsed.openingBalances || {};
    return parsed;
  } catch {
    return { ...initialState };
  }
}

function saveState() {
  if (!authToken) return Promise.resolve();
  return apiFetch("/api/state", {
    body: JSON.stringify(state),
    method: "PUT",
  }).catch((error) => {
    alert(error.message || "Could not save data to server.");
    loadStateFromServer().catch(() => {});
  });
}

async function apiFetch(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(options.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Server request failed.");
  return payload;
}

async function loadStateFromServer() {
  state = normalizeState(await apiFetch("/api/state"));
  renderYearOptions();
  renderAll();
}

async function sendWhatsappReminder(studentId, term, options = {}) {
  if (!isAdmin()) return;
  try {
    const result = await apiFetch("/api/reminders/whatsapp", {
      body: JSON.stringify({ studentId, term }),
      method: "POST",
    });
    await loadStateFromServer();
    if (!options.silent) {
      alert(`${result.status} for ${result.phone}.\n\n${result.message}`);
    }
    return result;
  } catch (error) {
    if (!options.silent) alert(error.message || "Could not send WhatsApp reminder.");
    throw error;
  }
}

async function sendAllWhatsappReminders() {
  if (!isAdmin()) return;
  const dues = termDueRows();
  if (!dues.length) {
    alert("No unpaid term fee reminders found.");
    return;
  }
  if (!confirm(`Send WhatsApp reminders for ${dues.length} unpaid term dues?`)) return;
  let sent = 0;
  let failed = 0;
  for (const row of dues) {
    try {
      await sendWhatsappReminder(row.student.id, row.termKey, { silent: true });
      sent += 1;
    } catch {
      failed += 1;
    }
  }
  await loadStateFromServer();
  alert(`WhatsApp reminders processed: ${sent}${failed ? `\nFailed: ${failed}` : ""}`);
}

function roleLabel(role) {
  return {
    admin: "Admin",
    staff: "Staff",
    superadmin: "Super Admin",
  }[role] || role || "-";
}

function isSuperAdmin() {
  return currentRole === "superadmin";
}

function storeSessionUser(login) {
  currentRole = login.role || "";
  currentUserName = login.name || "";
  currentUserEmail = login.email || "";
  currentUserMobile = login.mobile || "";
  mustChangePassword = !!login.mustChangePassword;
  if (currentRole) sessionStorage.setItem(SESSION_KEY, currentRole);
  sessionStorage.setItem(`${SESSION_KEY}-name`, currentUserName);
  sessionStorage.setItem(`${SESSION_KEY}-email`, currentUserEmail);
  sessionStorage.setItem(`${SESSION_KEY}-mobile`, currentUserMobile);
  sessionStorage.setItem(`${SESSION_KEY}-must-change`, String(mustChangePassword));
  if (login.token) {
    authToken = login.token;
    sessionStorage.setItem(TOKEN_KEY, authToken);
  }
}

function clearSessionUser() {
  currentRole = "";
  currentUserName = "";
  currentUserEmail = "";
  currentUserMobile = "";
  mustChangePassword = false;
  authToken = "";
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(`${SESSION_KEY}-name`);
  sessionStorage.removeItem(`${SESSION_KEY}-email`);
  sessionStorage.removeItem(`${SESSION_KEY}-mobile`);
  sessionStorage.removeItem(`${SESSION_KEY}-must-change`);
  sessionStorage.removeItem(TOKEN_KEY);
}

function renderAccount() {
  if (!els.accountForm) return;
  els.accountEmail.value = currentUserEmail || "";
  els.accountMobile.value = currentUserMobile || "";
  els.accountCurrentPassword.value = "";
  els.accountNewPassword.value = "";
  els.accountConfirmPassword.value = "";
  els.accountMessage.textContent = mustChangePassword ? "Please change your temporary password and update recovery email and mobile number." : "";
}

async function renderEmailGatewayStatus() {
  if (!els.emailGatewayStatus || !isSuperAdmin() || !authToken) return;
  try {
    const status = await apiFetch("/api/email/status");
    els.emailGatewayStatus.textContent = status.configured
      ? `Email gateway status: SMTP ready (${status.host}:${status.port}, from ${status.from})`
      : "Email gateway status: test mode. Add SMTP settings on the server to send real emails.";
  } catch {
    els.emailGatewayStatus.textContent = "Email gateway status: not available.";
  }
}

function renderUsers() {
  if (!els.userRows) return;
  const rows = (state.users || [])
    .sort((a, b) => roleLabel(a.role).localeCompare(roleLabel(b.role)) || a.username.localeCompare(b.username))
    .map((user) => `
      <tr>
        <td><strong>${escapeHtml(user.username)}</strong></td>
        <td>${escapeHtml(user.fullName || "-")}</td>
        <td>${escapeHtml(user.email || "-")}</td>
        <td>${escapeHtml(user.mobile || "-")}</td>
        <td>${escapeHtml(roleLabel(user.role))}</td>
        <td><span class="pill ${user.active === false ? "unpaid" : "clear"}">${user.active === false ? "Inactive" : "Active"}</span></td>
        <td><span class="pill ${user.mustChangePassword ? "unpaid" : "clear"}">${user.mustChangePassword ? "Change required" : "Updated"}</span></td>
        <td>${escapeHtml(user.createdAt || "-")}</td>
        <td class="actions">
          ${user.role === "superadmin" ? "Protected" : `<button class="secondary" type="button" data-edit-user="${user.id}">Edit</button>`}
        </td>
      </tr>
    `)
    .join("");
  els.userRows.innerHTML = rows || emptyRow(9);
}

function resetUserForm() {
  delete els.userForm.dataset.editId;
  els.userForm.reset();
  els.userStatus.value = "active";
  els.userUsername.disabled = false;
  els.userPassword.required = true;
  els.userPassword.placeholder = "Required for new user";
  els.userEmail.required = true;
  els.saveUserButton.textContent = "Create user";
}

function editUser(userId) {
  if (!isSuperAdmin()) return;
  const user = (state.users || []).find((item) => item.id === userId && item.role !== "superadmin");
  if (!user) return;
  els.userForm.dataset.editId = user.id;
  els.userUsername.value = user.username || "";
  els.userFullName.value = user.fullName || "";
  els.userEmail.value = user.email || "";
  els.userMobile.value = user.mobile || "";
  els.userRole.value = user.role || "staff";
  els.userStatus.value = user.active === false ? "inactive" : "active";
  els.userPassword.value = "";
  els.userPassword.required = false;
  els.userPassword.placeholder = "Leave blank to keep current password";
  els.userEmail.required = false;
  els.saveUserButton.textContent = "Update user";
  els.userForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function saveUser(event) {
  event.preventDefault();
  if (!isSuperAdmin()) return;
  const editId = els.userForm.dataset.editId;
  const payload = {
    active: els.userStatus.value === "active",
    email: els.userEmail.value.trim(),
    fullName: els.userFullName.value.trim(),
    id: editId,
    mobile: els.userMobile.value.trim(),
    password: els.userPassword.value,
    role: els.userRole.value,
    username: els.userUsername.value.trim(),
  };
  try {
    const result = await apiFetch("/api/users", {
      body: JSON.stringify(payload),
      method: editId ? "PUT" : "POST",
    });
    state.users = result.users || [];
    resetUserForm();
    renderUsers();
    alert(result.credentialNotice?.message || (editId ? "User updated." : "User created."));
  } catch (error) {
    alert(error.message || "Could not save user.");
  }
}

function uid() {
  return globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
}

function termAmounts(annualFee) {
  const base = Math.floor(Number(annualFee || 0) / 3);
  const last = Number(annualFee || 0) - base * 2;
  return { term1: base, term2: base, term3: last };
}

function activeStudents() {
  return state.students.filter((student) => student.academicYear === state.academicYear && student.status !== "Left");
}

function leftStudents() {
  return state.students.filter((student) => student.academicYear === state.academicYear && student.status === "Left");
}

function activePayments() {
  return state.payments.filter((payment) => payment.academicYear === state.academicYear);
}

function activeStaff() {
  return state.staff.filter((staff) => staff.academicYear === state.academicYear && staff.status !== "Inactive");
}

function inactiveStaff() {
  return state.staff.filter((staff) => staff.academicYear === state.academicYear && staff.status === "Inactive");
}

function activeStaffLeaves() {
  return state.staffLeaves.filter((leave) => leave.academicYear === state.academicYear);
}

function activeSalaries() {
  return state.salaries.filter((salary) => salary.academicYear === state.academicYear);
}

function activeExpenses() {
  return state.expenses.filter((expense) => expense.academicYear === state.academicYear);
}

function salaryGrossAmount(salary) {
  return Number(salary.grossAmount ?? salary.amount ?? 0);
}

function staffLeaveEntriesForMonth(staffId, month) {
  return activeStaffLeaves().filter((leave) => leave.staffId === staffId && leave.month === month);
}

function staffLeaveDates(leave) {
  if (Array.isArray(leave.dates) && leave.dates.length) return leave.dates;
  return leave.date ? [leave.date] : [];
}

function staffLeaveDaysForMonth(staffId, month) {
  const days = staffLeaveEntriesForMonth(staffId, month).reduce((sum, leave) => {
    const selectedDates = staffLeaveDates(leave);
    return sum + (selectedDates.length || Number(leave.days || 0));
  }, 0);
  return Math.min(days, 30);
}

function staffHasLeaveEntriesForMonth(staffId, month) {
  return staffLeaveEntriesForMonth(staffId, month).length > 0;
}

function workDaysFromLeaves(leaveDays) {
  return Math.max(30 - Number(leaveDays || 0), 0);
}

function salaryLeaveDays(salary) {
  if (salary.leaveSource === "staffLeaves" || staffHasLeaveEntriesForMonth(salary.staffId, salary.month)) {
    return staffLeaveDaysForMonth(salary.staffId, salary.month);
  }
  return Number(salary.leaveDays || 0);
}

function salaryLeaveDeduction(salary) {
  const calculated = (salaryGrossAmount(salary) / 30) * salaryLeaveDays(salary);
  return salary.leaveSource === "staffLeaves" || staffHasLeaveEntriesForMonth(salary.staffId, salary.month)
    ? calculated
    : Number(salary.leaveDeduction ?? calculated);
}

function salaryNetAmount(salary) {
  return Math.max(salaryGrossAmount(salary) - (salaryGrossAmount(salary) / 30) * salaryLeaveDays(salary), 0);
}

function studentPaid(studentId, term) {
  return activePayments()
    .filter((payment) => payment.studentId === studentId && (!term || payment.term === term))
    .reduce((sum, payment) => sum + Number(payment.amount), 0);
}

function nextRollNumber() {
  const maxRoll = activeStudents().reduce((max, student) => {
    const numericRoll = Number(String(student.rollNo || "").replace(/\D/g, ""));
    return Number.isFinite(numericRoll) ? Math.max(max, numericRoll) : max;
  }, 0);
  return String(maxRoll + 1).padStart(3, "0");
}

function renderYearOptions() {
  const selectedStart = Number(state.academicYear.split("-")[0]) || 2026;
  const years = Array.from({ length: 11 }, (_, index) => 2026 + index);
  if (!years.includes(selectedStart)) years.push(selectedStart);
  els.academicYear.innerHTML = years
    .sort((a, b) => a - b)
    .map((year) => `<option value="${year}-${year + 1}">${year}-${year + 1}</option>`)
    .join("");
  els.academicYear.value = state.academicYear;
  els.openingBalance.value = state.openingBalances[state.academicYear] || 0;
  renderBalanceSheetMonthOptions();
}

function renderBalanceSheetMonthOptions() {
  if (!els.balanceSheetMonth) return;
  const current = els.balanceSheetMonth.value;
  const options = academicMonthKeys()
    .map((monthKey) => `<option value="${monthKey}">${monthLabel(monthKey)}</option>`)
    .join("");
  els.balanceSheetMonth.innerHTML = options;
  els.balanceSheetMonth.value = current && academicMonthKeys().includes(current) ? current : academicMonthKeys()[0] || "";
}

function renderSummary() {
  const totalFees = activeStudents().reduce((sum, student) => sum + Number(student.annualFee), 0);
  const collected = activePayments().reduce((sum, payment) => sum + Number(payment.amount), 0);
  const paidSalaries = activeSalaries()
    .filter((salary) => salary.status === "Paid")
    .reduce((sum, salary) => sum + salaryNetAmount(salary), 0);
  const unpaidSalaries = activeSalaries()
    .filter((salary) => salary.status === "Unpaid")
    .reduce((sum, salary) => sum + salaryNetAmount(salary), 0);
  const expenses = activeExpenses().reduce((sum, expense) => sum + Number(expense.amount), 0) + paidSalaries;
  const dues = Math.max(totalFees - collected, 0);
  const balance = collected - expenses;

  els.metricFees.textContent = money.format(totalFees);
  els.metricCollected.textContent = money.format(collected);
  els.metricDues.textContent = money.format(dues);
  els.metricExpenses.textContent = money.format(expenses);
  els.metricUnpaidSalaries.textContent = money.format(unpaidSalaries);
  els.metricBalance.textContent = money.format(balance);
  els.metricBalance.parentElement.style.setProperty("--ok", balance >= 0 ? "#276749" : "#b42318");
}

function renderStudents() {
  const query = els.studentSearch.value.trim().toLowerCase();
  const rows = activeStudents()
    .filter((student) => {
      const text = `${student.name} ${student.className} ${student.rollNo} ${student.parentName} ${student.phone1}`.toLowerCase();
      return text.includes(query);
    })
    .map((student) => {
      const amounts = termAmounts(student.annualFee);
      const paid = studentPaid(student.id);
      const due = Math.max(Number(student.annualFee) - paid, 0);
      const tcButton = due
        ? `<button class="secondary" type="button" disabled title="Clear dues before issuing TC">TC blocked</button>`
        : `<button class="secondary" type="button" data-issue-tc="${student.id}">Issue TC</button>`;
      return `
        <tr>
          <td><strong>${escapeHtml(student.rollNo || "-")}</strong></td>
          <td><strong>${escapeHtml(student.name)}</strong></td>
          <td>${escapeHtml(student.parentName || "-")}</td>
          <td>${escapeHtml(student.phone1 || "-")}<br><small>${escapeHtml(student.phone2 || "")}</small></td>
          <td>${escapeHtml(student.className)}</td>
          <td>${money.format(student.annualFee)}</td>
          <td>${money.format(paid)}</td>
          <td><span class="pill ${due ? "due" : "clear"}">${money.format(due)}</span></td>
          <td>${escapeHtml(student.emergencyContact || "-")}</td>
          <td>${escapeHtml(student.bloodGroup || "-")}</td>
          <td>${escapeHtml(student.address || "-")}</td>
          <td><span class="pill clear">Active</span></td>
          <td class="actions admin-only">${tcButton}<button class="secondary" type="button" data-edit-student="${student.id}">Edit</button><button class="danger" type="button" data-delete-student="${student.id}">Delete</button></td>
        </tr>
      `;
    })
    .join("");

  els.studentRows.innerHTML = rows || emptyRow(13);
}

function renderTcRecords() {
  const query = els.tcSearch.value.trim().toLowerCase();
  const rows = leftStudents()
    .filter((student) => {
      const text = `${student.name} ${student.rollNo}`.toLowerCase();
      return text.includes(query);
    })
    .sort((a, b) => (b.tcDate || "").localeCompare(a.tcDate || "") || a.name.localeCompare(b.name))
    .map((student) => {
      const paid = studentPaid(student.id);
      const due = Math.max(Number(student.annualFee) - paid, 0);
      return `
        <tr>
          <td>${escapeHtml(student.tcDate || "-")}</td>
          <td><strong>${escapeHtml(student.rollNo || "-")}</strong></td>
          <td><strong>${escapeHtml(student.name)}</strong></td>
          <td>${escapeHtml(student.className)}</td>
          <td>${escapeHtml(student.parentName || "-")}</td>
          <td>${escapeHtml(student.phone1 || "-")}</td>
          <td>${money.format(student.annualFee)}</td>
          <td>${money.format(paid)}</td>
          <td><span class="pill ${due ? "due" : "clear"}">${money.format(due)}</span></td>
          <td>${escapeHtml(student.address || "-")}</td>
        </tr>
      `;
    })
    .join("");

  els.tcRows.innerHTML = rows || emptyRow(10);
}

function renderPaymentOptions() {
  const selected = activeStudents().find((student) => student.id === els.paymentStudent.value);
  if (selected) {
    els.paymentStudentSelected.textContent = `${selected.rollNo || "-"} - ${selected.name} (${selected.className})`;
  } else {
    els.paymentStudent.value = "";
    els.paymentStudentSelected.textContent = "No student selected";
  }
  renderPaymentStudentResults();
}

function renderPaymentStudentResults() {
  const query = els.paymentStudentSearch.value.trim().toLowerCase();
  if (!query) {
    els.paymentStudentResults.innerHTML = `<p>Search by roll number or full name.</p>`;
    return;
  }

  const matches = activeStudents()
    .filter((student) => {
      const name = String(student.name || "").toLowerCase();
      const rollNo = String(student.rollNo || "").toLowerCase();
      return name.includes(query) || rollNo.includes(query);
    })
    .slice(0, 12);

  els.paymentStudentResults.innerHTML = matches.length
    ? matches
        .map((student) => `
          <button class="student-result" type="button" data-select-payment-student="${student.id}">
            <strong>${escapeHtml(student.rollNo || "-")}</strong>
            <span>${escapeHtml(student.name)}</span>
            <small>${escapeHtml(student.className)}</small>
          </button>
        `)
        .join("")
    : `<p>No matching active students found.</p>`;
}

function selectPaymentStudent(studentId) {
  const student = activeStudents().find((item) => item.id === studentId);
  if (!student) return;
  els.paymentStudent.value = student.id;
  els.paymentStudentSearch.value = `${student.rollNo || ""} ${student.name}`.trim();
  els.paymentStudentSelected.textContent = `${student.rollNo || "-"} - ${student.name} (${student.className})`;
  els.paymentStudentResults.innerHTML = "";
}

function renderPayments() {
  const rows = activePayments()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((payment) => {
      const student = activeStudents().find((item) => item.id === payment.studentId);
      return `
        <tr>
          <td>${payment.date}</td>
          <td>${student ? escapeHtml(student.name) : "Removed student"}</td>
          <td>${TERMS[payment.term].label} <small>${TERMS[payment.term].months}</small></td>
          <td>${money.format(payment.amount)}</td>
          <td><button class="secondary" type="button" data-print-receipt="${payment.id}">Print</button></td>
        <td class="actions admin-only"><button class="danger" type="button" data-delete-payment="${payment.id}">Delete</button></td>
      </tr>
    `;
    })
    .join("");

  els.paymentRows.innerHTML = rows || emptyRow(6);
}

function renderStaff() {
  const rows = activeStaff()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((staff) => `
      <tr>
        <td><strong>${escapeHtml(staff.name)}</strong></td>
        <td>${escapeHtml(staff.type || "-")}</td>
        <td>${escapeHtml(staff.designation || staff.role || "-")}</td>
        <td>${escapeHtml(staff.joinDate || "-")}</td>
        <td>${escapeHtml(staff.subject || "-")}</td>
        <td>${escapeHtml(staff.contactNumber || "-")}<br><small>${escapeHtml(staff.phoneNumber || "")}</small></td>
        <td>${escapeHtml(staff.emergencyContact || "-")}</td>
        <td>${escapeHtml(staff.bloodGroup || "-")}</td>
        <td>${money.format(staff.standardSalary)}</td>
        <td>${escapeHtml(staff.address || "-")}</td>
        <td><span class="pill clear">Active</span></td>
        <td class="actions admin-only"><button class="secondary" type="button" data-edit-staff="${staff.id}">Edit</button><button class="secondary" type="button" data-resign-staff="${staff.id}">Mark resigned</button><button class="danger" type="button" data-delete-staff="${staff.id}">Delete</button></td>
      </tr>
    `)
    .join("");

  els.staffRows.innerHTML = rows || emptyRow(12);
}

function renderInactiveStaff() {
  const query = els.inactiveStaffSearch.value.trim().toLowerCase();
  const rows = inactiveStaff()
    .filter((staff) => {
      const text = `${staff.name} ${staff.designation} ${staff.subject} ${staff.contactNumber} ${staff.phoneNumber}`.toLowerCase();
      return text.includes(query);
    })
    .sort((a, b) => (b.resignedDate || "").localeCompare(a.resignedDate || "") || a.name.localeCompare(b.name))
    .map((staff) => `
      <tr>
        <td>${escapeHtml(staff.resignedDate || "-")}</td>
        <td><strong>${escapeHtml(staff.name)}</strong></td>
        <td>${escapeHtml(staff.type || "-")}</td>
        <td>${escapeHtml(staff.designation || staff.role || "-")}</td>
        <td>${escapeHtml(staff.joinDate || "-")}</td>
        <td>${escapeHtml(staff.subject || "-")}</td>
        <td>${escapeHtml(staff.contactNumber || "-")}<br><small>${escapeHtml(staff.phoneNumber || "")}</small></td>
        <td>${escapeHtml(staff.emergencyContact || "-")}</td>
        <td>${escapeHtml(staff.bloodGroup || "-")}</td>
        <td>${money.format(staff.standardSalary)}</td>
        <td>${escapeHtml(staff.address || "-")}</td>
      </tr>
    `)
    .join("");

  els.inactiveStaffRows.innerHTML = rows || emptyRow(11);
}

function renderSalaryStaffOptions() {
  const staff = activeStaff();
  els.salaryStaff.innerHTML = staff.length
    ? staff
        .map((item) => `<option value="${item.id}">${escapeHtml(item.name)} - ${escapeHtml(item.designation || item.role || "Staff")}</option>`)
        .join("")
    : `<option value="">Add staff first</option>`;
  els.staffLeaveStaff.innerHTML = staff.length
    ? staff
        .map((item) => `<option value="${item.id}">${escapeHtml(item.name)} - ${escapeHtml(item.designation || item.role || "Staff")}</option>`)
        .join("")
    : `<option value="">Add staff first</option>`;
  fillSalaryAmountFromStaff();
  updateSalaryLeaveSummary();
}

function fillSalaryAmountFromStaff() {
  const staff = activeStaff().find((item) => item.id === els.salaryStaff.value);
  const salaryAmount = document.querySelector("#salaryAmount");
  if (staff && !salaryAmount.value) salaryAmount.value = staff.standardSalary;
}

function updateSalaryLeaveSummary() {
  if (!els.salaryLeaveSummary) return;
  const staffId = els.salaryStaff.value;
  const month = els.salaryMonth.value;
  const leaves = staffId && month ? staffLeaveDaysForMonth(staffId, month) : 0;
  els.salaryLeaveSummary.textContent = `No. of work days: ${workDaysFromLeaves(leaves)} | Leaves: ${leaves}`;
}

function renderStaffLeaveCalendar() {
  if (!els.staffLeaveCalendar) return;
  const monthKey = els.staffLeaveMonth.value || currentMonthValue();
  const [year, month] = monthKey.split("-").map(Number);
  const firstDay = new Date(year, month - 1, 1).getDay();
  const daysInMonth = new Date(year, month, 0).getDate();
  const selected = new Set(selectedStaffLeaveDates);
  const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    .map((day) => `<span class="calendar-weekday">${day}</span>`)
    .join("");
  const blanks = Array.from({ length: firstDay }, () => `<span class="calendar-blank"></span>`).join("");
  const days = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    const date = `${monthKey}-${String(day).padStart(2, "0")}`;
    return `<button class="${selected.has(date) ? "selected" : ""}" type="button" data-leave-date="${date}">${day}</button>`;
  }).join("");
  els.staffLeaveCalendar.innerHTML = weekdayLabels + blanks + days;
  els.staffLeaveDays.value = selectedStaffLeaveDates.length;
  els.staffLeaveCalendarToggle.textContent = selectedStaffLeaveDates.length
    ? `${selectedStaffLeaveDates.length} date${selectedStaffLeaveDates.length === 1 ? "" : "s"} selected`
    : "Open calendar";
}

function renderStaffLeaves() {
  const rows = activeStaffLeaves()
    .sort((a, b) => b.month.localeCompare(a.month) || staffNameById(a.staffId).localeCompare(staffNameById(b.staffId)))
    .map((leave) => `
      <tr>
        <td><strong>${escapeHtml(staffNameById(leave.staffId) || "Removed staff")}</strong></td>
        <td>${formatMonth(leave.month)}</td>
        <td>${workDaysFromLeaves(staffLeaveDaysForMonth(leave.staffId, leave.month))}</td>
        <td>${staffLeaveDates(leave).length || Number(leave.days || 0)}</td>
        <td>${escapeHtml(leave.notes || "-")}</td>
        <td class="actions admin-only"><button class="danger" type="button" data-delete-staff-leave="${leave.id}">Delete</button></td>
      </tr>
    `)
    .join("");

  els.staffLeaveRows.innerHTML = rows || emptyRow(6);
}

function renderSalaries() {
  const rows = activeSalaries()
    .sort((a, b) => b.month.localeCompare(a.month) || salaryStaffName(a).localeCompare(salaryStaffName(b)))
    .map((salary) => {
      const staff = state.staff.find((item) => item.id === salary.staffId);
      return `
        <tr>
          <td><strong>${escapeHtml(staff?.name || salary.teacherName || "Removed staff")}</strong></td>
          <td>${escapeHtml(staff ? staffLabel(staff) : salary.role || "-")}</td>
          <td>${formatMonth(salary.month)}</td>
          <td>
            <strong>${money.format(salaryNetAmount(salary))}</strong>
            <small>Gross ${money.format(salaryGrossAmount(salary))} | Work days ${workDaysFromLeaves(salaryLeaveDays(salary))} | Leaves ${salaryLeaveDays(salary)}</small>
          </td>
          <td><span class="pill ${salary.status === "Paid" ? "paid" : "unpaid"}">${salary.status}</span></td>
          <td><button class="secondary" type="button" data-print-payslip="${salary.id}">Print</button></td>
          <td class="actions admin-only">
            <button class="secondary" type="button" data-toggle-salary="${salary.id}">${salary.status === "Paid" ? "Mark unpaid" : "Mark paid"}</button>
            <button class="danger" type="button" data-delete-salary="${salary.id}">Delete</button>
          </td>
        </tr>
      `;
    })
    .join("");

  els.salaryRows.innerHTML = rows || emptyRow(7);
}

function renderExpenses() {
  const rows = activeExpenses()
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((expense) => `
      <tr>
        <td>${expense.date}</td>
        <td>${escapeHtml(expense.category)}</td>
        <td>${escapeHtml(expense.description)}</td>
        <td>${money.format(expense.amount)}</td>
        <td class="actions admin-only"><button class="danger" type="button" data-delete-expense="${expense.id}">Delete</button></td>
      </tr>
    `)
    .join("");

  els.expenseRows.innerHTML = rows || emptyRow(5);
}

function termDueRows() {
  return activeStudents().flatMap((student) => {
    const amounts = termAmounts(student.annualFee);
    return Object.entries(TERMS)
      .map(([termKey, term]) => {
        const paid = studentPaid(student.id, termKey);
        const due = Math.max(amounts[termKey] - paid, 0);
        return {
          student,
          termKey,
          term,
          termFee: amounts[termKey],
          paid,
          due,
        };
      })
      .filter((row) => row.due > 0);
  });
}

function reminderMessage(row) {
  return `Dear Parent, fee reminder from Rainbow Concept School, Bharath Nagar, Hyderabad. ${row.student.name} has ${TERMS[row.termKey].label} due of ${money.format(row.due)} for academic year ${state.academicYear}. Please clear it at the earliest.`;
}

function smsHref(phone, message) {
  const cleanPhone = String(phone || "").replace(/[^\d+]/g, "");
  return `sms:${cleanPhone}?body=${encodeURIComponent(message)}`;
}

function whatsappHistoryRows() {
  return (state.reminderHistory || [])
    .filter((item) => item.academicYear === state.academicYear)
    .slice(0, 50)
    .map((item) => `
      <tr>
        <td>${escapeHtml(item.sentAt || "-")}</td>
        <td><strong>${escapeHtml(item.studentName || "-")}</strong><br><small>Roll: ${escapeHtml(item.rollNo || "-")}</small></td>
        <td>${escapeHtml(item.phone || "-")}</td>
        <td>${escapeHtml(item.termLabel || item.term || "-")}</td>
        <td>${money.format(item.amountDue || 0)}</td>
        <td><span class="pill clear">${escapeHtml(item.status || "Test mode")}</span></td>
        <td>${escapeHtml(item.message || "-")}</td>
      </tr>
    `)
    .join("");
}

function renderReminders() {
  const rows = termDueRows()
    .sort((a, b) => a.student.className.localeCompare(b.student.className) || a.student.name.localeCompare(b.student.name))
    .map((row) => {
      const message = reminderMessage(row);
      return `
        <tr>
          <td><strong>${escapeHtml(row.student.name)}</strong><br><small>Roll: ${escapeHtml(row.student.rollNo || "-")}</small></td>
          <td>${escapeHtml(row.student.className)}</td>
          <td>${escapeHtml(row.student.parentName || "-")}</td>
          <td>${escapeHtml(row.student.phone1 || "-")}</td>
          <td>${row.term.label}<br><small>${row.term.months}</small></td>
          <td>${money.format(row.termFee)}</td>
          <td>${money.format(row.paid)}</td>
          <td><span class="pill due">${money.format(row.due)}</span></td>
          <td>
            <button class="secondary" type="button" data-whatsapp-reminder="${row.student.id}" data-term="${row.termKey}">Send WhatsApp</button>
            <a class="action-link" href="${smsHref(row.student.phone1, message)}">SMS</a>
          </td>
        </tr>
      `;
    })
    .join("");

  els.reminderRows.innerHTML = rows || emptyRow(9);
  els.whatsappReminderHistoryRows.innerHTML = whatsappHistoryRows() || emptyRow(7);
}

function monthKeyFromDate(value) {
  return String(value || "").slice(0, 7);
}

function monthLabel(monthKey) {
  const [year, month] = monthKey.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, 1, 12)).toLocaleDateString("en-IN", {
    month: "long",
    timeZone: APP_TIME_ZONE,
    year: "numeric",
  });
}

function academicMonthKeys() {
  const startYear = Number(state.academicYear.split("-")[0]) || 2026;
  const startMonth = 5; // June
  const end = new Date(startYear + 1, 5, 1); // Through next June
  const months = [];
  for (let date = new Date(startYear, startMonth, 1); date <= end; date.setMonth(date.getMonth() + 1)) {
    months.push(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`);
  }
  return months;
}

function paymentsThroughMonth(monthKey) {
  return activePayments()
    .filter((payment) => monthKeyFromDate(payment.date) <= monthKey)
    .reduce((sum, payment) => sum + Number(payment.amount), 0);
}

function outstandingFeeDuesAtMonth(monthKey) {
  const totalFees = activeStudents().reduce((sum, student) => sum + Number(student.annualFee), 0);
  return Math.max(totalFees - paymentsThroughMonth(monthKey), 0);
}

function balanceSheetRows() {
  let openingBalance = Number(state.openingBalances[state.academicYear] || 0);
  return academicMonthKeys().map((monthKey) => {
    const feeCollection = activePayments()
      .filter((payment) => monthKeyFromDate(payment.date) === monthKey)
      .reduce((sum, payment) => sum + Number(payment.amount), 0);
    const paidSalaries = activeSalaries()
      .filter((salary) => salary.status === "Paid" && salary.month === monthKey)
      .reduce((sum, salary) => sum + salaryNetAmount(salary), 0);
    const unpaidSalaries = activeSalaries()
      .filter((salary) => salary.status === "Unpaid" && salary.month === monthKey)
      .reduce((sum, salary) => sum + salaryNetAmount(salary), 0);
    const rent = activeExpenses()
      .filter((expense) => expense.category === "Rent" && monthKeyFromDate(expense.date) === monthKey)
      .reduce((sum, expense) => sum + Number(expense.amount), 0);
    const electricity = activeExpenses()
      .filter((expense) => expense.category === "Electricity" && monthKeyFromDate(expense.date) === monthKey)
      .reduce((sum, expense) => sum + Number(expense.amount), 0);
    const other = activeExpenses()
      .filter((expense) => expense.category === "Other" && monthKeyFromDate(expense.date) === monthKey)
      .reduce((sum, expense) => sum + Number(expense.amount), 0);
    const totalExpenses = paidSalaries + rent + electricity + other;
    const profitLoss = feeCollection - totalExpenses;
    const closingBalance = openingBalance + profitLoss;
    const row = {
      monthKey,
      month: monthLabel(monthKey),
      openingBalance,
      feeCollection,
      paidSalaries,
      rent,
      electricity,
      other,
      totalExpenses,
      profitLoss,
      closingBalance,
      unpaidSalaries,
      feeDues: outstandingFeeDuesAtMonth(monthKey),
    };
    openingBalance = closingBalance;
    return row;
  });
}

function balanceSheetTotals(rows = balanceSheetRows()) {
  return {
    feeCollection: rows.reduce((sum, row) => sum + row.feeCollection, 0),
    paidSalaries: rows.reduce((sum, row) => sum + row.paidSalaries, 0),
    rent: rows.reduce((sum, row) => sum + row.rent, 0),
    electricity: rows.reduce((sum, row) => sum + row.electricity, 0),
    other: rows.reduce((sum, row) => sum + row.other, 0),
    totalExpenses: rows.reduce((sum, row) => sum + row.totalExpenses, 0),
    profitLoss: rows.reduce((sum, row) => sum + row.profitLoss, 0),
    closingBalance: rows.length ? rows[rows.length - 1].closingBalance : Number(state.openingBalances[state.academicYear] || 0),
    unpaidSalaries: rows.reduce((sum, row) => sum + row.unpaidSalaries, 0),
    feeDues: rows.length ? rows[rows.length - 1].feeDues : 0,
  };
}

function renderBalanceSheet() {
  const sheetRows = balanceSheetRows();
  const totals = balanceSheetTotals(sheetRows);
  const rows = sheetRows
    .map((row) => `
      <tr>
        <td>${escapeHtml(row.month)}</td>
        <td>${money.format(row.openingBalance)}</td>
        <td>${money.format(row.feeCollection)}</td>
        <td>${money.format(row.totalExpenses)}</td>
        <td>${money.format(row.profitLoss)}</td>
        <td>${money.format(row.closingBalance)}</td>
        <td>${money.format(row.unpaidSalaries)}</td>
        <td>${money.format(row.feeDues)}</td>
      </tr>
    `)
    .join("");
  const totalRow = `
    <tr class="total-row">
      <td>Total</td>
      <td></td>
      <td>${money.format(totals.feeCollection)}</td>
      <td>${money.format(totals.totalExpenses)}</td>
      <td>${money.format(totals.profitLoss)}</td>
      <td>${money.format(totals.closingBalance)}</td>
      <td>${money.format(totals.unpaidSalaries)}</td>
      <td>${money.format(totals.feeDues)}</td>
    </tr>
  `;

  els.balanceSheetReport.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Month</th>
            <th>Opening Balance</th>
            <th>Fee Collection</th>
            <th>Total Expenses</th>
            <th>Profit / Loss</th>
            <th>Closing Balance</th>
            <th>Unpaid Salaries (Net)</th>
            <th>Fee Dues</th>
          </tr>
        </thead>
        <tbody>${rows || emptyRow(8)}${sheetRows.length ? totalRow : ""}</tbody>
      </table>
    </div>
  `;
}

function excelCell(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function downloadBalanceSheetExcel() {
  const headers = [
    "Month",
    "Opening Balance",
    "Fee Collection",
    "Paid Salaries (Net)",
    "Rent",
    "Electricity",
    "Other Expenses",
    "Total Expenses",
    "Profit / Loss",
    "Closing Balance",
    "Unpaid Salary Liability (Net)",
    "Outstanding Fee Dues",
  ];
  const rows = balanceSheetRows();
  const totals = balanceSheetTotals(rows);
  const tableRows = rows
    .map((row) => `
      <tr>
        <td>${excelCell(row.month)}</td>
        <td>${row.openingBalance}</td>
        <td>${row.feeCollection}</td>
        <td>${row.paidSalaries}</td>
        <td>${row.rent}</td>
        <td>${row.electricity}</td>
        <td>${row.other}</td>
        <td>${row.totalExpenses}</td>
        <td>${row.profitLoss}</td>
        <td>${row.closingBalance}</td>
        <td>${row.unpaidSalaries}</td>
        <td>${row.feeDues}</td>
      </tr>
    `)
    .join("");
  const totalRow = `
    <tr>
      <td><strong>Total</strong></td>
      <td></td>
      <td><strong>${totals.feeCollection}</strong></td>
      <td><strong>${totals.paidSalaries}</strong></td>
      <td><strong>${totals.rent}</strong></td>
      <td><strong>${totals.electricity}</strong></td>
      <td><strong>${totals.other}</strong></td>
      <td><strong>${totals.totalExpenses}</strong></td>
      <td><strong>${totals.profitLoss}</strong></td>
      <td><strong>${totals.closingBalance}</strong></td>
      <td><strong>${totals.unpaidSalaries}</strong></td>
      <td><strong>${totals.feeDues}</strong></td>
    </tr>
  `;
  const html = `
    <html>
      <head><meta charset="utf-8" /></head>
      <body>
        <h2>Rainbow Concept School, Bharath Nagar, Hyderabad</h2>
        <h3>Balance Sheet - ${excelCell(state.academicYear)}</h3>
        <table border="1">
          <thead><tr>${headers.map((header) => `<th>${excelCell(header)}</th>`).join("")}</tr></thead>
          <tbody>${tableRows}${totalRow}</tbody>
        </table>
        <p><strong>Total Revenues:</strong> ${totals.feeCollection}</p>
        <p><strong>Total Expenses:</strong> ${totals.totalExpenses}</p>
        <p><strong>Net Profit / Loss:</strong> ${totals.profitLoss}</p>
      </body>
    </html>
  `;
  const blob = new Blob([html], { type: "application/vnd.ms-excel" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `Rainbow-Balance-Sheet-${state.academicYear}.xls`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function downloadMonthlyBalanceSheetExcel() {
  const monthKey = els.balanceSheetMonth.value;
  const row = balanceSheetRows().find((item) => item.monthKey === monthKey);
  if (!row) return;
  const headers = [
    "Month",
    "Opening Balance",
    "Fee Collection",
    "Paid Salaries (Net)",
    "Rent",
    "Electricity",
    "Other Expenses",
    "Total Expenses",
    "Profit / Loss",
    "Closing Balance",
    "Unpaid Salary Liability (Net)",
    "Outstanding Fee Dues",
  ];
  const html = `
    <html>
      <head><meta charset="utf-8" /></head>
      <body>
        <h2>Rainbow Concept School, Bharath Nagar, Hyderabad</h2>
        <h3>Monthly Balance Sheet - ${excelCell(row.month)} (${excelCell(state.academicYear)})</h3>
        <table border="1">
          <thead><tr>${headers.map((header) => `<th>${excelCell(header)}</th>`).join("")}</tr></thead>
          <tbody>
            <tr>
              <td>${excelCell(row.month)}</td>
              <td>${row.openingBalance}</td>
              <td>${row.feeCollection}</td>
              <td>${row.paidSalaries}</td>
              <td>${row.rent}</td>
              <td>${row.electricity}</td>
              <td>${row.other}</td>
              <td>${row.totalExpenses}</td>
              <td>${row.profitLoss}</td>
              <td>${row.closingBalance}</td>
              <td>${row.unpaidSalaries}</td>
              <td>${row.feeDues}</td>
            </tr>
            <tr>
              <td><strong>Total</strong></td>
              <td></td>
              <td><strong>${row.feeCollection}</strong></td>
              <td><strong>${row.paidSalaries}</strong></td>
              <td><strong>${row.rent}</strong></td>
              <td><strong>${row.electricity}</strong></td>
              <td><strong>${row.other}</strong></td>
              <td><strong>${row.totalExpenses}</strong></td>
              <td><strong>${row.profitLoss}</strong></td>
              <td><strong>${row.closingBalance}</strong></td>
              <td><strong>${row.unpaidSalaries}</strong></td>
              <td><strong>${row.feeDues}</strong></td>
            </tr>
          </tbody>
        </table>
        <p><strong>Total Revenues:</strong> ${row.feeCollection}</p>
        <p><strong>Total Expenses:</strong> ${row.totalExpenses}</p>
        <p><strong>Net Profit / Loss:</strong> ${row.profitLoss}</p>
      </body>
    </html>
  `;
  const blob = new Blob([html], { type: "application/vnd.ms-excel" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `Rainbow-Balance-Sheet-${state.academicYear}-${monthKey}.xls`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function renderReports() {
  const payments = activePayments();
  const expenses = activeExpenses();
  const salaries = activeSalaries();
  const totalCollected = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  els.termReport.innerHTML = Object.entries(TERMS)
    .map(([key, term]) => {
      const value = payments
        .filter((payment) => payment.term === key)
        .reduce((sum, payment) => sum + Number(payment.amount), 0);
      return barRow(`${term.label} (${term.months})`, value, totalCollected);
    })
    .join("");

  const paidSalaries = salaries
    .filter((salary) => salary.status === "Paid")
    .reduce((sum, salary) => sum + salaryNetAmount(salary), 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount), 0) + paidSalaries;
  els.expenseReport.innerHTML = ["Paid Salaries", "Rent", "Electricity", "Other"]
    .map((category) => {
      const value =
        category === "Paid Salaries"
          ? paidSalaries
          : expenses
              .filter((expense) => expense.category === category)
              .reduce((sum, expense) => sum + Number(expense.amount), 0);
      return barRow(category, value, totalExpenses);
    })
    .join("");

  const paidSalaryTotal = paidSalaries;
  const unpaidSalaryTotal = salaries
    .filter((salary) => salary.status === "Unpaid")
    .reduce((sum, salary) => sum + salaryNetAmount(salary), 0);
  els.salaryReport.innerHTML = `
    ${barRow("Paid salaries (net)", paidSalaryTotal, paidSalaryTotal + unpaidSalaryTotal)}
    ${barRow("Unpaid salaries (net)", unpaidSalaryTotal, paidSalaryTotal + unpaidSalaryTotal)}
  `;

  const dueRows = activeStudents()
    .map((student) => ({
      ...student,
      due: Math.max(Number(student.annualFee) - studentPaid(student.id), 0),
    }))
    .filter((student) => student.due > 0)
    .sort((a, b) => b.due - a.due)
    .map((student) => `
      <tr>
        <td>${escapeHtml(student.name)}</td>
        <td>${escapeHtml(student.className)}</td>
        <td>${money.format(student.annualFee)}</td>
        <td>${money.format(studentPaid(student.id))}</td>
        <td><span class="pill due">${money.format(student.due)}</span></td>
      </tr>
    `)
    .join("");

  els.duesReport.innerHTML = `
    <div class="table-wrap">
      <table>
        <thead><tr><th>Student</th><th>Class</th><th>Annual Fee</th><th>Paid</th><th>Due</th></tr></thead>
        <tbody>${dueRows || emptyRow(5)}</tbody>
      </table>
    </div>
  `;
  renderBalanceSheet();
}

function barRow(label, value, total) {
  const percent = total ? Math.round((value / total) * 100) : 0;
  return `
    <div class="bar-row">
      <div class="bar-label"><strong>${escapeHtml(label)}</strong><span>${money.format(value)}</span></div>
      <div class="bar" aria-label="${escapeHtml(label)} ${percent}%"><span style="width: ${percent}%"></span></div>
    </div>
  `;
}

function emptyRow(colspan) {
  return `<tr><td colspan="${colspan}" class="empty">No records yet.</td></tr>`;
}

function indiaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: APP_TIME_ZONE,
    year: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return {
    day: Number(values.day),
    month: Number(values.month),
    year: Number(values.year),
  };
}

function indiaDateInputValue(date = new Date()) {
  const parts = indiaDateParts(date);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

function indiaDisplayDate(date = new Date()) {
  const parts = indiaDateParts(date);
  return `${String(parts.day).padStart(2, "0")}-${String(parts.month).padStart(2, "0")}-${parts.year} ${APP_TIME_ZONE_LABEL}`;
}

function renderAll() {
  renderSummary();
  renderStudents();
  renderTcRecords();
  renderPaymentOptions();
  renderPayments();
  renderStaff();
  renderInactiveStaff();
  renderSalaryStaffOptions();
  renderStaffLeaveCalendar();
  renderStaffLeaves();
  renderSalaries();
  renderExpenses();
  renderReminders();
  renderAccount();
  renderUsers();
  renderReports();
  renderEmailGatewayStatus();
  applyRolePermissions();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function todayInputValue() {
  return indiaDateInputValue();
}

function currentMonthValue() {
  return indiaDateInputValue().slice(0, 7);
}

function formatMonth(value) {
  if (!value) return "-";
  const [year, month] = value.split("-");
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, 1, 12));
  return date.toLocaleDateString("en-IN", { month: "long", timeZone: APP_TIME_ZONE, year: "numeric" });
}

function staffLabel(staff) {
  const subject = staff.subject ? ` / ${staff.subject}` : "";
  return `${staff.designation || staff.role || staff.type || "Staff"}${subject}`;
}

function salaryStaffName(salary) {
  const staff = state.staff.find((item) => item.id === salary.staffId);
  return staff?.name || salary.teacherName || "";
}

function staffNameById(staffId) {
  const staff = state.staff.find((item) => item.id === staffId);
  return staff?.name || "";
}

function studentFormValues(existing = {}) {
  return {
    ...existing,
    name: document.querySelector("#studentName").value.trim(),
    className: document.querySelector("#studentClass").value.trim(),
    parentName: document.querySelector("#studentParent").value.trim(),
    phone1: document.querySelector("#studentPhone1").value.trim(),
    phone2: document.querySelector("#studentPhone2").value.trim(),
    address: document.querySelector("#studentAddress").value.trim(),
    emergencyContact: document.querySelector("#studentEmergency").value.trim(),
    bloodGroup: document.querySelector("#studentBloodGroup").value.trim(),
    annualFee: Number(document.querySelector("#studentFee").value),
    academicYear: existing.academicYear || state.academicYear,
  };
}

function staffFormValues(existing = {}) {
  return {
    ...existing,
    type: document.querySelector("#staffType").value,
    name: document.querySelector("#staffName").value.trim(),
    designation: document.querySelector("#staffDesignation").value.trim(),
    joinDate: document.querySelector("#staffJoinDate").value,
    subject: document.querySelector("#staffSubject").value.trim(),
    contactNumber: document.querySelector("#staffContact").value.trim(),
    phoneNumber: document.querySelector("#staffPhone").value.trim(),
    address: document.querySelector("#staffAddress").value.trim(),
    emergencyContact: document.querySelector("#staffEmergency").value.trim(),
    bloodGroup: document.querySelector("#staffBloodGroup").value.trim(),
    standardSalary: Number(document.querySelector("#staffStandardSalary").value),
    academicYear: existing.academicYear || state.academicYear,
  };
}

function resetStudentEditMode() {
  delete els.studentForm.dataset.editId;
  els.studentForm.querySelector('button[type="submit"]').textContent = "Add student";
}

function resetStaffEditMode() {
  delete els.staffForm.dataset.editId;
  els.staffForm.querySelector('button[type="submit"]').textContent = "Add staff";
}

function editStudent(studentId) {
  if (!isAdmin()) return;
  const student = state.students.find((item) => item.id === studentId);
  if (!student) return;
  els.studentForm.dataset.editId = student.id;
  document.querySelector("#studentName").value = student.name || "";
  document.querySelector("#studentClass").value = student.className || "";
  document.querySelector("#studentParent").value = student.parentName || "";
  document.querySelector("#studentPhone1").value = student.phone1 || "";
  document.querySelector("#studentPhone2").value = student.phone2 || "";
  document.querySelector("#studentAddress").value = student.address || "";
  document.querySelector("#studentEmergency").value = student.emergencyContact || "";
  document.querySelector("#studentBloodGroup").value = student.bloodGroup || "";
  document.querySelector("#studentFee").value = student.annualFee || 0;
  els.studentForm.querySelector('button[type="submit"]').textContent = "Update student";
  els.studentForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function editStaff(staffId) {
  if (!isAdmin()) return;
  const staff = state.staff.find((item) => item.id === staffId);
  if (!staff) return;
  els.staffForm.dataset.editId = staff.id;
  document.querySelector("#staffType").value = staff.type || "Teaching";
  document.querySelector("#staffName").value = staff.name || "";
  document.querySelector("#staffDesignation").value = staff.designation || staff.role || "";
  document.querySelector("#staffJoinDate").value = staff.joinDate || "";
  document.querySelector("#staffSubject").value = staff.subject || "";
  document.querySelector("#staffContact").value = staff.contactNumber || "";
  document.querySelector("#staffPhone").value = staff.phoneNumber || "";
  document.querySelector("#staffAddress").value = staff.address || "";
  document.querySelector("#staffEmergency").value = staff.emergencyContact || "";
  document.querySelector("#staffBloodGroup").value = staff.bloodGroup || "";
  document.querySelector("#staffStandardSalary").value = staff.standardSalary || "";
  els.staffForm.querySelector('button[type="submit"]').textContent = "Update staff";
  els.staffForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function receiptNumber(payment) {
  return `RCS-${state.academicYear}-${activePayments().findIndex((item) => item.id === payment.id) + 1}`.replaceAll("/", "-");
}

function paymentReceiptHtml(paymentId) {
  const payment = state.payments.find((item) => item.id === paymentId);
  if (!payment) return "";
  const student = state.students.find((item) => item.id === payment.studentId);
  const totalPaid = student ? studentPaid(student.id) : Number(payment.amount);
  const totalFee = Number(student?.annualFee || 0);
  const balance = Math.max(totalFee - totalPaid, 0);

  return `
    <article class="receipt">
      <header>
        <img src="assets/logo.jpg" alt="Rainbow Concept School logo" />
        <div>
          <h2>Rainbow Concept School</h2>
          <p>Bharath Nagar, Hyderabad</p>
          <p class="registration-line">____________________</p>
          <strong>Fee Paid Receipt</strong>
        </div>
      </header>
      <div class="receipt-meta">
        <span>Receipt No: <strong>${escapeHtml(receiptNumber(payment))}</strong></span>
        <span>Date: <strong>${escapeHtml(payment.date)}</strong></span>
      </div>
      <table>
        <tbody>
          <tr><th>Student</th><td>${escapeHtml(student?.name || "Removed student")}</td><th>Roll No.</th><td>${escapeHtml(student?.rollNo || "-")}</td></tr>
          <tr><th>Class</th><td>${escapeHtml(student?.className || "-")}</td><th>Parent</th><td>${escapeHtml(student?.parentName || "-")}</td></tr>
          <tr><th>Term</th><td>${TERMS[payment.term].label} (${TERMS[payment.term].months})</td><th>Academic Year</th><td>${escapeHtml(payment.academicYear)}</td></tr>
          <tr><th>Amount Paid</th><td>${money.format(payment.amount)}</td><th>Balance Due</th><td>${money.format(balance)}</td></tr>
        </tbody>
      </table>
      <footer>
        <span>Received by</span>
        <span>Parent signature</span>
      </footer>
    </article>
  `;
}

function salaryYtdPaid(staffId, throughMonth) {
  return activeSalaries()
    .filter((salary) => salary.staffId === staffId && salary.status === "Paid" && salary.month <= throughMonth)
    .reduce((sum, salary) => sum + salaryNetAmount(salary), 0);
}

function salaryYtdGross(staffId, throughMonth) {
  return activeSalaries()
    .filter((salary) => salary.staffId === staffId && salary.status === "Paid" && salary.month <= throughMonth)
    .reduce((sum, salary) => sum + salaryGrossAmount(salary), 0);
}

function payslipNumber(salary) {
  return `RCS-PAY-${state.academicYear}-${activeSalaries().findIndex((item) => item.id === salary.id) + 1}`.replaceAll("/", "-");
}

function payslipHtml(salaryId) {
  const salary = state.salaries.find((item) => item.id === salaryId);
  if (!salary) return "";
  const staff = state.staff.find((item) => item.id === salary.staffId);
  const grossAmount = salaryGrossAmount(salary);
  const leaveDays = salaryLeaveDays(salary);
  const workDays = workDaysFromLeaves(leaveDays);
  const leaveDeduction = salaryLeaveDeduction(salary);
  const netAmount = salaryNetAmount(salary);
  const ytdPaid = salaryYtdPaid(salary.staffId, salary.month);
  const ytdGross = salaryYtdGross(salary.staffId, salary.month);
  const hra = Number(salary.hra || 0);
  const esi = Number(salary.esi || 0);
  const tax = Number(salary.tax || 0);
  return `
    <article class="receipt payslip">
      <header>
        <img src="assets/logo.jpg" alt="Rainbow Concept School logo" />
        <div>
          <h2>Rainbow Concept School</h2>
          <p>Bharath Nagar, Hyderabad</p>
          <p class="registration-line">____________________</p>
          <strong>Salary Pay Slip</strong>
        </div>
      </header>
      <div class="receipt-meta">
        <span>Payslip No: <strong>${escapeHtml(payslipNumber(salary))}</strong></span>
        <span>Generated: <strong>${escapeHtml(indiaDisplayDate())}</strong></span>
      </div>
      <table>
        <tbody>
          <tr><th>Staff Name</th><td>${escapeHtml(staff?.name || "Removed staff")}</td><th>Designation</th><td>${escapeHtml(staff ? staffLabel(staff) : "-")}</td></tr>
          <tr><th>Staff Type</th><td>${escapeHtml(staff?.type || "-")}</td><th>Date of Joining</th><td>${escapeHtml(staff?.joinDate || "-")}</td></tr>
          <tr><th>Leaves</th><td>${leaveDays}</td><th>Worked Days</th><td>${workDays}</td></tr>
          <tr><th>Salary for the Month</th><td>${formatMonth(salary.month)}</td><th>Academic Year</th><td>${escapeHtml(salary.academicYear)}</td></tr>
        </tbody>
      </table>
      <table class="payslip-salary-table">
        <thead>
          <tr><th colspan="2">Monthly Salary</th><th colspan="2">YTD Salaries Accumulated</th></tr>
        </thead>
        <tbody>
          <tr><th>Basic Salary</th><td>${money.format(grossAmount)}</td><th>Gross Salary</th><td>${money.format(ytdGross)}</td></tr>
          <tr><th>HRA</th><td>${money.format(hra)}</td><th>HRA</th><td>${money.format(0)}</td></tr>
          <tr><th>ESI</th><td>${money.format(esi)}</td><th>ESI</th><td>${money.format(0)}</td></tr>
          <tr><th>Tax Deductions</th><td>${money.format(tax)}</td><th>Tax</th><td>${money.format(0)}</td></tr>
          <tr><th>Leave Deduction</th><td>${money.format(leaveDeduction)}</td><th>YTD Paid Salary</th><td>${money.format(ytdPaid)}</td></tr>
          <tr><th>Net Salary Payable</th><td>${money.format(netAmount)}</td><th>Status</th><td>${escapeHtml(salary.status)}</td></tr>
        </tbody>
      </table>
      <footer>
        <span>Authorized signature</span>
        <span>Staff signature</span>
      </footer>
    </article>
  `;
}

function printReceipt(paymentId) {
  els.receiptPrintArea.innerHTML = paymentReceiptHtml(paymentId);
  document.body.classList.add("receipt-printing");
  window.print();
  document.body.classList.remove("receipt-printing");
}

function printPayslip(salaryId) {
  els.receiptPrintArea.innerHTML = payslipHtml(salaryId);
  document.body.classList.add("receipt-printing");
  window.print();
  document.body.classList.remove("receipt-printing");
}

function printRemindersOnly() {
  document.body.classList.add("reminders-printing");
  window.print();
  document.body.classList.remove("reminders-printing");
}

function isAdmin() {
  return currentRole === "admin" || currentRole === "superadmin";
}

function canUseTab(tab) {
  if (!currentRole) return false;
  if (mustChangePassword && tab.dataset.tab !== "myAccount") return false;
  return (tab.dataset.roles || "admin").split(" ").includes(currentRole);
}

function landingTabForRole() {
  if (mustChangePassword) return "myAccount";
  return {
    admin: "students",
    staff: "payments",
    superadmin: "userManagement",
  }[currentRole] || "myAccount";
}

function activateTab(tabId) {
  const tab = document.querySelector(`.tab[data-tab="${tabId}"]`);
  if (!tab || !canUseTab(tab)) return false;
  document.querySelectorAll(".tab, .panel").forEach((item) => item.classList.remove("active"));
  tab.classList.add("active");
  document.querySelector(`#${tab.dataset.tab}`).classList.add("active");
  return true;
}

function showAllowedDefaultTab() {
  if (activateTab(landingTabForRole())) return;
  const firstTab = [...document.querySelectorAll(".tab")].find((tab) => canUseTab(tab));
  document.querySelectorAll(".tab, .panel").forEach((item) => item.classList.remove("active"));
  if (firstTab) {
    firstTab.classList.add("active");
    document.querySelector(`#${firstTab.dataset.tab}`).classList.add("active");
  }
}

function applyRolePermissions() {
  document.body.classList.toggle("logged-in", Boolean(currentRole));
  document.body.classList.toggle("admin-user", isAdmin());
  document.body.classList.toggle("super-admin-user", currentRole === "superadmin");
  document.body.classList.toggle("staff-user", currentRole === "staff");
  els.signedInAs.textContent = currentRole ? `Signed in as ${roleLabel(currentRole)}${currentUserName ? ` - ${currentUserName}` : ""}${mustChangePassword ? " - Password change required" : ""}` : "Not signed in";

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.hidden = currentRole ? !canUseTab(tab) : true;
  });

  document.querySelectorAll(".panel.active").forEach((panel) => {
    const tab = document.querySelector(`.tab[data-tab="${panel.id}"]`);
    if (!tab || !canUseTab(tab)) showAllowedDefaultTab();
  });
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    if (!canUseTab(tab)) return;
    activateTab(tab.dataset.tab);
  });
});

els.showForgotPassword.addEventListener("click", () => {
  els.forgotPasswordForm.classList.toggle("hidden");
  els.forgotMessage.textContent = "";
  if (!els.forgotPasswordForm.classList.contains("hidden")) {
    els.forgotUsername.value = els.loginUsername.value.trim();
    els.forgotUsername.focus();
  }
});

els.requestOtpButton.addEventListener("click", async () => {
  els.forgotMessage.textContent = "";
  try {
    const result = await apiFetch("/api/forgot-password/request", {
      body: JSON.stringify({
        channel: els.forgotChannel.value,
        username: els.forgotUsername.value.trim(),
      }),
      method: "POST",
    });
    els.forgotMessage.textContent = result.otp
      ? `${result.message} OTP: ${result.otp}`
      : result.message || "If the user exists, an OTP has been prepared.";
  } catch (error) {
    els.forgotMessage.textContent = error.message || "Could not request OTP.";
  }
});

els.forgotPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  els.forgotMessage.textContent = "";
  try {
    const result = await apiFetch("/api/forgot-password/verify", {
      body: JSON.stringify({
        newPassword: els.forgotNewPassword.value,
        otp: els.forgotOtp.value,
        username: els.forgotUsername.value.trim(),
      }),
      method: "POST",
    });
    els.forgotPasswordForm.reset();
    els.forgotMessage.textContent = result.message || "Password reset successfully.";
  } catch (error) {
    els.forgotMessage.textContent = error.message || "Could not reset password.";
  }
});

els.accountForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  els.accountMessage.textContent = "";
  if (els.accountNewPassword.value !== els.accountConfirmPassword.value) {
    els.accountMessage.textContent = "New password and confirm password must match.";
    return;
  }
  try {
    const result = await apiFetch("/api/account/password", {
      body: JSON.stringify({
        currentPassword: els.accountCurrentPassword.value,
        email: els.accountEmail.value.trim(),
        mobile: els.accountMobile.value.trim(),
        newPassword: els.accountNewPassword.value,
      }),
      method: "POST",
    });
    currentUserEmail = result.user?.email || els.accountEmail.value.trim();
    currentUserMobile = result.user?.mobile || els.accountMobile.value.trim();
    mustChangePassword = false;
    sessionStorage.setItem(`${SESSION_KEY}-email`, currentUserEmail);
    sessionStorage.setItem(`${SESSION_KEY}-mobile`, currentUserMobile);
    sessionStorage.setItem(`${SESSION_KEY}-must-change`, "false");
    els.accountForm.reset();
    renderAccount();
    await loadStateFromServer();
    showAllowedDefaultTab();
    els.accountMessage.textContent = "Account updated. You can now use the app.";
  } catch (error) {
    els.accountMessage.textContent = error.message || "Could not update account.";
  }
});

els.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  try {
    const login = await apiFetch("/api/login", {
      body: JSON.stringify({ password: els.loginPassword.value, username: els.loginUsername.value }),
      method: "POST",
    });
    storeSessionUser({ ...login, name: login.name || els.loginUsername.value });
    els.loginUsername.value = "";
    els.loginPassword.value = "";
    els.loginMessage.textContent = "";
    await loadStateFromServer();
    if (mustChangePassword) {
      activateTab("myAccount");
      alert("Please change your temporary password and update your recovery email and mobile number.");
    } else {
      showAllowedDefaultTab();
    }
    applyRolePermissions();
  } catch (error) {
    els.loginMessage.textContent = error.message || "Invalid password.";
    return;
  }
});

els.logoutButton.addEventListener("click", () => {
  if (authToken) {
    apiFetch("/api/logout", { method: "POST" }).catch(() => {});
  }
  clearSessionUser();
  els.studentForm.reset();
  els.staffForm.reset();
  resetStudentEditMode();
  resetStaffEditMode();
  if (els.userForm) resetUserForm();
  document.querySelectorAll(".tab, .panel").forEach((item) => item.classList.remove("active"));
  applyRolePermissions();
});

els.academicYear.addEventListener("change", () => {
  state.academicYear = els.academicYear.value;
  els.openingBalance.value = state.openingBalances[state.academicYear] || 0;
  renderBalanceSheetMonthOptions();
  saveState();
  renderAll();
});

els.openingBalance.addEventListener("input", () => {
  state.openingBalances[state.academicYear] = Number(els.openingBalance.value || 0);
  saveState();
  renderReports();
});

els.studentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const editId = els.studentForm.dataset.editId;
  if (editId) {
    if (!isAdmin()) {
      alert("Only Admin can modify student records.");
      return;
    }
    state.students = state.students.map((student) =>
      student.id === editId ? studentFormValues(student) : student,
    );
  } else {
    state.students.push(studentFormValues({ id: uid(), rollNo: nextRollNumber() }));
  }
  saveState();
  els.studentForm.reset();
  resetStudentEditMode();
  renderAll();
});

els.paymentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!els.paymentStudent.value) return;
  state.payments.push({
    id: uid(),
    studentId: els.paymentStudent.value,
    term: document.querySelector("#paymentTerm").value,
    amount: Number(document.querySelector("#paymentAmount").value),
    date: els.paymentDate.value,
    academicYear: state.academicYear,
  });
  saveState();
  els.paymentForm.reset();
  els.paymentStudent.value = "";
  els.paymentStudentSearch.value = "";
  els.paymentStudentSelected.textContent = "No student selected";
  els.paymentStudentResults.innerHTML = "";
  els.paymentDate.value = todayInputValue();
  renderAll();
});

els.staffForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const editId = els.staffForm.dataset.editId;
  if (editId) {
    if (!isAdmin()) {
      alert("Only Admin can modify staff records.");
      return;
    }
    state.staff = state.staff.map((staff) =>
      staff.id === editId ? staffFormValues(staff) : staff,
    );
  } else {
    state.staff.push(staffFormValues({ id: uid() }));
  }
  saveState();
  els.staffForm.reset();
  resetStaffEditMode();
  renderAll();
});

els.staffLeaveForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isAdmin()) return;
  const staff = activeStaff().find((item) => item.id === els.staffLeaveStaff.value);
  if (!staff) return;
  if (!selectedStaffLeaveDates.length) {
    alert("Please select one or more leave dates from the calendar.");
    return;
  }
  state.staffLeaves.push({
    id: uid(),
    staffId: staff.id,
    month: els.staffLeaveMonth.value,
    date: selectedStaffLeaveDates[0],
    dates: [...selectedStaffLeaveDates],
    days: selectedStaffLeaveDates.length,
    notes: document.querySelector("#staffLeaveNotes").value.trim(),
    academicYear: state.academicYear,
  });
  saveState();
  els.staffLeaveForm.reset();
  els.staffLeaveMonth.value = currentMonthValue();
  selectedStaffLeaveDates = [];
  els.staffLeaveCalendarField.classList.remove("open");
  renderStaffLeaveCalendar();
  updateSalaryLeaveSummary();
  renderAll();
});

els.salaryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isAdmin()) return;
  const staff = activeStaff().find((item) => item.id === els.salaryStaff.value);
  if (!staff) return;
  const grossAmount = Number(document.querySelector("#salaryAmount").value);
  const leaveDays = staffLeaveDaysForMonth(staff.id, els.salaryMonth.value);
  const workDays = workDaysFromLeaves(leaveDays);
  const leaveDeduction = (grossAmount / 30) * leaveDays;
  const netAmount = Math.max(grossAmount - leaveDeduction, 0);
  state.salaries.push({
    id: uid(),
    staffId: staff.id,
    month: els.salaryMonth.value,
    amount: grossAmount,
    grossAmount,
    leaveDays,
    workDays,
    leaveSource: "staffLeaves",
    leaveDeduction,
    netAmount,
    status: document.querySelector("#salaryStatus").value,
    academicYear: state.academicYear,
  });
  saveState();
  els.salaryForm.reset();
  els.salaryMonth.value = currentMonthValue();
  updateSalaryLeaveSummary();
  renderAll();
});

els.salaryStaff.addEventListener("change", () => {
  document.querySelector("#salaryAmount").value = "";
  fillSalaryAmountFromStaff();
  updateSalaryLeaveSummary();
});

els.salaryMonth.addEventListener("change", updateSalaryLeaveSummary);

els.staffLeaveMonth.addEventListener("change", () => {
  selectedStaffLeaveDates = [];
  els.staffLeaveCalendarField.classList.remove("open");
  renderStaffLeaveCalendar();
});

els.expenseForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!isAdmin()) return;
  state.expenses.push({
    id: uid(),
    category: document.querySelector("#expenseCategory").value,
    description: document.querySelector("#expenseDescription").value.trim(),
    amount: Number(document.querySelector("#expenseAmount").value),
    date: els.expenseDate.value,
    academicYear: state.academicYear,
  });
  saveState();
  els.expenseForm.reset();
  els.expenseDate.value = todayInputValue();
  renderAll();
});

document.body.addEventListener("click", (event) => {
  if (!isAdmin() && (event.target.dataset.editStudent || event.target.dataset.deleteStudent || event.target.dataset.issueTc || event.target.dataset.deletePayment || event.target.dataset.editStaff || event.target.dataset.deleteStaff || event.target.dataset.resignStaff || event.target.dataset.deleteStaffLeave || event.target.dataset.deleteSalary || event.target.dataset.toggleSalary || event.target.dataset.deleteExpense)) {
    return;
  }

  const editStudentId = event.target.dataset.editStudent;
  const studentId = event.target.dataset.deleteStudent;
  const issueTcId = event.target.dataset.issueTc;
  const paymentId = event.target.dataset.deletePayment;
  const editStaffId = event.target.dataset.editStaff;
  const staffId = event.target.dataset.deleteStaff;
  const resignStaffId = event.target.dataset.resignStaff;
  const staffLeaveId = event.target.dataset.deleteStaffLeave;
  const salaryId = event.target.dataset.deleteSalary;
  const toggleSalaryId = event.target.dataset.toggleSalary;
  const expenseId = event.target.dataset.deleteExpense;
  const printReceiptId = event.target.dataset.printReceipt;
  const printPayslipId = event.target.dataset.printPayslip;
  const whatsappReminderStudentId = event.target.dataset.whatsappReminder;
  const whatsappReminderTerm = event.target.dataset.term;
  const editUserId = event.target.dataset.editUser;
  const selectedPaymentStudentId = event.target.dataset.selectPaymentStudent;
  const leaveDate = event.target.dataset.leaveDate;
  const calendarToggle = event.target.closest("#staffLeaveCalendarToggle");
  const insideLeaveCalendar = event.target.closest("#staffLeaveCalendarField");

  if (selectedPaymentStudentId) {
    selectPaymentStudent(selectedPaymentStudentId);
    return;
  }

  if (calendarToggle) {
    els.staffLeaveCalendarField.classList.toggle("open");
    return;
  }

  if (leaveDate) {
    selectedStaffLeaveDates = selectedStaffLeaveDates.includes(leaveDate)
      ? selectedStaffLeaveDates.filter((date) => date !== leaveDate)
      : [...selectedStaffLeaveDates, leaveDate].sort();
    renderStaffLeaveCalendar();
    els.staffLeaveCalendarField.classList.add("open");
    return;
  }

  if (!insideLeaveCalendar) {
    els.staffLeaveCalendarField.classList.remove("open");
  }

  if (printReceiptId) {
    printReceipt(printReceiptId);
    return;
  }

  if (printPayslipId) {
    printPayslip(printPayslipId);
    return;
  }

  if (whatsappReminderStudentId && whatsappReminderTerm) {
    sendWhatsappReminder(whatsappReminderStudentId, whatsappReminderTerm);
    return;
  }

  if (editUserId) {
    editUser(editUserId);
    return;
  }

  if (editStudentId) {
    editStudent(editStudentId);
    return;
  }

  if (editStaffId) {
    editStaff(editStaffId);
    return;
  }

  if (issueTcId) {
    const student = state.students.find((item) => item.id === issueTcId);
    const due = student ? Math.max(Number(student.annualFee) - studentPaid(student.id), 0) : 0;
    if (student && due > 0) {
      alert("Transfer Certificate can be issued only after all dues are paid.");
      return;
    }
    if (student && confirm("Issue Transfer Certificate and move this student to TC Records?")) {
      state.students = state.students.map((item) =>
        item.id === issueTcId ? { ...item, status: "Left", tcIssued: true, tcDate: todayInputValue() } : item,
      );
    }
  }

  if (studentId && confirm("Delete this student and their payment history?")) {
    state.students = state.students.filter((student) => student.id !== studentId);
    state.payments = state.payments.filter((payment) => payment.studentId !== studentId);
  }

  if (paymentId) {
    state.payments = state.payments.filter((payment) => payment.id !== paymentId);
  }

  if (staffId && confirm("Delete this staff member and their salary history?")) {
    state.staff = state.staff.filter((staff) => staff.id !== staffId);
    state.salaries = state.salaries.filter((salary) => salary.staffId !== staffId);
    state.staffLeaves = state.staffLeaves.filter((leave) => leave.staffId !== staffId);
  }

  if (resignStaffId && confirm("Mark this staff member as resigned and move to Inactive Staff Archive?")) {
    state.staff = state.staff.map((staff) =>
      staff.id === resignStaffId ? { ...staff, status: "Inactive", resignedDate: todayInputValue() } : staff,
    );
  }

  if (toggleSalaryId) {
    state.salaries = state.salaries.map((salary) =>
      salary.id === toggleSalaryId ? { ...salary, status: salary.status === "Paid" ? "Unpaid" : "Paid" } : salary,
    );
  }

  if (salaryId) {
    state.salaries = state.salaries.filter((salary) => salary.id !== salaryId);
  }

  if (staffLeaveId) {
    state.staffLeaves = state.staffLeaves.filter((leave) => leave.id !== staffLeaveId);
  }

  if (expenseId) {
    state.expenses = state.expenses.filter((expense) => expense.id !== expenseId);
  }

  if (studentId || issueTcId || paymentId || staffId || resignStaffId || staffLeaveId || salaryId || toggleSalaryId || expenseId) {
    saveState();
    renderAll();
  }
});

els.studentSearch.addEventListener("input", renderStudents);
els.paymentStudentSearch.addEventListener("input", renderPaymentStudentResults);
els.tcSearch.addEventListener("input", renderTcRecords);
els.inactiveStaffSearch.addEventListener("input", renderInactiveStaff);
els.printReport.addEventListener("click", () => window.print());
els.downloadBalanceSheet.addEventListener("click", downloadBalanceSheetExcel);
els.downloadMonthlyBalanceSheet.addEventListener("click", downloadMonthlyBalanceSheetExcel);
els.printReminders.addEventListener("click", printRemindersOnly);
els.sendAllWhatsappReminders.addEventListener("click", sendAllWhatsappReminders);
els.userForm.addEventListener("submit", saveUser);
els.cancelUserEdit.addEventListener("click", resetUserForm);

els.seedData.addEventListener("click", () => {
  if (!isAdmin()) return;
  if (activeStudents().length && !confirm("Sample data will add more records for this academic year. Continue?")) return;
  const studentA = uid();
  const studentB = uid();
  const studentC = uid();
  state.students.push(
    { id: studentA, name: "Ayesha Khan", className: "4th", rollNo: nextRollNumber(), parentName: "Farhan Khan", phone1: "9876543210", phone2: "9876500001", address: "Bharath Nagar, Hyderabad", emergencyContact: "9876543210", bloodGroup: "O+", annualFee: 30000, academicYear: state.academicYear },
    { id: studentB, name: "Rahul Reddy", className: "6th", rollNo: String(Number(nextRollNumber()) + 1).padStart(3, "0"), parentName: "Suresh Reddy", phone1: "9876543211", phone2: "9876500002", address: "Moosapet, Hyderabad", emergencyContact: "9876543211", bloodGroup: "B+", annualFee: 36000, academicYear: state.academicYear },
    { id: studentC, name: "Sameera Begum", className: "2nd", rollNo: String(Number(nextRollNumber()) + 2).padStart(3, "0"), parentName: "Naseer Begum", phone1: "9876543212", phone2: "", address: "Bharath Nagar, Hyderabad", emergencyContact: "9876543212", bloodGroup: "A+", annualFee: 24000, academicYear: state.academicYear },
  );
  state.payments.push(
    { id: uid(), studentId: studentA, term: "term1", amount: 10000, date: `${state.academicYear.slice(0, 4)}-06-20`, academicYear: state.academicYear },
    { id: uid(), studentId: studentB, term: "term1", amount: 12000, date: `${state.academicYear.slice(0, 4)}-06-22`, academicYear: state.academicYear },
    { id: uid(), studentId: studentA, term: "term2", amount: 10000, date: `${state.academicYear.slice(0, 4)}-10-03`, academicYear: state.academicYear },
  );
  state.expenses.push(
    { id: uid(), category: "Rent", description: "School building rent", amount: 30000, date: `${state.academicYear.slice(0, 4)}-06-05`, academicYear: state.academicYear },
    { id: uid(), category: "Electricity", description: "Monthly electricity bill", amount: 6500, date: `${state.academicYear.slice(0, 4)}-06-18`, academicYear: state.academicYear },
  );
  const staffA = uid();
  const staffB = uid();
  state.staff.push(
    { id: staffA, type: "Teaching", name: "Kavitha Sharma", designation: "Teacher", joinDate: `${state.academicYear.slice(0, 4)}-06-01`, subject: "English", contactNumber: "9000011111", phoneNumber: "", address: "Hyderabad", emergencyContact: "9000011112", bloodGroup: "O+", standardSalary: 28000, academicYear: state.academicYear },
    { id: staffB, type: "Teaching", name: "Mohammed Imran", designation: "Teacher", joinDate: `${state.academicYear.slice(0, 4)}-06-01`, subject: "Math", contactNumber: "9000022222", phoneNumber: "", address: "Hyderabad", emergencyContact: "9000022223", bloodGroup: "B+", standardSalary: 30000, academicYear: state.academicYear },
  );
  state.staffLeaves.push(
    { id: uid(), staffId: staffB, month: `${state.academicYear.slice(0, 4)}-06`, date: `${state.academicYear.slice(0, 4)}-06-12`, dates: [`${state.academicYear.slice(0, 4)}-06-12`], days: 1, notes: "Sample leave entry", academicYear: state.academicYear },
  );
  state.salaries.push(
    { id: uid(), staffId: staffA, month: `${state.academicYear.slice(0, 4)}-06`, amount: 28000, grossAmount: 28000, leaveDays: 0, workDays: 30, leaveDeduction: 0, netAmount: 28000, status: "Paid", academicYear: state.academicYear },
    { id: uid(), staffId: staffB, month: `${state.academicYear.slice(0, 4)}-06`, amount: 30000, grossAmount: 30000, leaveDays: 1, workDays: 29, leaveSource: "staffLeaves", leaveDeduction: 1000, netAmount: 29000, status: "Unpaid", academicYear: state.academicYear },
  );
  saveState();
  renderAll();
});

els.paymentDate.value = todayInputValue();
els.expenseDate.value = todayInputValue();
els.staffLeaveMonth.value = currentMonthValue();
els.salaryMonth.value = currentMonthValue();

async function initializeApp() {
  renderYearOptions();
  renderAll();
  applyRolePermissions();
  if (!authToken) return;
  try {
    const session = await apiFetch("/api/session");
    storeSessionUser(session);
    await loadStateFromServer();
    if (mustChangePassword) activateTab("myAccount");
    else showAllowedDefaultTab();
  } catch {
    clearSessionUser();
    applyRolePermissions();
  }
}

initializeApp();
