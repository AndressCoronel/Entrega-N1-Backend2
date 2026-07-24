# E-commerce API - Primera Entrega (Backend II)

Este proyecto corresponde a la **Primera Entrega** del curso de **Backend II**, en la cual se ha implementado un completo sistema de autenticación, registro y autorización de usuarios utilizando Mongoose, bcrypt, Passport y JSON Web Tokens (JWT).

---

## 🛠️ Tecnologías y Dependencias Añadidas

Para esta entrega se incorporaron las siguientes dependencias clave:
- **`bcrypt`**: Encriptación segura de contraseñas de usuarios mediante algoritmos de hashing.
- **`passport`** & **`passport-local`**: Middleware de autenticación extensible para Node.js, configurado para flujos de registro y login tradicionales.
- **`passport-jwt`**: Estrategia de Passport para autenticación mediante JSON Web Tokens.
- **`jsonwebtoken`**: Generación, firma y verificación de tokens JWT.
- **`cookie-parser`**: Middleware para el análisis y gestión de Cookies del navegador.

---

## 💾 Modelos de Datos (Mongoose)

### 1. Usuarios (`src/models/users.model.js`)
- **Colección**: `users`
- **Esquema**:
  - `first_name`: `String` (Requerido)
  - `last_name`: `String` (Requerido)
  - `email`: `String` (Requerido, único para evitar duplicados)
  - `age`: `Number` (Requerido)
  - `password`: `String` (Requerido, almacenado en formato hash usando `bcrypt`)
  - `cart`: `ObjectId` que referencia a la colección `carts` (Requerido, se crea y asocia un carrito vacío automáticamente en el registro)
  - `role`: `String` (Por defecto: `'user'`)

---

## 🔐 Seguridad y Estrategias Passport

### 1. Encriptación (`src/utils.js`)
Se emplean funciones utilitarias basadas en `bcrypt` para el manejo seguro de credenciales:
- `createHash(password)`: Genera un hash robusto de manera síncrona.
- `isValidPassword(user, password)`: Compara la contraseña en texto plano ingresada en el login con el hash guardado en la base de datos de manera segura.

### 2. Estrategias Passport (`src/config/passport.config.js`)
- **Estrategia `'register'`**: Gestiona el registro del usuario. Valida que el email no esté en uso. Crea de forma automática y asocia un carrito de compras (`CartModel.create`) al usuario registrado antes de guardarlo en la base de datos.
- **Estrategia `'login'`**: Verifica la existencia del usuario y la validez de la contraseña.
- **Estrategia `'current'`**: Extrae el token JWT utilizando un extractor personalizado que busca tanto en la cookie HttpOnly `coderCookieToken` como en los Headers (`Authorization: Bearer <token>`). Valida el token y realiza un `.populate('cart')` automático para devolver los datos completos del usuario y su carrito asociado.

---

## 🛣️ Nuevas Rutas y Endpoints de Sesiones

El enrutador `/api/sessions` (`src/routes/sessions.router.js`) expone las siguientes rutas:

### 1. Registro (`POST /api/sessions/register`)
- Registra un nuevo usuario en la base de datos.
- Asocia un carrito vacío al usuario en el proceso.

### 2. Inicio de Sesión (`POST /api/sessions/login`)
- Verifica credenciales y genera un token JWT firmado de 24 horas.
- Envía el token al cliente tanto en la respuesta JSON como a través de una cookie segura de tipo **`HttpOnly`** (`coderCookieToken`).

### 3. Sesión Actual (`GET /api/sessions/current`)
- Valida la sesión actual del usuario mediante el token JWT.
- Retorna la información del usuario logueado con su carrito populado.
- Protegido mediante la estrategia `'current'` de Passport.

### 4. Cierre de Sesión (`POST /api/sessions/logout`)
- Limpia la cookie `coderCookieToken` eliminando la sesión del cliente de manera efectiva.

---

## 🖥️ Interfaz y Vistas Handlebars (`/`)

Se diseñó e integró un flujo de UI/UX moderno y responsivo con estilos oscuros premium (Glassmorphism):
- **`/login`**: Formulario de inicio de sesión con manejo de errores vía AJAX. Redirige a `/profile` al loguearse con éxito.
- **`/register`**: Formulario de registro con retroalimentación en tiempo real. Redirige a `/login` tras el registro exitoso.
- **`/profile`**: Panel privado del usuario donde se muestran sus datos de cuenta, iniciales calculadas dinámicamente y los detalles del carrito de compras asociado (`id` y cantidad de productos).
- **Navbar Dinámico (`main.handlebars`)**: Muestra enlaces de navegación inteligentes según el estado de la sesión (ej. si está autenticado, muestra "Perfil", "Carrito" y "Salir", ocultando "Iniciar Sesión" y "Registrarse").

---

## 🚀 Instrucciones de Ejecución

1. **Asegúrate de tener MongoDB en ejecución localmente** en `mongodb://127.0.0.1:27017/` (base de datos `ecommerce`).
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Ejecuta el servidor en modo desarrollo:
   ```bash
   npm run dev
   ```
4. O ejecuta el servidor en producción:
   ```bash
   npm start
   ```
5. Navega a `http://localhost:8080/login` para iniciar la navegación e interactuar con el sistema de autenticación.

