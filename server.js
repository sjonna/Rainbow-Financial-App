const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnvFile();

const PORT = Number(process.env.PORT || 3000);
const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
const DATA_DIR_INSIDE_ROOT = DATA_DIR.startsWith(ROOT);
const STATE_FILE = path.join(DATA_DIR, "state.json");
const STATIC_TYPES = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".jpeg": "image/jpeg",
  ".jpg": "image/jpeg",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

const defaultState = {
  academicYear: getDefaultAcademicYear(),
  students: [],
  payments: [],
  staff: [],
  staffLeaves: [],
  salaries: [],
  expenses: [],
  reminderHistory: [],
  users: defaultUsers(),
  openingBalances: {},
};

const sessions = new Map();
const passwordOtps = new Map();
let emailTransporter = null;

function smtpConfig() {
  return {
    from: process.env.SMTP_FROM || process.env.SMTP_USER || "",
    host: process.env.SMTP_HOST || "",
    pass: process.env.SMTP_PASS || "",
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || "").toLowerCase() === "true" || Number(process.env.SMTP_PORT || 587) === 465,
    user: process.env.SMTP_USER || "",
  };
}

function emailGatewayStatus() {
  const config = smtpConfig();
  return {
    configured: Boolean(config.host && config.user && config.pass && config.from),
    from: config.from,
    host: config.host,
    mode: config.host && config.user && config.pass && config.from ? "smtp" : "test",
    port: config.port,
    secure: config.secure,
  };
}

function getEmailTransporter() {
  const config = smtpConfig();
  if (!emailGatewayStatus().configured) return null;
  if (!emailTransporter) {
    emailTransporter = nodemailer.createTransport({
      auth: {
        pass: config.pass,
        user: config.user,
      },
      host: config.host,
      port: config.port,
      secure: config.secure,
    });
  }
  return emailTransporter;
}

function whatsappConfig() {
  return {
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || "",
    graphVersion: process.env.WHATSAPP_GRAPH_VERSION || "v25.0",
    languageCode: process.env.WHATSAPP_TEMPLATE_LANGUAGE || "en",
    messageType: process.env.WHATSAPP_MESSAGE_TYPE || "template",
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || "",
    templateName: process.env.WHATSAPP_TEMPLATE_NAME || "",
  };
}

function whatsappGatewayStatus() {
  const config = whatsappConfig();
  const canSendTemplate = Boolean(config.accessToken && config.phoneNumberId && config.templateName && config.messageType === "template");
  const canSendText = Boolean(config.accessToken && config.phoneNumberId && config.messageType === "text");
  return {
    configured: canSendTemplate || canSendText,
    graphVersion: config.graphVersion,
    messageType: config.messageType,
    mode: canSendTemplate || canSendText ? "cloud" : "test",
    phoneNumberId: config.phoneNumberId ? maskTarget(config.phoneNumberId, "mobile") : "",
    templateName: config.templateName,
  };
}

function indiaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "Asia/Kolkata",
    year: "numeric",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  return { month: Number(values.month), year: Number(values.year) };
}

function getDefaultAcademicYear() {
  const today = indiaDateParts();
  const year = today.month >= 6 ? today.year : today.year - 1;
  return `${year}-${year + 1}`;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const passwordHash = crypto.scryptSync(String(password || ""), salt, 64).toString("hex");
  return { passwordHash, salt };
}

function createUser({ active = true, email = "", fullName, mobile = "", mustChangePassword = true, password, role, username }) {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    active,
    createdAt: indiaDateTime(),
    email: String(email || "").trim(),
    fullName,
    lastPasswordChangeAt: "",
    mobile: String(mobile || "").trim(),
    mustChangePassword,
    role,
    username,
    ...hashPassword(password),
  };
}

function defaultUsers() {
  return [
    createUser({
      fullName: "Sreenivas",
      mustChangePassword: false,
      password: process.env.SUPERADMIN_PASSWORD || "admin3",
      role: "superadmin",
      username: "Sreenivas",
    }),
  ];
}

