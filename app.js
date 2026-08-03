/* ---------------------------------------------------------------
   1. ALMACENAMIENTO — localStorage
   --------------------------------------------------------------- */
const STORAGE_KEY = "cuaderno_users";

/** Devuelve el arreglo de usuarios guardado en localStorage. */
function getUsers() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : [];
}

/** Persiste el arreglo de usuarios en localStorage. */
function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

/** es true si ya existe un usuario registrado con ese email. */
function emailExists(email) {
  return getUsers().some(
    (u) => u.email.toLowerCase() === email.toLowerCase()
  );
}

/** Agrega un usuario nuevo a la persistencia. */
function addUser(user) {
  const users = getUsers();
  users.push(user);
  saveUsers(users);
}

/* ---------------------------------------------------------------
   2. VALIDACIONES
   Cada función devuelve un string con el mensaje de error,
   o "" (vacío) si el campo es válido.
   --------------------------------------------------------------- */

function validateRequired(value) {
  return value && value.trim().length > 0 ? "" : "Este campo es obligatorio.";
}

function validateEmailFormat(email) {
  if (!email) return "El email es obligatorio.";
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email) ? "" : "El formato de email no es válido.";
}

function validatePasswordFormat(password) {
  if (!password) return "La contraseña es obligatoria.";
  if (password.length < 8) return "Debe tener al menos 8 caracteres.";
  if (!/\d/.test(password)) return "Debe incluir al menos un número.";
  return "";
}

function validatePasswordsMatch(password, confirmPassword) {
  if (!confirmPassword) return "Confirma tu contraseña.";
  return password === confirmPassword ? "" : "Las contraseñas no coinciden.";
}

function validateAge(fechaNacimiento) {
  if (!fechaNacimiento) return "La fecha de nacimiento es obligatoria.";
  const nacimiento = new Date(fechaNacimiento);
  if (isNaN(nacimiento.getTime())) return "Fecha inválida.";

  const hoy = new Date();
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const noCumplioAunEsteAnio =
    hoy.getMonth() < nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate());
  if (noCumplioAunEsteAnio) edad--;

  return edad >= 18 ? "" : "Debés ser mayor de 18 años.";
}

function validateTerminos(checked) {
  return checked ? "" : "Debes aceptar los términos y condiciones.";
}

/**
 * Valida el formulario de registro completo.
 * Devuelve un objeto { campo: mensajeDeError } solo con los campos inválidos.
 */

function validateRegisterForm(data) {
  const errors = {};

  const nombreErr = validateRequired(data.nombre);
  if (nombreErr) errors.nombre = nombreErr;

  const emailErr = validateEmailFormat(data.email);
  if (emailErr) errors.email = emailErr;
  else if (emailExists(data.email)) errors.email = "Ese email ya está registrado.";

  const passErr = validatePasswordFormat(data.password);
  if (passErr) errors.password = passErr;

  const confirmErr = validatePasswordsMatch(data.password, data.confirmPassword);
  if (confirmErr) errors.confirmPassword = confirmErr;

  const fechaErr = validateAge(data.fechaNacimiento);
  if (fechaErr) errors.fechaNacimiento = fechaErr;

  const terminosErr = validateTerminos(data.terminos);
  if (terminosErr) errors.terminos = terminosErr;

  return errors;
}

/* ---------------------------------------------------------------
   3. ASINCRONÍA — simulación de petición a servidor
   --------------------------------------------------------------- */
function fakeRequest(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(data), 1000);
  });
}

/** Simula el registro contra "servidor" y guarda en localStorage. */
async function registerUser(userData) {
  const result = await fakeRequest(userData);
  addUser(result);
  return result;
}

/** Simula el login contra "servidor": busca y valida credenciales. */
async function loginUser(email, password) {
  const users = await fakeRequest(getUsers());
  const user = users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) return { ok: false, reason: "No existe una cuenta con ese email." };
  if (user.password !== password) return { ok: false, reason: "La contraseña es incorrecta." };

  return { ok: true, user };
}

