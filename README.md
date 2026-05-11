# 🌸 To-Do List App — Full Stack con Node.js + React

Aplicación web completa de lista de tareas con autenticación, CRUD y estilos pastel modernos.

---

## 📦 Tecnologías

| Capa       | Tecnología                                          |
|------------|-----------------------------------------------------|
| Backend    | Node.js, Express 5, MongoDB, Mongoose               |
| Auth       | JWT (jsonwebtoken), bcryptjs, cookie-parser         |
| Seguridad  | crypto (OTP encriptado), Nodemailer (email)         |
| Frontend   | React 18, React Router v6, Vite                     |
| Estilos    | CSS Variables pastel (sin librerías externas)       |

---

## 🗂️ Estructura del Proyecto

```
todo-app/
├── backend/
│   ├── app.js              ← middlewares + registro de rutas (igual que Proyecto 1)
│   ├── index.js            ← arranca el servidor
│   ├── config.js           ← variables de entorno centralizadas
│   ├── database.js         ← conexión a MongoDB con eventos
│   └── src/
│       ├── models/
│       │   ├── task.js     ← esquema de tareas (title, priority, dueDate, owner...)
│       │   └── user.js     ← esquema de usuarios (name, email, password encriptada)
│       ├── controllers/
│       │   ├── taskController.js            ← CRUD completo de tareas
│       │   ├── loginController.js           ← autenticación + generación de JWT
│       │   ├── registerController.js        ← registro con bcrypt
│       │   ├── logoutController.js          ← borra cookie del Refresh Token
│       │   ├── refreshController.js         ← renueva Access Token
│       │   ├── usersController.js           ← perfil del usuario
│       │   └── passwordRecoveryController.js ← OTP con crypto + nodemailer
│       ├── routes/
│       │   ├── tasks.js, login.js, logout.js, register.js
│       │   ├── refresh.js, users.js, passwordRecovery.js
│       ├── middlewares/
│       │   └── authRequired.js  ← verifica JWT en rutas protegidas
│       ├── shared/
│       │   ├── jwt.js           ← generateAccessToken / generateRefreshToken
│       │   └── emailService.js  ← envío de correos con Nodemailer
│       └── traits/
│           └── HttpResponses.js ← respuestas HTTP estandarizadas
│
└── frontend/
    └── src/
        ├── App.jsx               ← router principal con rutas públicas y protegidas
        ├── main.jsx              ← punto de entrada React
        ├── index.css             ← variables CSS pastel globales
        ├── contexts/
        │   └── authContext.jsx   ← estado global de auth + renovación automática de token
        ├── hooks/
        │   └── useTasks.jsx      ← CRUD de tareas con fetch autenticado
        ├── pages/
        │   ├── Login.jsx         ← inicio de sesión
        │   ├── Register.jsx      ← registro de cuenta
        │   ├── ForgotPassword.jsx ← recuperar contraseña (2 pasos con OTP)
        │   └── Tasks.jsx         ← dashboard principal (lista + filtros + estadísticas)
        └── components/
            ├── Navbar.jsx         ← barra superior con nombre de usuario y logout
            ├── ProtectedRoute.jsx ← guarda rutas privadas
            ├── auth/
            │   └── FormInput.jsx  ← input reutilizable con show/hide password
            ├── tasks/
            │   ├── TaskCard.jsx   ← tarjeta individual de tarea
            │   ├── TaskForm.jsx   ← modal de crear/editar tarea
            │   └── TaskFilters.jsx ← filtros por estado y prioridad
            └── ui/
                ├── Toast.jsx       ← notificaciones temporales
                └── ConfirmModal.jsx ← confirmación antes de eliminar
```

---

## 🚀 Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone <tu-repo>
cd todo-app
```

### 2. Configurar el Backend

```bash
cd backend
npm install
cp .env.example .env
```

Edita el archivo `.env`:

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/todolistDB
JWT_SECRET=una_clave_secreta_muy_larga_aqui
JWT_REFRESH_SECRET=otra_clave_secreta_distinta
FRONTEND_URL=http://localhost:5173
USER_EMAIL=tu_correo@gmail.com
USER_PASSWORD=tu_contraseña_de_aplicacion_gmail
CRYPTO_KEY=clave_exactamente_de_32_caracteres1
```

> **Para Gmail**: Ve a Google Account → Seguridad → Contraseñas de aplicación → genera una.

```bash
npm run dev   # Inicia el servidor con nodemon en puerto 4000
```