function publicUser(user) {
  return {
    active: user.active !== false,
    createdAt: user.createdAt || "",
    email: user.email || "",
    fullName: user.fullName || user.username,
    id: user.id,
    mobile: user.mobile || "",
    mustChangePassword: !!user.mustChangePassword,
    role: user.role,
    username: user.username,
  };
}

function publicState(state) {
  return {
    ...state,
    users: (state.users || []).map(publicUser),
  };
}

function ensureDataFile() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(STATE_FILE)) writeJsonFile(STATE_FILE, defaultState);
}

function readJsonFile(filePath, fallback) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  const tempFile = `${filePath}.${process.pid}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(data, null, 2));
  fs.renameSync(tempFile, filePath);
}

function readState() {
  ensureDataFile();
  const state = { ...defaultState, ...readJsonFile(STATE_FILE, defaultState) };
  if (!Array.isArray(state.users) || !state.users.some((user) => user.role === "superadmin")) {
    state.users = defaultUsers();
    writeState(state);
  } else {
    state.users = state.users.map(normalizeUserSecurity);
  }
  return state;
}

function writeState(nextState) {
  ensureDataFile();
  writeJsonFile(STATE_FILE, { ...defaultState, ...nextState });
}

function normalizeUserSecurity(user) {
  user.email = user.email || "";
  user.mobile = user.mobile || "";
  user.mustChangePassword = !!user.mustChangePassword;
  user.lastPasswordChangeAt = user.lastPasswordChangeAt || "";
  return user;
}

function termAmounts(annualFee) {
  const base = Math.floor(Number(annualFee || 0) / 3);
  const last = Number(annualFee || 0) - base * 2;
  return { term1: base, term2: base, term3: last };
}

function termLabel(term) {
  return { term1: "Term 1", term2: "Term 2", term3: "Term 3" }[term] || term;
}

function formatRupees(amount) {
  return new Intl.NumberFormat("en-IN", {
    currency: "INR",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(Number(amount || 0));
}

function indiaDateTime() {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date());
}

function cleanIndiaPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return digits;
}

function studentPaid(state, studentId, term) {
  return (state.payments || [])
    .filter((payment) => payment.studentId === studentId && payment.term === term)
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
}

function buildWhatsappReminder(state, studentId, term) {
  const student = (state.students || []).find((item) => item.id === studentId);
  if (!student) throw new Error("Student not found.");
  const termFee = termAmounts(student.annualFee)[term] || 0;
  const paid = studentPaid(state, studentId, term);
  const due = Math.max(termFee - paid, 0);
  if (due <= 0) throw new Error("No due amount for this term.");
  const phone = cleanIndiaPhone(student.phone1);
  if (!phone) throw new Error("Parent mobile number is missing.");
  const message = `Dear Parent, fee reminder from Rainbow Concept School, Bharath Nagar, Hyderabad. ${student.name} has ${termLabel(term)} due of ${formatRupees(due)} for academic year ${state.academicYear}. Please clear it at the earliest.`;
  return { academicYear: state.academicYear, due, dueText: formatRupees(due), message, paid, phone, student, termFee, termLabel: termLabel(term) };
}

function buildWhatsappPayload(reminder) {
  const config = whatsappConfig();
  if (config.messageType === "text") {
    return {
      messaging_product: "whatsapp",
      recipient_type: "individual",
      text: {
        body: reminder.message,
      },
      to: reminder.phone,
      type: "text",
    };
  }
  return {
    messaging_product: "whatsapp",
    recipient_type: "individual",
    template: {
      components: [
        {
          parameters: [
            { text: reminder.student.parentName || "Parent", type: "text" },
            { text: reminder.student.name || "Student", type: "text" },
            { text: reminder.termLabel, type: "text" },
            { text: reminder.dueText, type: "text" },
            { text: String(reminder.academicYear || ""), type: "text" },
          ],
          type: "body",
        },
      ],
      language: {
        code: config.languageCode,
      },
      name: config.templateName,
    },
    to: reminder.phone,
    type: "template",
  };
}

async function sendWhatsappReminderMessage(reminder) {
  const status = whatsappGatewayStatus();
  if (!status.configured) {
    return {
      mode: "test",
      providerMessageId: "",
      rawResponse: null,
      status: "Test mode - not sent",
    };
  }

  const config = whatsappConfig();
  const response = await fetch(`https://graph.facebook.com/${config.graphVersion}/${config.phoneNumberId}/messages`, {
    body: JSON.stringify(buildWhatsappPayload(reminder)),
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      "Content-Type": "application/json",
    },
    method: "POST",
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const providerError = payload.error?.message || `WhatsApp API error ${response.status}`;
    throw new Error(providerError);
  }
  return {
    mode: "cloud",
    providerMessageId: payload.messages?.[0]?.id || "",
    rawResponse: payload,
    status: "Sent through WhatsApp Cloud API",
  };
}

