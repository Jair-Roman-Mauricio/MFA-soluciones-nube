# TechStore Inventory Management System

![TechStore Banner](https://img.shields.io/badge/Stack-React_19_|_Node.js_20_|_PostgreSQL-663af3?style=for-the-badge)
![MFA Status](https://img.shields.io/badge/Security-MFA_Enforced-green?style=for-the-badge)

Sistema avanzado de gestión de inventarios con control de acceso granular (RBAC/ABAC) y autenticación robusta de doble factor. Diseñado con una estética futurista "Midnight Command Center".

## 🚀 Despliegue con Docker

El proyecto está completamente contenedorizado para facilitar su ejecución en cualquier entorno.

### Requisitos Previos
- **Docker** y **Docker Compose** instalados.
- Puerto **3000** (Frontend), **4000** (Backend) y **5432** (Database) disponibles.

### Instalación Rápida
1. Clonar el repositorio.
2. Ejecutar el siguiente comando en la raíz del proyecto:
   ```bash
   docker compose up -d --build
   ```
3. El sistema estará disponible en:
   - **Frontend:** [http://localhost:3000](http://localhost:3000)
   - **Backend API:** [http://localhost:4000](http://localhost:4000)

## 👥 Credenciales de Prueba

Todos los usuarios de prueba comparten la contraseña: `TechStore123!`

| Rol | Email | Atribución |
|-----|-------|------------|
| **Administrador** | `admin@techstore.com` | Acceso Total Global |
| **Gerente** | `gerente_lima@techstore.com` | Tienda Lima (Gestión Completa) |
| **Empleado** | `empleado_lima@techstore.com` | Tienda Lima (Solo Stock) |
| **Auditor** | `auditor@techstore.com` | Solo Lectura Global |

*Nota: Si el Auditor no existe por seed, puede ser creado por el Administrador en el panel de Usuarios.*

## 🔐 Guía de Uso del MFA (Doble Factor)

Para una seguridad máxima, el sistema soporta MFA mediante TOTP (Google Authenticator).

1. **Activación:** Al iniciar sesión por primera vez, dirígete a "Configurar MFA Ahora" en el Dashboard.
2. **Vinculación:** Escanea el código QR con **Google Authenticator** o **Microsoft Authenticator**.
3. **Verificación:** Introduce el código de 6 dígitos para confirmar la vinculación.
4. **Login Seguro:** En cada inicio de sesión posterior, el sistema te solicitará el código dinámico de tu aplicación.

## 🛡️ Matriz de Permisos (RBAC / ABAC)

| Función | Administrador | Gerente | Empleado | Auditor |
|---------|:---:|:---:|:---:|:---:|
| Ver todos los productos | ✅ | 🏪 Solo su tienda | 🏪 Solo su tienda | ✅ |
| Crear productos | ✅ | ✅ (Su tienda) | ❌ | ❌ |
| Editar Precios | ✅ | ✅ (Su tienda) | ❌ | ❌ |
| Actualizar Stock | ✅ | ✅ | ✅ | ❌ |
| Eliminar Productos | ✅ | ⚠️ (No Premium) | ❌ | ❌ |
| Gestión de Usuarios | ✅ | ❌ | ❌ | ❌ |
| Ver Auditoría | ✅ | ❌ | ❌ | ✅ |
| Configurar Roles | ✅ | ❌ | ❌ | ❌ |

## 🛠️ Tecnologías Utilizadas

- **Frontend:** React 19, Vite 6, TailwindCSS v4, Recharts (Gráficos), Zustand (Estado).
- **Backend:** Node.js 20, Express 5, Prisma ORM.
- **Base de Datos:** PostgreSQL 16.
- **Seguridad:** JWT (JSON Web Tokens), Speakeasy (MFA/TOTP), Bcrypt (Hashing).
- **Infraestructura:** Docker & Docker Compose.

## 📂 Estructura del Proyecto

```text
├── backend/            # API REST y lógica de negocio
│   ├── prisma/         # Esquema de BD y Migraciones
│   └── src/            # Código fuente (Controllers, Routes, Middlewares)
├── frontend/           # Interfaz de usuario (SPA)
│   ├── src/components/ # Componentes UI Premium
│   └── src/pages/      # Vistas principales del sistema
└── docker-compose.yml  # Orquestación de contenedores
```

---
Desarrollado con pasión por el equipo de **TechStore Inventory Stream**.
