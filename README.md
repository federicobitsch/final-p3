# Cuaderno — Registro y autenticación 

Módulo de registro e inicio de sesión de usuarios desarrollado exclusivamente
con **HTML, CSS y JavaScript**, sin frameworks ni backend.


## Descripción del proyecto

La aplicación permite:

- **Registrar usuarios** con nombre y apellido, email, contraseña, confirmación
  de contraseña, fecha de nacimiento y aceptación de términos y condiciones.
- **Validar** todos los campos en tiempo real, mostrando los errores dentro
  de la interfaz (nunca con `alert`).
- **Persistir** los usuarios en `localStorage`, evitando emails duplicados.
- **Iniciar sesión** verificando existencia del usuario y coincidencia de contraseña.
- **Simular una petición a servidor** con `async/await`, mostrando un mensaje
  de "Cargando..." mientras se resuelve.

## Instrucciones para su ejecución

1. Descargar o clonar este repositorio.
2. Abrir el archivo `index.html`
3. No requiere instalación


## Usuario de prueba

Al abrir la aplicación por primera vez se precarga automáticamente un usuario
en `localStorage` para poder probar el login sin pasar por el registro:

| Email               | Contraseña |
|---------------------|------------|
| `test@cuaderno.com` | `Test1234` |

También se puede crear una cuenta nueva desde la pestaña **"Crear cuenta"**.


## Esquema del código

El archivo `app.js` está organizado en 4 responsabilidades bien separadas:

### 1. Almacenamiento (`localStorage`)

| Función | Responsabilidad |
|---|---|
| `getUsers()` | Lee y parsea el arreglo de usuarios guardado. |
| `saveUsers(users)` | Serializa y guarda el arreglo de usuarios. |
| `emailExists(email)` | Verifica si un email ya está registrado. |
| `addUser(user)` | Agrega un usuario nuevo a la persistencia. |
| `seedDemoUser()` | Precarga un usuario de prueba en el primer uso. |

### 2. Validaciones

| Función | Responsabilidad |
|---|---|
| `validateRequired(value)` | Campo obligatorio no vacío. |
| `validateEmailFormat(email)` | Formato de email válido (regex). |
| `validatePasswordFormat(password)` | Mínimo 8 caracteres y al menos un número. |
| `validatePasswordsMatch(pass, confirm)` | Coincidencia entre contraseña y confirmación. |
| `validateAge(fechaNacimiento)` | Mayoría de edad (≥ 18 años), calculada con `Date`. |
| `validateTerminos(checked)` | Checkbox de términos aceptado. |
| `validateRegisterForm(data)` | Orquesta todas las validaciones del registro y devuelve un objeto de errores por campo. |

### 3. Asincronía (simulación de servidor)

| Función | Responsabilidad |
|---|---|
| `fakeRequest(data)` | Simula una petición HTTP con `Promise` + `setTimeout` (1s). |
| `registerUser(userData)` | `async` — espera `fakeRequest` y persiste el nuevo usuario. |
| `loginUser(email, password)` | `async` — espera `fakeRequest` y valida credenciales contra lo almacenado. |

### 4. Interfaz (DOM)

| Función | Responsabilidad |
|---|---|
| `showFieldError(fieldId, message)` | Escribe/limpia el mensaje de error debajo de un campo. |
| `clearFieldErrors(ids)` | Limpia errores de varios campos a la vez. |
| `renderStatus(containerId, type, text)` | Muestra estado de "Cargando...", éxito o error. |
| `setButtonLoading(buttonId, isLoading, label)` | Deshabilita el botón y cambia su texto durante la espera. |
| `initTabs()` | Alterna entre los formularios de login y registro. |
| `updateChecklist(data)` | Actualiza visualmente el progreso de campos completados (panel lateral). |
| `updateStrengthMeter(password)` | Indicador visual de fortaleza de la contraseña. |
| `readRegisterForm()` | Lee los valores actuales del formulario de registro. |
| `handleRegisterSubmit(event)` | Maneja el `submit` del registro: `preventDefault`, valida, llama a `registerUser`. |
| `handleLoginSubmit(event)` | Maneja el `submit` del login: `preventDefault`, valida, llama a `loginUser`. |
| `init()` | Punto de entrada: registra los `addEventListener` y precarga el usuario de prueba. |

## Condiciones técnicas cumplidas

-  Se ejecuta abriendo directamente `index.html`, sin instalación adicional.
-  Sin frameworks (React, Vue, etc.) ni backend.
-  Validaciones y mensajes de error mostrados con manipulación del DOM (sin `alert`).
-  `addEventListener` y `preventDefault` en ambos formularios.
-  Persistencia en `localStorage`, sin emails duplicados.
-  `async/await` con mensaje de "Cargando..." en registro y login.
-  Diseño con CSS Grid (layout general) y Flexbox (formularios y componentes).
<img width="1515" height="2086" alt="inicio-dfd drawio" src="https://github.com/user-attachments/assets/34681cae-7830-4c1c-8456-b0d1cd8438db" />
