const express = require('express');
const mongoose = require('mongoose'); // Importamos Mongoose para MongoDB
const app = express();
const port = 3000;

app.use(express.json());

// ==========================================
// 1. CONEXIÓN A MONGODB
// ==========================================
mongoose.connect('mongodb://127.0.0.1:27017/mi_api_db')
  .then(() => console.log('¡Conectado a MongoDB con éxito!'))
  .catch(err => console.error('Error al conectar a MongoDB:', err));

// ==========================================
// 2. MODELOS (COLECCIONES)
// ==========================================
const Usuario = mongoose.model('Usuario', new mongoose.Schema({
  usuario: String,
  password: String,
  rol: String
}));

const Articulo = mongoose.model('Articulo', new mongoose.Schema({
  nombre: String,
  precio: Number
}));

const Cliente = mongoose.model('Cliente', new mongoose.Schema({
  nombre: String,
  correo: String
}));

// ==========================================
// 3. RUTAS - USUARIOS
// ==========================================
app.get('/usuarios', async (req, res) => res.json(await Usuario.find()));

app.get('/usuarios/:id', async (req, res) => res.json(await Usuario.findById(req.params.id)));

app.post('/usuarios', async (req, res) => {
    const nuevo = new Usuario(req.body);
    await nuevo.save();
    res.status(201).json({ mensaje: 'Usuario creado', usuario: nuevo });
});

app.put('/usuarios/:id', async (req, res) => {
    const actualizado = await Usuario.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ mensaje: 'Usuario actualizado', usuario: actualizado });
});

app.delete('/usuarios/:id', async (req, res) => {
    const eliminado = await Usuario.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Usuario eliminado', usuario: eliminado });
});

// ==========================================
// 4. RUTAS - ARTÍCULOS
// ==========================================
app.get('/articulos', async (req, res) => res.json(await Articulo.find()));

app.get('/articulos/:id', async (req, res) => res.json(await Articulo.findById(req.params.id)));

app.post('/articulos', async (req, res) => {
    const nuevo = new Articulo(req.body);
    await nuevo.save();
    res.status(201).json({ mensaje: 'Artículo creado', articulo: nuevo });
});

app.put('/articulos/:id', async (req, res) => {
    const actualizado = await Articulo.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ mensaje: 'Artículo actualizado', articulo: actualizado });
});

app.delete('/articulos/:id', async (req, res) => {
    const eliminado = await Articulo.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Artículo eliminado', articulo: eliminado });
});

// ==========================================
// 5. RUTAS - CLIENTES
// ==========================================
app.get('/clientes', async (req, res) => res.json(await Cliente.find()));

app.get('/clientes/:id', async (req, res) => res.json(await Cliente.findById(req.params.id)));

app.post('/clientes', async (req, res) => {
    const nuevo = new Cliente(req.body);
    await nuevo.save();
    res.status(201).json({ mensaje: 'Cliente creado', cliente: nuevo });
});

app.put('/clientes/:id', async (req, res) => {
    const actualizado = await Cliente.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ mensaje: 'Cliente actualizado', cliente: actualizado });
});

app.delete('/clientes/:id', async (req, res) => {
    const eliminado = await Cliente.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Cliente eliminado', cliente: eliminado });
});

// ==========================================
// 6. INICIAR SERVIDOR
// ==========================================
app.listen(port, '0.0.0.0', () => {
    console.log(`API de Express con MongoDB ejecutándose en el puerto ${port}`);
});
