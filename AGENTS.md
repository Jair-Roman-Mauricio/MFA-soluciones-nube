# AGENTS.md — TechStore Inventory Management System Orchestrator

> **Proyecto:** Sistema de Gestión de Inventario TechStore  
> **Stack:** React 19 (Vite 6) + TailwindCSS v4 · Node.js 20 + Express 5 · PostgreSQL 16 + Prisma  
> **Estética:** AuthKit "Midnight Command Center" Dark Theme

---

## 🎯 Objetivo del Proyecto

Desarrollar una aplicación web fullstack que implemente:
1. **Autenticación robusta** — Registro, Login con JWT, MFA (TOTP/Google Authenticator), bloqueo de cuenta
2. **RBAC** — Control de acceso basado en roles (Admin, Gerente, Empleado, Auditor)
3. **ABAC** — Control de acceso basado en atributos (tienda, premium, campos específicos)
4. **UI Premium** — Interfaz estilo AuthKit con glassmorphism, dark theme, micro-animaciones

---

## 📐 Design System — MANDATORY

### Archivos de Referencia (SIEMPRE consultar antes de escribir cualquier código UI)

| Archivo | Propósito |
|---------|-----------|
| `DESING.md` | Design system completo: colores, tipografía, componentes, do's & don'ts, prompt guide |
| `tailwind-vars.css` | Variables CSS para Tailwind v4 `@theme` — copiar al proyecto frontend |
| `tokens.json` | Design tokens en formato JSON (DTCG) — referencia programática |

### Quick Color Reference
```
Background:    #05060f  (Midnight Abyss)
Text Primary:  #d8ecf8  (Comet)
Text Secondary:#d1e4fa  (Arctic Mist)
CTA:           #663af3  (Neon Violet)
Border Subtle: rgba(186, 215, 247, 0.12)
Placeholder:   #9da7ba  (Whisper Blue)
Focus:         #b6d9fc  (Celestial Light)
```

### Typography
- **Headings (display/heading):** Space Grotesk (substitute for aeonikPro)
- **Body/UI (body/caption):** Inter (substitute for Untitled Sans)
- **Monospace/Data:** IBM Plex Mono (substitute for dotDigital)