/* ---------------------------------------------------------------
   4. INTERFAZ — DOM: errores, estado, tabs, checklist
   --------------------------------------------------------------- */

function showFieldError(fieldId, message) {
  const errorEl = document.getElementById(`err-${fieldId}`);
  const inputEl = document.getElementById(fieldId);
  if (errorEl) errorEl.textContent = message || "";
  if (inputEl) inputEl.classList.toggle("is-invalid", Boolean(message));
}

/** Limpia todos los errores de un formulario dado su listado de ids. */
function clearFieldErrors(fieldIds) {
  fieldIds.forEach((id) => showFieldError(id, ""));
}

/** Renderiza un mensaje de estado (cargando / error / éxito) dentro de un contenedor. */
function renderStatus(containerId, type, text) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (!type) {
    container.innerHTML = "";
    return;
  }

  const spinner = type === "loading" ? '<span class="spinner"></span>' : "";
  container.innerHTML = `<div class="status-msg is-${type}">${spinner}<span>${text}</span></div>`;
}

/** Habilita/deshabilita un botón mientras dura una operación asincrónica. */
function setButtonLoading(buttonId, isLoading, idleLabel) {
  const btn = document.getElementById(buttonId);
  if (!btn) return;
  btn.disabled = isLoading;
  btn.querySelector(".btn__label").textContent = isLoading ? "Cargando..." : idleLabel;
}

/* --- Tabs (Ingresar / Crear cuenta) --- */
function initTabs() {
  const tabLogin = document.getElementById("tabLogin");
  const tabRegister = document.getElementById("tabRegister");
  const panelLogin = document.getElementById("panelLogin");
  const panelRegister = document.getElementById("panelRegister");

  function activate(tab) {
    const isLogin = tab === "login";
    tabLogin.classList.toggle("is-active", isLogin);
    tabRegister.classList.toggle("is-active", !isLogin);
    tabLogin.setAttribute("aria-selected", String(isLogin));
    tabRegister.setAttribute("aria-selected", String(!isLogin));
    panelLogin.classList.toggle("is-hidden", !isLogin);
    panelRegister.classList.toggle("is-hidden", isLogin);
  }

  tabLogin.addEventListener("click", () => activate("login"));
  tabRegister.addEventListener("click", () => activate("register"));
}

/* --- Checklist lateral (feedback visual de progreso de registro) --- */
function updateChecklist(data) {
  const rules = {
    nombre: () => Boolean(data.nombre && data.nombre.trim()),
    email: () => validateEmailFormat(data.email) === "",
    password: () => validatePasswordFormat(data.password) === "",
    confirmPassword: () => validatePasswordsMatch(data.password, data.confirmPassword) === "",
    fechaNacimiento: () => validateAge(data.fechaNacimiento) === "",
    terminos: () => Boolean(data.terminos),
  };

  Object.entries(rules).forEach(([field, isOk]) => {
    const li = document.querySelector(`#checklist li[data-field="${field}"]`);
    if (li) li.classList.toggle("is-done", isOk());
  });
}

/* --- Indicador de fuerza de contraseña --- */
function updateStrengthMeter(password) {
  const el = document.getElementById("strength");
  el.classList.remove("is-weak", "is-medium", "is-strong");
  if (!password) return;

  let score = 0;
  if (password.length >= 8) score++;
  if (/\d/.test(password)) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) el.classList.add("is-weak");
  else if (score <= 2) el.classList.add("is-medium");
  else el.classList.add("is-strong");
}

/** Lee todos los valores del formulario de registro del DOM. */
function readRegisterForm() {
  return {
    nombre: document.getElementById("regNombre").value,
    email: document.getElementById("regEmail").value.trim(),
    password: document.getElementById("regPassword").value,
    confirmPassword: document.getElementById("regConfirmPassword").value,
    fechaNacimiento: document.getElementById("regFecha").value,
    terminos: document.getElementById("regTerminos").checked,
  };
}

