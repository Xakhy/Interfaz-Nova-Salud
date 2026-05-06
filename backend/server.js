const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// ===================== BASE DE DATOS EN MEMORIA =====================

let productos = [
  { id: 1, nombre: 'Paracetamol 500mg', categoria: 'Analgésico', precio: 0.50, stock: 100, stockMinimo: 20 },
  { id: 2, nombre: 'Ibuprofeno 400mg', categoria: 'Antiinflamatorio', precio: 1.20, stock: 60, stockMinimo: 15 },
  { id: 3, nombre: 'Amoxicilina 500mg', categoria: 'Antibiótico', precio: 2.50, stock: 8, stockMinimo: 10 },
  { id: 4, nombre: 'Omeprazol 20mg', categoria: 'Gastro', precio: 1.80, stock: 45, stockMinimo: 10 },
  { id: 5, nombre: 'Loratadina 10mg', categoria: 'Antialérgico', precio: 0.80, stock: 5, stockMinimo: 10 },
  { id: 6, nombre: 'Vitamina C 1g', categoria: 'Vitaminas', precio: 1.50, stock: 80, stockMinimo: 20 },
];

let ventas = [
  {
    id: 1,
    fecha: '2025-05-01',
    cliente: 'Juan Pérez',
    total: 5.00,
    metodo: 'Efectivo',
    items: [{ nombre: 'Paracetamol 500mg', cantidad: 10, precio: 0.50 }]
  },
  {
    id: 2,
    fecha: '2025-05-02',
    cliente: 'María López',
    total: 7.20,
    metodo: 'Yape',
    items: [{ nombre: 'Ibuprofeno 400mg', cantidad: 6, precio: 1.20 }]
  },
];

let nextProductoId = 7;
let nextVentaId = 3;

// ===================== RUTAS PRODUCTOS =====================

// Listar productos
app.get('/api/productos', (req, res) => {
  res.json(productos);
});

// Agregar producto
app.post('/api/productos', (req, res) => {
  const { nombre, categoria, precio, stock, stockMinimo } = req.body;
  if (!nombre || precio == null || stock == null) {
    return res.status(400).json({ error: 'Faltan datos obligatorios' });
  }
  const nuevo = { id: nextProductoId++, nombre, categoria: categoria || 'General', precio: parseFloat(precio), stock: parseInt(stock), stockMinimo: parseInt(stockMinimo) || 10 };
  productos.push(nuevo);
  res.status(201).json(nuevo);
});

// Actualizar producto
app.put('/api/productos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const idx = productos.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Producto no encontrado' });
  productos[idx] = { ...productos[idx], ...req.body, id };
  res.json(productos[idx]);
});

// Eliminar producto
app.delete('/api/productos/:id', (req, res) => {
  const id = parseInt(req.params.id);
  productos = productos.filter(p => p.id !== id);
  res.json({ mensaje: 'Producto eliminado' });
});

// Alertas de stock bajo
app.get('/api/alertas', (req, res) => {
  const alertas = productos.filter(p => p.stock <= p.stockMinimo);
  res.json(alertas);
});

// ===================== RUTAS VENTAS =====================

// Listar ventas
app.get('/api/ventas', (req, res) => {
  res.json(ventas);
});

// Registrar venta
app.post('/api/ventas', (req, res) => {
  const { cliente, items, metodo } = req.body;
  if (!items || items.length === 0) {
    return res.status(400).json({ error: 'La venta debe tener al menos un producto' });
  }

  // Verificar stock y descontar
  for (const item of items) {
    const prod = productos.find(p => p.id === item.productoId);
    if (!prod) return res.status(404).json({ error: `Producto ID ${item.productoId} no encontrado` });
    if (prod.stock < item.cantidad) return res.status(400).json({ error: `Stock insuficiente para ${prod.nombre}` });
  }

  let total = 0;
  const itemsDetalle = [];
  for (const item of items) {
    const prod = productos.find(p => p.id === item.productoId);
    prod.stock -= item.cantidad;
    total += prod.precio * item.cantidad;
    itemsDetalle.push({ nombre: prod.nombre, cantidad: item.cantidad, precio: prod.precio });
  }

  const nuevaVenta = {
    id: nextVentaId++,
    fecha: new Date().toISOString().split('T')[0],
    cliente: cliente || 'Cliente General',
    total: parseFloat(total.toFixed(2)),
    metodo: metodo || 'Efectivo',
    items: itemsDetalle
  };

  ventas.unshift(nuevaVenta);
  res.status(201).json(nuevaVenta);
});

// ===================== DASHBOARD =====================
app.get('/api/dashboard', (req, res) => {
  const totalProductos = productos.length;
  const alertasCount = productos.filter(p => p.stock <= p.stockMinimo).length;
  const totalVentas = ventas.length;
  const ingresoTotal = ventas.reduce((sum, v) => sum + v.total, 0).toFixed(2);
  res.json({ totalProductos, alertasCount, totalVentas, ingresoTotal });
});

// ===================== INICIO =====================
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor Nova Salud corriendo en http://localhost:${PORT}`);
});
