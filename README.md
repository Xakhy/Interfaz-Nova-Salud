# 💊 Nova Salud - Software de Gestión de Botica

Sistema web de gestión de inventario y ventas para la botica "Nova Salud".

---

## 🚀 Cómo ejecutar en VS Code

### Requisitos previos
- [Node.js](https://nodejs.org/) instalado (versión 16 o superior)

---

### Paso 1 — Instalar y ejecutar el Backend

Abre una terminal en VS Code (`Ctrl + ñ` o `Terminal > New Terminal`):

```bash
cd nova-salud/backend
npm install
node server.js
```

✅ Verás: `Servidor Nova Salud corriendo en http://localhost:3000`

---

### Paso 2 — Abrir el Frontend

Abre el archivo `nova-salud/frontend/index.html` directamente en tu navegador:

- Click derecho sobre `index.html` → **"Open with Live Server"** (si tienes la extensión Live Server en VS Code)
- O simplemente **arrastra el archivo** `index.html` al navegador (Chrome, Edge, Firefox)

---

## 📦 Estructura del proyecto

```
nova-salud/
├── backend/
│   ├── server.js        ← API REST con Express
│   └── package.json
├── frontend/
│   ├── index.html       ← App principal
│   ├── css/
│   │   └── style.css    ← Estilos
│   └── js/
│       └── app.js       ← Lógica del frontend
└── README.md
```

---

## ✅ Módulos del sistema

| Módulo | Funcionalidad |
|--------|--------------|
| 📊 Dashboard | Estadísticas en tiempo real, últimas ventas |
| 📦 Inventario | Agregar, editar y eliminar productos |
| 🛒 Nueva Venta | Carrito de compras, descuento automático de stock |
| 📋 Historial Ventas | Registro completo de ventas |
| ⚠ Alertas Stock | Productos con stock por debajo del mínimo |

---

## 🔗 Rutas de la API

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/productos | Listar productos |
| POST | /api/productos | Agregar producto |
| PUT | /api/productos/:id | Editar producto |
| DELETE | /api/productos/:id | Eliminar producto |
| GET | /api/ventas | Listar ventas |
| POST | /api/ventas | Registrar venta |
| GET | /api/alertas | Productos con stock bajo |
| GET | /api/dashboard | Datos del dashboard |