/* --- Manejador: submit de registro --- */
async function handleRegisterSubmit(event) {
  event.preventDefault(); // evita recarga de página

  const registerFieldIds = [
    "regNombre", "regEmail", "regPassword",
    "regConfirmPassword", "regFecha", "regTerminos",
  ];
  clearFieldErrors(registerFieldIds);
  renderStatus("registerStatus", null);

  const data = readRegisterForm();
  const errors = validateRegisterForm(data);

  const fieldIdByKey = {
    nombre: "regNombre",
    email: "regEmail",
    password: "regPassword",
    confirmPassword: "regConfirmPassword",
    fechaNacimiento: "regFecha",
    terminos: "regTerminos",
  };

  const hasErrors = Object.keys(errors).length > 0;
  Object.entries(errors).forEach(([key, message]) => {
    showFieldError(fieldIdByKey[key], message);
  });

  if (hasErrors) {
    renderStatus("registerStatus", "error", "Revisá los campos marcados.");
    return;
  }

  try {
    setButtonLoading("registerSubmit", true, "Crear cuenta");
    renderStatus("registerStatus", "loading", "Cargando...");

    await registerUser({
      nombre: data.nombre.trim(),
      email: data.email,
      password: data.password,
      fechaNacimiento: data.fechaNacimiento,
    });

    renderStatus("registerStatus", "success", "Cuenta creada correctamente. Ya podés ingresar.");
    document.getElementById("registerForm").reset();
    updateChecklist({});
    document.getElementById("strength").classList.remove("is-weak", "is-medium", "is-strong");
  } catch (err) {
    renderStatus("registerStatus", "error", "Ocurrió un error al registrar. Intentá de nuevo.");
  } finally {
    setButtonLoading("registerSubmit", false, "Crear cuenta");
  }
}

/* --- Manejador: submit de login --- */
async function handleLoginSubmit(event) {
  event.preventDefault(); // evita recarga de página

  const loginFieldIds = ["loginEmail", "loginPassword"];
  clearFieldErrors(loginFieldIds);
  renderStatus("loginStatus", null);

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;

  let hasErrors = false;
  const emailErr = validateEmailFormat(email);
  if (emailErr) { showFieldError("loginEmail", emailErr); hasErrors = true; }
  const passErr = validateRequired(password);
  if (passErr) { showFieldError("loginPassword", "La contraseña es obligatoria."); hasErrors = true; }

  if (hasErrors) return;

  try {
    setButtonLoading("loginSubmit", true, "Ingresar");
    renderStatus("loginStatus", "loading", "Cargando...");

    const result = await loginUser(email, password);

    if (result.ok) {
      renderStatus("loginStatus", "success", `¡Bienvenido/a, ${result.user.nombre}!`);
    } else {
      renderStatus("loginStatus", "error", result.reason);
    }
  } catch (err) {
    renderStatus("loginStatus", "error", "Ocurrió un error al ingresar. Intentá de nuevo.");
  } finally {
    setButtonLoading("loginSubmit", false, "Ingresar");
  }
}

/** Crea un usuario de prueba */
function seedDemoUser() {
  if (getUsers().length === 0) {
    addUser({
      nombre: "Usuario de Prueba",
      email: "test@cuaderno.com",
      password: "Test1234",
      fechaNacimiento: "2000-01-01",
    });
  }
}

/* ---------------------------------------------------------------
   INICIALIZACIÓN
   --------------------------------------------------------------- */
function init() {
  seedDemoUser();
  initTabs();

  document.getElementById("registerForm").addEventListener("submit", handleRegisterSubmit);
  document.getElementById("loginForm").addEventListener("submit", handleLoginSubmit);

  // feedback en vivo: checklist + medidor de fuerza de contraseña
  const registerForm = document.getElementById("registerForm");
  registerForm.addEventListener("input", () => {
    const data = readRegisterForm();
    updateChecklist(data);
    updateStrengthMeter(data.password);
  });
}

document.addEventListener("DOMContentLoaded", init);