### 3. Configurar el Frontend

```bash
cd ../frontend
npm install
npm run dev   # Inicia Vite en puerto 5173
```

Abre **http://localhost:5173** en tu navegador.

---

## 🔌 Endpoints de la API

### Autenticación (públicos)
| Método | Endpoint                           | Descripción                          |
|--------|------------------------------------|--------------------------------------|
| POST   | `/api/register`                    | Crear nueva cuenta                   |
| POST   | `/api/login`                       | Iniciar sesión → retorna JWT         |
| POST   | `/api/logout`                      | Cerrar sesión → borra cookie         |
| POST   | `/api/refresh`                     | Renovar Access Token con cookie      |
| POST   | `/api/password-recovery/request`   | Enviar código OTP al correo          |
| POST   | `/api/password-recovery/reset`     | Cambiar contraseña con código OTP    |

### Tareas (protegidos — requieren `Authorization: Bearer <token>`)
| Método | Endpoint                    | Descripción                         |
|--------|-----------------------------|-------------------------------------|
| GET    | `/api/tasks`                | Listar tareas del usuario           |
| POST   | `/api/tasks`                | Crear nueva tarea                   |
| GET    | `/api/tasks/:id`            | Obtener una tarea                   |
| PUT    | `/api/tasks/:id`            | Actualizar una tarea                |
| DELETE | `/api/tasks/:id`            | Eliminar una tarea                  |
| PATCH  | `/api/tasks/:id/toggle`     | Cambiar estado completado           |

### Filtros disponibles en GET /api/tasks
```
GET /api/tasks?completed=true         → solo tareas completadas
GET /api/tasks?completed=false        → solo tareas pendientes
GET /api/tasks?priority=high          → solo tareas de alta prioridad
GET /api/tasks?completed=false&priority=medium
```

---

## 🧠 Cómo funciona la autenticación

```
REGISTRO:
  Usuario → POST /api/register → bcrypt.hash(password) → MongoDB

LOGIN:
  Usuario → POST /api/login → bcrypt.compare() → JWT (Access + Refresh)
  ├── Access Token (15 min) → se envía en el body → frontend lo guarda en sessionStorage
  └── Refresh Token (7 días) → se envía como cookie HttpOnly (más seguro)

PETICIONES PROTEGIDAS:
  Frontend → header "Authorization: Bearer <accessToken>" → authRequired middleware
  └── verifyAccessToken() → si válido → req.user = payload → controlador

TOKEN EXPIRADO:
  Frontend → detecta 401 → POST /api/refresh (cookie se envía automáticamente)
  └── verifyRefreshToken() → nuevo accessToken → el usuario no nota nada

LOGOUT:
  Frontend → POST /api/logout → servidor borra cookie → frontend borra sessionStorage
```

---

## ➕ Cómo agregar un nuevo campo a las tareas

1. **Backend - Modelo** (`src/models/task.js`):
   ```js
   // Agrega el campo al Schema
   category: {
     type: String,
     default: "general",
   }
   ```

2. **Backend - Controlador** (`src/controllers/taskController.js`):
   ```js
   // En createTask y updateTask, lee el nuevo campo:
   const { title, description, priority, dueDate, category } = req.body;
   // Agrégalo al objeto de creación/actualización
   ```

3. **Frontend - Formulario** (`src/components/tasks/TaskForm.jsx`):
   ```jsx
   // Agrega al estado inicial
   const [formData, setFormData] = useState({
     ...
     category: taskToEdit?.category || "general",
   });
   // Agrega el input en el JSX
   ```

4. **Frontend - Tarjeta** (`src/components/tasks/TaskCard.jsx`):
   ```jsx
   // Muestra el nuevo campo en la tarjeta
   {task.category && <span>{task.category}</span>}
   ```

---

## 🎨 Paleta de colores pastel

| Variable CSS                | Color      | Uso                        |
|-----------------------------|------------|----------------------------|
| `--color-bg`                | `#f5f0ff`  | Fondo principal            |
| `--color-primary`           | `#9b72cf`  | Botones, bordes activos     |
| `--color-secondary`         | `#f9a8d4`  | Badge prioridad alta       |
| `--color-accent`            | `#a7f3d0`  | Badge prioridad baja       |
| `--color-warning`           | `#fde68a`  | Badge prioridad media      |
| `--color-danger`            | `#fca5a5`  | Errores, eliminar          |