function verifyPassword(user, password) {
  if (!user?.passwordHash || !user?.salt) return false;
  const attempted = hashPassword(password, user.salt).passwordHash;
  try {
    return crypto.timingSafeEqual(Buffer.from(attempted, "hex"), Buffer.from(user.passwordHash, "hex"));
  } catch {
    return false;
  }
}

function findUserByUsername(state, username) {
  return (state.users || []).find((item) => String(item.username || "").toLowerCase() === String(username || "").trim().toLowerCase());
}

function findLoginUser(state, username, password) {
  const user = (state.users || []).find((item) => item.active !== false && item.username.toLowerCase() === String(username || "").trim().toLowerCase());
  return verifyPassword(user, password) ? normalizeUserSecurity(user) : null;
}

function isAdminRole(role) {
  return role === "admin" || role === "superadmin";
}

function isSuperAdmin(session) {
  return session?.role === "superadmin";
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Length": Buffer.byteLength(body),
    "Content-Type": "application/json; charset=utf-8",
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 5_000_000) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function getToken(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

function getSession(req) {
  const token = getToken(req);
  return token ? sessions.get(token) : null;
}

function getSessionUser(state, session) {
  const user = (state.users || []).find((item) => item.id === session?.userId);
  return user ? normalizeUserSecurity(user) : null;
}

function maskTarget(value, channel) {
  const text = String(value || "");
  if (!text) return "";
  if (channel === "email") {
    const [name, domain] = text.split("@");
    return domain ? `${name.slice(0, 2)}***@${domain}` : text;
  }
  const digits = text.replace(/\D/g, "");
  return digits.length > 4 ? `${"*".repeat(Math.max(digits.length - 4, 0))}${digits.slice(-4)}` : text;
}

function buildCredentialNotice(user, password) {
  const target = user.email ? maskTarget(user.email, "email") : "email not registered";
  return {
    message: `Test mode email prepared for ${target}. User ID: ${user.username}. Temporary password: ${password}. User must change this password after first login.`,
    mode: "test",
    target,
  };
}

function plainToHtml(text) {
  return String(text || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\n", "<br>");
}

async function sendEmail({ html, subject, text, to }) {
  const status = emailGatewayStatus();
  const maskedTarget = maskTarget(to, "email");
  if (!status.configured) {
    return {
      message: `Test mode email prepared for ${maskedTarget}. SMTP gateway is not configured.`,
      mode: "test",
      target: maskedTarget,
    };
  }
  const transporter = getEmailTransporter();
  await transporter.sendMail({
    from: `"Rainbow Concept School" <${status.from}>`,
    html: html || plainToHtml(text),
    subject,
    text,
    to,
  });
  return {
    message: `Email sent to ${maskedTarget}.`,
    mode: "smtp",
    target: maskedTarget,
  };
}

function credentialEmailBody(user, password) {
  return [
    "Dear User,",
    "",
    "Your Rainbow Concept School software login has been created.",
    "",
    `User ID: ${user.username}`,
    `Temporary password: ${password}`,
    "",
    "After your first successful login, please change this password and update your recovery email and mobile number in My Account.",
    "",
    "Regards,",
    "Rainbow Concept School",
  ].join("\n");
}

function otpEmailBody(user, otp) {
  return [
    `Dear ${user.fullName || user.username},`,
    "",
    "Your Rainbow Concept School password reset OTP is:",
    "",
    otp,
    "",
    "This OTP is valid for 10 minutes. If you did not request this, please contact the Super Admin.",
    "",
    "Regards,",
    "Rainbow Concept School",
  ].join("\n");
}

function sameRecord(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function staffCanSave(previous, next) {
  const collections = ["students", "staff", "payments"];
  const lockedCollections = ["staffLeaves", "salaries", "expenses", "reminderHistory"];
  if (JSON.stringify(previous.openingBalances || {}) !== JSON.stringify(next.openingBalances || {})) return false;
  if (JSON.stringify(publicState(previous).users || []) !== JSON.stringify(next.users || [])) return false;
  if (lockedCollections.some((key) => JSON.stringify(previous[key] || []) !== JSON.stringify(next[key] || []))) return false;

  return collections.every((key) => {
    const oldItems = previous[key] || [];
    const newItems = next[key] || [];
    const newById = new Map(newItems.map((item) => [item.id, item]));
    return oldItems.every((oldItem) => newById.has(oldItem.id) && sameRecord(oldItem, newById.get(oldItem.id)));
  });
}

async function handleApi(req, res, url) {
  if (url.pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, {
      dataDir: DATA_DIR,
      emailMode: emailGatewayStatus().mode,
      ok: true,
      timeZone: "Asia/Kolkata",
      uptimeSeconds: Math.round(process.uptime()),
      whatsappMode: whatsappGatewayStatus().mode,
    });
  }

  if (url.pathname === "/api/login" && req.method === "POST") {
    const body = await readBody(req);
    const state = readState();
    const user = findLoginUser(state, body.username, body.password);
    if (!user) {
      return sendJson(res, 401, { error: "Invalid user name or password." });
    }
    const token = crypto.randomBytes(32).toString("hex");
    sessions.set(token, {
      role: user.role,
      userId: user.id,
      name: user.fullName || user.username,
      createdAt: Date.now(),
      email: user.email || "",
      mobile: user.mobile || "",
      mustChangePassword: !!user.mustChangePassword,
    });
    return sendJson(res, 200, {
      email: user.email || "",
      mobile: user.mobile || "",
      mustChangePassword: !!user.mustChangePassword,
      name: user.fullName || user.username,
      role: user.role,
      token,
    });
  }

  if (url.pathname === "/api/logout" && req.method === "POST") {
    const token = getToken(req);
    if (token) sessions.delete(token);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === "/api/forgot-password/request" && req.method === "POST") {
    const body = await readBody(req);
    const state = readState();
    const channel = body.channel === "mobile" ? "mobile" : "email";
    const user = findUserByUsername(state, body.username);
    if (!user || user.active === false) return sendJson(res, 200, { ok: true, message: "If the user exists, an OTP has been prepared." });
    normalizeUserSecurity(user);
    const target = channel === "email" ? user.email : user.mobile;
    if (!target) return sendJson(res, 400, { error: `${channel === "email" ? "Email" : "Mobile number"} is not registered for this user.` });
    const otp = String(crypto.randomInt(100000, 1000000));
    passwordOtps.set(user.username.toLowerCase(), {
      channel,
      expiresAt: Date.now() + 10 * 60 * 1000,
      otp,
      target,
    });
    let delivery = {
      message: `Test mode OTP prepared for ${maskTarget(target, channel)}.`,
      mode: "test",
      target: maskTarget(target, channel),
    };
    if (channel === "email") {
      delivery = await sendEmail({
        subject: "Rainbow Concept School Password Reset OTP",
        text: otpEmailBody(user, otp),
        to: user.email,
      });
    }
    return sendJson(res, 200, {
      channel,
      delivery,
      expiresInMinutes: 10,
      message: delivery.message,
      mode: delivery.mode,
      otp: delivery.mode === "test" ? otp : "",
      target: maskTarget(target, channel),
    });
  }

  if (url.pathname === "/api/forgot-password/verify" && req.method === "POST") {
    const body = await readBody(req);
    const state = readState();
    const username = String(body.username || "").trim();
    const user = findUserByUsername(state, username);
    const reset = passwordOtps.get(username.toLowerCase());
    if (!user || user.active === false || !reset || reset.expiresAt < Date.now() || reset.otp !== String(body.otp || "").trim()) {
      return sendJson(res, 400, { error: "Invalid or expired OTP." });
    }
    if (String(body.newPassword || "").length < 6) return sendJson(res, 400, { error: "New password must be at least 6 characters." });
    Object.assign(user, hashPassword(body.newPassword));
    user.mustChangePassword = false;
    user.lastPasswordChangeAt = indiaDateTime();
    passwordOtps.delete(username.toLowerCase());
    writeState(state);
    return sendJson(res, 200, { ok: true, message: "Password reset successfully. Please login with the new password." });
  }

  const session = getSession(req);
  if (!session) return sendJson(res, 401, { error: "Please login again." });

  if (url.pathname === "/api/session" && req.method === "GET") {
    const user = getSessionUser(readState(), session);
    return sendJson(res, 200, {
      email: user?.email || session.email || "",
      mobile: user?.mobile || session.mobile || "",
      mustChangePassword: !!(user?.mustChangePassword ?? session.mustChangePassword),
      name: user?.fullName || session.name,
      role: user?.role || session.role,
    });
  }

  if (url.pathname === "/api/email/status" && req.method === "GET") {
    if (!isSuperAdmin(session)) return sendJson(res, 403, { error: "Only Super Admin can view email gateway status." });
    return sendJson(res, 200, emailGatewayStatus());
  }

  if (url.pathname === "/api/account/password" && req.method === "POST") {
    const body = await readBody(req);
    const state = readState();
    const user = getSessionUser(state, session);
    if (!user) return sendJson(res, 404, { error: "User not found." });
    if (!verifyPassword(user, body.currentPassword)) return sendJson(res, 400, { error: "Current password is incorrect." });
    if (String(body.newPassword || "").length < 6) return sendJson(res, 400, { error: "New password must be at least 6 characters." });
    const email = String(body.email || "").trim();
    const mobile = String(body.mobile || "").trim();
    if (!email || !mobile) return sendJson(res, 400, { error: "Email and mobile number are required for password recovery." });
    Object.assign(user, hashPassword(body.newPassword));
    user.email = email;
    user.mobile = mobile;
    user.mustChangePassword = false;
    user.lastPasswordChangeAt = indiaDateTime();
    session.email = user.email;
    session.mobile = user.mobile;
    session.mustChangePassword = false;
    session.name = user.fullName || user.username;
    writeState(state);
    return sendJson(res, 200, { ok: true, user: publicUser(user) });
  }

  if (session.mustChangePassword && !["/api/state"].includes(url.pathname)) {
    return sendJson(res, 403, { error: "Please change your temporary password before using the app." });
  }

  if (url.pathname === "/api/state" && req.method === "GET") {
    return sendJson(res, 200, publicState(readState()));
  }

  if (url.pathname === "/api/state" && req.method === "PUT") {
    const nextState = await readBody(req);
    const previous = readState();
    if (!isAdminRole(session.role) && !staffCanSave(previous, nextState)) {
      return sendJson(res, 403, { error: "Only Admin can modify or delete existing records." });
    }
    nextState.users = previous.users;
    writeState(nextState);
    return sendJson(res, 200, { ok: true });
  }

  if (url.pathname === "/api/users" && req.method === "GET") {
    if (!isSuperAdmin(session)) return sendJson(res, 403, { error: "Only Super Admin can manage users." });
    return sendJson(res, 200, { users: readState().users.map(publicUser) });
  }

  if (url.pathname === "/api/users" && (req.method === "POST" || req.method === "PUT")) {
    if (!isSuperAdmin(session)) return sendJson(res, 403, { error: "Only Super Admin can manage users." });
    const body = await readBody(req);
    const state = readState();
    const username = String(body.username || "").trim();
    const email = String(body.email || "").trim();
    const mobile = String(body.mobile || "").trim();
    const role = ["admin", "staff"].includes(body.role) ? body.role : "";
    if (!username || !role) return sendJson(res, 400, { error: "Username and role are required." });
    if (req.method === "POST" && !email) return sendJson(res, 400, { error: "Email is required to prepare the user ID and password notice." });
    let credentialNotice = null;
    if (req.method === "POST") {
      if (!body.password) return sendJson(res, 400, { error: "Password is required." });
      if (state.users.some((user) => user.username.toLowerCase() === username.toLowerCase())) {
        return sendJson(res, 400, { error: "Username already exists." });
      }
      const user = createUser({
        active: body.active !== false,
        email,
        fullName: String(body.fullName || username).trim(),
        mobile,
        mustChangePassword: true,
        password: body.password,
        role,
        username,
      });
      state.users.push(user);
      credentialNotice = await sendEmail({
        subject: "Rainbow Concept School Software Login",
        text: credentialEmailBody(user, body.password),
        to: user.email,
      });
      if (credentialNotice.mode === "test") credentialNotice = buildCredentialNotice(user, body.password);
    } else {
      const user = state.users.find((item) => item.id === body.id && item.role !== "superadmin");
      if (!user) return sendJson(res, 404, { error: "User not found." });
      if (state.users.some((item) => item.id !== user.id && item.username.toLowerCase() === username.toLowerCase())) {
        return sendJson(res, 400, { error: "Username already exists." });
      }
      user.username = username;
      user.email = email;
      user.fullName = String(body.fullName || username).trim();
      user.mobile = mobile;
      user.role = role;
      user.active = body.active !== false;
      if (body.password) {
        Object.assign(user, hashPassword(body.password));
        user.mustChangePassword = true;
        credentialNotice = await sendEmail({
          subject: "Rainbow Concept School Software Password Reset",
          text: credentialEmailBody(user, body.password),
          to: user.email,
        });
        if (credentialNotice.mode === "test") credentialNotice = buildCredentialNotice(user, body.password);
      }
    }
    writeState(state);
    return sendJson(res, 200, { credentialNotice, users: state.users.map(publicUser) });
  }

  if (url.pathname === "/api/reminders/whatsapp" && req.method === "POST") {
    if (!isAdminRole(session.role)) return sendJson(res, 403, { error: "Only Admin can send WhatsApp reminders." });
    const body = await readBody(req);
    const state = readState();
    const reminder = buildWhatsappReminder(state, body.studentId, body.term);
    const delivery = await sendWhatsappReminderMessage(reminder);
    const historyItem = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      academicYear: state.academicYear,
      amountDue: reminder.due,
      message: reminder.message,
      mode: delivery.mode,
      parentName: reminder.student.parentName || "",
      phone: reminder.phone,
      providerMessageId: delivery.providerMessageId,
      rollNo: reminder.student.rollNo || "",
      sentAt: indiaDateTime(),
      status: delivery.status,
      studentId: reminder.student.id,
      studentName: reminder.student.name,
      term: body.term,
      termLabel: reminder.termLabel,
    };
    state.reminderHistory = [historyItem, ...(state.reminderHistory || [])].slice(0, 500);
    writeState(state);
    return sendJson(res, 200, {
      historyItem,
      message: reminder.message,
      mode: delivery.mode,
      phone: reminder.phone,
      status: historyItem.status,
    });
  }

  return sendJson(res, 404, { error: "API route not found." });
}

function serveStatic(req, res, url) {
  const requestedPath = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname);
  const safePath = path.normalize(requestedPath).replace(/^(\.\.[/\\])+/, "");
  const filePath = path.join(ROOT, safePath);
  if (!filePath.startsWith(ROOT) || (DATA_DIR_INSIDE_ROOT && filePath.startsWith(DATA_DIR))) {
    res.writeHead(403);
    return res.end("Forbidden");
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      return res.end("Not found");
    }
    res.writeHead(200, { "Content-Type": STATIC_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream" });
    res.end(data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  try {
    if (url.pathname.startsWith("/api/")) return await handleApi(req, res, url);
    return serveStatic(req, res, url);
  } catch (error) {
    return sendJson(res, 500, { error: error.message || "Server error" });
  }
});

ensureDataFile();
server.listen(PORT, () => {
  console.log(`Rainbow Software running at http://localhost:${PORT}`);
});