### Critical UI Rules
1. ❌ NUNCA usar colores saturados genéricos (red, blue, green planos)
2. ❌ NUNCA usar drop shadows estándar — solo usar las inner shadows de `DESING.md`
3. ❌ NUNCA usar esquinas rectangulares en botones — siempre `999px` (pill) o `6px` para CTA
4. ✅ SIEMPRE usar backgrounds translúcidos con frosted glass effect en cards
5. ✅ SIEMPRE usar `Midnight Abyss` (#05060f) como background principal
6. ✅ SIEMPRE animar transiciones con ease suave (200-300ms)
7. ✅ SIEMPRE importar Google Fonts: Inter, Space Grotesk, IBM Plex Mono

---

## 🏗️ Arquitectura del Proyecto

```
practica-4-soluciones-nube/
├── AGENTS.md                        ← Este archivo (orquestador)
├── DESING.md                        ← Design system reference
├── tailwind-vars.css                ← Tailwind v4 theme tokens
├── tokens.json                      ← Design tokens JSON
│
├── docker-compose.yml               ← PostgreSQL + Backend + Frontend
│
├── backend/                         ← API REST (Node.js + Express)
│   ├── Dockerfile                   ← Multi-stage Node.js image
│   ├── package.json
│   ├── .env                         ← Variables de entorno (NO commitear)
│   ├── .env.example                 ← Template de variables
│   ├── prisma/
│   │   ├── schema.prisma            ← Schema de la BD
│   │   └── seed.js                  ← Datos iniciales
│   └── src/
│       ├── index.js                 ← Entry point del server
│       ├── config/
│       │   ├── database.js          ← Prisma client singleton
│       │   └── env.js               ← Validación de env vars
│       ├── middlewares/
│       │   ├── auth.middleware.js    ← Verificación JWT
│       │   ├── rbac.middleware.js    ← Verificación de roles
│       │   ├── abac.middleware.js    ← Motor de políticas por atributos
│       │   └── error.middleware.js   ← Manejo global de errores
│       ├── controllers/
│       │   ├── auth.controller.js   ← Registro, login, MFA
│       │   ├── roles.controller.js  ← CRUD de roles
│       │   ├── users.controller.js  ← CRUD de usuarios + asignación roles
│       │   ├── tiendas.controller.js ← CRUD opcional de tiendas (Admin)
│       │   └── products.controller.js ← CRUD productos con ABAC
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── roles.routes.js
│       │   ├── users.routes.js
│       │   ├── tiendas.routes.js
│       │   └── products.routes.js
│       ├── validators/
│       │   ├── auth.validator.js    ← Schemas Zod para auth
│       │   ├── roles.validator.js   ← Schemas Zod para roles
│       │   └── products.validator.js ← Schemas Zod para productos
│       └── utils/
│           ├── jwt.utils.js         ← Generar/verificar JWT
│           ├── mfa.utils.js         ← TOTP con otplib
│           ├── password.utils.js    ← Bcrypt hash + validación fuerza
│           └── policy-engine.js     ← Motor ABAC
│
├── frontend/                        ← SPA (React + Vite + Tailwind v4)
│   ├── Dockerfile                   ← Multi-stage Vite build
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   └── src/
│       ├── main.jsx
│       ├── App.jsx                  ← Router + Layout
│       ├── index.css                ← Tailwind + AuthKit tokens
│       ├── components/
│       │   ├── ui/                  ← Componentes base reutilizables
│       │   │   ├── Button.jsx       ← Primary Pill, Solid CTA, Secondary
│       │   │   ├── Input.jsx        ← Minimal Input Field
│       │   │   ├── Card.jsx         ← Glassy Feature Card, Login Form Card
│       │   │   ├── Badge.jsx        ← Status Badge
│       │   │   ├── Modal.jsx        ← Dialog con backdrop blur
│       │   │   ├── Table.jsx        ← Data table con sorting
│       │   │   ├── Toast.jsx        ← Notificaciones
│       │   │   └── Sidebar.jsx      ← Navegación lateral
│       │   ├── auth/                ← Componentes de autenticación
│       │   │   ├── LoginForm.jsx
│       │   │   ├── RegisterForm.jsx
│       │   │   └── MFAVerify.jsx
│       │   ├── layout/              ← Layouts de página
│       │   │   ├── DashboardLayout.jsx
│       │   │   ├── AuthLayout.jsx
│       │   │   └── Navbar.jsx
│       │   └── guards/              ← Protección de rutas
│       │       ├── ProtectedRoute.jsx
│       │       └── RoleGuard.jsx
│       ├── pages/                   ← Páginas completas
│       │   ├── LoginPage.jsx
│       │   ├── RegisterPage.jsx
│       │   ├── MFASetupPage.jsx
│       │   ├── TiendasPage.jsx      ← Gestión de tiendas (Admin)
│       │   ├── DashboardPage.jsx
│       │   ├── RolesPage.jsx
│       │   ├── UsersPage.jsx
│       │   ├── ProductsPage.jsx
│       │   └── AuditLogPage.jsx
│       ├── stores/                  ← Zustand state management
│       │   ├── authStore.js
│       │   └── uiStore.js
│       ├── services/                ← API communication
│       │   ├── api.js               ← Axios instance + JWT interceptor
│       │   ├── auth.service.js
│       │   ├── roles.service.js
│       │   ├── users.service.js
│       │   └── products.service.js
│       └── lib/
│           ├── constants.js
│           └── utils.js
```

---

## 🔧 Autoskill — Skills Necesarias

Ejecutar estos comandos para instalar las skills que guiarán a los agentes:

```bash
# Frontend
autoskill install react-vite          # Scaffolding React + Vite
autoskill install tailwindcss-v4      # TailwindCSS v4 patterns
autoskill install react-router        # React Router v7

# Backend
autoskill install express-api         # Express REST API patterns
autoskill install prisma-postgres     # Prisma ORM + PostgreSQL
autoskill install jwt-authentication  # JWT auth implementation

# General
autoskill install zod-validation      # Schema validation with Zod
autoskill install security-best-practices  # OWASP security patterns
```

---

## 📋 Execution Phases

### Phase 1: Foundation & Auth (Primero)

**Backend:**
1. Inicializar proyecto Node.js en `backend/`
2. Configurar Express con CORS, Helmet, rate-limiting
3. Configurar Prisma con schema completo (todas las tablas)
4. Implementar `password.utils.js` (bcrypt hash + validación)
5. Implementar `jwt.utils.js` (sign + verify)
6. Implementar `mfa.utils.js` (otplib TOTP + QR generation)
7. Crear `auth.controller.js` con register, login, MFA flow
8. Crear `auth.middleware.js` para proteger rutas
9. Seed con tiendas y usuario admin inicial

**Frontend:**
1. Scaffolding Vite + React
2. Configurar Tailwind v4 con `tailwind-vars.css`
3. Crear componentes UI base (Button, Input, Card, Badge)
4. Implementar LoginPage, RegisterPage, MFASetupPage
5. Configurar Zustand store para auth state
6. Configurar Axios con JWT interceptor
7. Implementar ProtectedRoute guard

### Phase 2: RBAC (Segundo)

**Backend:**
1. Implementar `roles.controller.js` (CRUD)
2. Implementar `users.controller.js` (CRUD + asignación roles)
3. Crear `rbac.middleware.js` — `requireRole()` factory
4. Proteger endpoints de roles (solo Admin)
5. Proteger endpoints de usuarios (Admin + Gerente parcial)

**Frontend:**
1. Crear RolesPage con tabla y modal CRUD
2. Crear UsersPage con gestión de roles
3. Implementar RoleGuard para ocultar UI según rol
4. Sidebar dinámico según permisos

### Phase 3: ABAC (Tercero)

**Backend:**
1. Implementar `policy-engine.js` con reglas ABAC
2. Implementar `products.controller.js` (CRUD)
3. Crear `abac.middleware.js` — evaluación de políticas
4. Logging de acciones en `audit_log`
5. Tests de los 4 escenarios de prueba

**Frontend:**
1. Crear ProductsPage con grid/tabla
2. Formulario dinámico según permisos (campos habilitados/deshabilitados)
3. Badges premium con glow
4. AuditLogPage (Admin + Auditor)

### Phase 1.5: Docker Infrastructure

1. Crear `docker-compose.yml` (PostgreSQL 16 + Backend + Frontend)
2. Crear `backend/Dockerfile` (multi-stage, node:20-alpine)
3. Crear `frontend/Dockerfile` (multi-stage, nginx:alpine)
4. Configurar healthchecks y volúmenes persistentes
5. Verificar `docker compose up` levanta el stack completo

### Phase 4: Dashboard & Polish (Final)

1. DashboardPage con métricas y accesos rápidos
2. Micro-animaciones (fade, scale, glow)
3. Responsive design (mobile, tablet, desktop)
4. Error boundaries y loading states
5. Test completo de los 4 escenarios de prueba
6. Docker: validar build y startup completo
7. Seed: verificar datos iniciales post-startup

---

## 🗄️ Database Schema Reference

### Tables

```sql
-- Tiendas
CREATE TABLE tiendas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  ubicacion VARCHAR(200),
  activa BOOLEAN DEFAULT TRUE,
  fecha_creacion TIMESTAMP DEFAULT NOW()
);

-- Usuarios
CREATE TABLE usuarios (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nombre_completo VARCHAR(200) NOT NULL,
  tienda_id INTEGER REFERENCES tiendas(id),
  mfa_habilitado BOOLEAN DEFAULT FALSE,
  mfa_secret VARCHAR(255),
  activo BOOLEAN DEFAULT TRUE,
  intentos_fallidos INTEGER DEFAULT 0,
  bloqueado_hasta TIMESTAMP,
  fecha_creacion TIMESTAMP DEFAULT NOW()
);

-- Roles
CREATE TABLE roles (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(50) UNIQUE NOT NULL, -- Admin, Gerente, Empleado, Auditor
  descripcion TEXT,
  fecha_creacion TIMESTAMP DEFAULT NOW()
);

-- Usuario-Roles (many-to-many)
CREATE TABLE usuario_roles (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
  rol_id INTEGER REFERENCES roles(id) ON DELETE RESTRICT,
  asignado_por INTEGER REFERENCES usuarios(id),
  fecha_asignacion TIMESTAMP DEFAULT NOW(),
  UNIQUE(usuario_id, rol_id)
);

-- Productos
CREATE TABLE productos (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(200) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL,
  stock INTEGER DEFAULT 0,
  categoria VARCHAR(100),
  tienda_id INTEGER REFERENCES tiendas(id),
  es_premium BOOLEAN DEFAULT FALSE,
  creado_por INTEGER REFERENCES usuarios(id),
  fecha_creacion TIMESTAMP DEFAULT NOW(),
  fecha_actualizacion TIMESTAMP DEFAULT NOW()
);

-- Audit Log
CREATE TABLE audit_log (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER REFERENCES usuarios(id),
  accion VARCHAR(50) NOT NULL,    -- CREATE, READ, UPDATE, DELETE, LOGIN, MFA_VERIFY
  recurso VARCHAR(50),            -- producto, rol, usuario
  recurso_id INTEGER,
  detalles JSONB,                 -- Campos modificados, valores anteriores, etc.
  ip_address VARCHAR(45),
  fecha TIMESTAMP DEFAULT NOW()
);
```

### ABAC Policy Matrix

| Acción | Admin | Gerente | Empleado | Auditor |
|--------|-------|---------|----------|---------|
| **SELECT productos** | ✅ Todos | 🏪 Su tienda | 🏪 Su tienda | ✅ Todos (read-only) |
| **INSERT productos** | ✅ Cualquier tienda | 🏪 Su tienda | 🏪 Su tienda, ❌ NO premium | ❌ Sin acceso |
| **UPDATE productos** | ✅ Todo, todas tiendas | 🏪 Su tienda, ❌ excepto categoría | 🏪 Su tienda, solo campo `stock` | ❌ Sin acceso |
| **DELETE productos** | ✅ Cualquier | 🏪 Su tienda, ❌ NO premium | ❌ Sin acceso | ❌ Sin acceso |

---

## 🔒 Security Guidelines

1. **NUNCA** hardcodear secrets, tokens o passwords en el código
2. **SIEMPRE** usar `.env` para configuración sensible (JWT_SECRET, DATABASE_URL)
3. **SIEMPRE** hashear passwords con bcrypt (salt rounds ≥ 12)
4. **SIEMPRE** validar input con Zod antes de procesar
5. **SIEMPRE** usar Helmet para headers de seguridad
6. **SIEMPRE** implementar rate-limiting en endpoints de auth
7. **SIEMPRE** sanitizar queries para prevenir SQL injection (Prisma lo maneja)
8. **SIEMPRE** loguear acciones sensibles en audit_log
9. **JWT payload:** incluir userId, email, roles[], tienda_id — NUNCA incluir password
10. **MFA:** máximo 3 intentos de verificación, luego requiere re-login

---

## 🎨 Component Implementation Guide

### Botones
```jsx
// CTA (Call to Action) — Neon Violet
<button className="bg-neon-violet text-ghost-white px-6 py-3 rounded-md font-medium hover:brightness-110 transition-all duration-200">
  Continuar
</button>

// Primary Pill — Translucent
<button className="bg-[rgba(186,214,247,0.06)] text-ghost-white border border-ghost-white/20 px-4 py-2 rounded-full hover:bg-[rgba(186,214,247,0.12)] transition-all duration-200">
  Acción
</button>

// Secondary Outline — Pill
<button className="bg-transparent text-arctic-mist border border-[rgba(186,215,247,0.12)] px-4 py-2 rounded-full hover:bg-[rgba(186,215,247,0.06)] transition-all duration-200">
  Cancelar
</button>
```

### Cards
```jsx
// Glassy Feature Card
<div className="bg-[rgba(186,214,247,0.03)] rounded-xl p-6"
     style={{ boxShadow: 'rgba(199, 211, 234, 0.12) 0px 1px 1px 0px inset, rgba(199, 211, 234, 0.05) 0px 24px 48px 0px inset, rgba(6, 6, 14, 0.7) 0px 24px 32px 0px' }}>
  {/* content */}
</div>

// Login Form Card
<div className="bg-[rgba(5,6,15,0.97)] rounded-2xl p-8"
     style={{ boxShadow: 'rgba(216, 236, 248, 0.2) 0px 1px 1px 0px inset, rgba(168, 216, 245, 0.06) 0px 24px 48px 0px inset, rgba(0, 0, 0, 0.3) 0px 16px 32px 0px' }}>
  {/* content */}
</div>
```

### Inputs
```jsx
// Minimal Input Field
<input
  className="w-full bg-[rgba(199,211,234,0.06)] border border-ghost-white/20 text-ghost-white placeholder-whisper-blue px-3 py-2.5 rounded-sm focus:border-celestial-light focus:outline-none transition-colors duration-200"
  placeholder="Email"
/>
```

---

## 🧪 Test Scenarios

### Escenario 1: Login con MFA
```
1. POST /api/auth/login { email: "gerente@techstore.com", password: "Gerente123!" }
2. Response: { mfa_required: true, temp_token: "..." }
3. POST /api/auth/mfa/verify { temp_token: "...", code: "123456" }
4. Response: { token: "jwt...", user: { ... } }
```

### Escenario 2: RBAC — Empleado intenta crear rol
```
1. POST /api/roles (con token de Empleado)
2. Response: 403 { error: "No tienes permisos de Administrador" }
```

### Escenario 3: ABAC — Gerente modifica producto
```
1. PUT /api/products/1 { precio: 2999.99 } (Gerente de Lima, producto de Lima)
2. Response: 200 { producto actualizado }
```

### Escenario 4: ABAC — Empleado intenta eliminar
```
1. DELETE /api/products/1 (con token de Empleado)
2. Response: 403 { error: "Empleados no pueden eliminar productos" }
```

---

## 📝 Conventions

- **Naming:** camelCase para JS, snake_case para BD, kebab-case para archivos
- **Imports:** Absolute imports con alias `@/` en frontend
- **Responses:** `{ success: boolean, data?: any, error?: string, message?: string }`
- **HTTP Status:** 200 (OK), 201 (Created), 400 (Bad Request), 401 (Unauthorized), 403 (Forbidden), 404 (Not Found), 500 (Server Error)
- **Commits:** Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`)
- **Comments:** En español para documentación, en inglés para código técnico
