const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
const port = 3000;

app.use(express.json());

const opcionesCors = {
        origin: [
        'http://localhost:8080', 
        'http://127.0.0.1:5500',
        'http://10.168.72.6:8080' // La IP de tu compañero
    ],
    // 2. Le decimos qué métodos están permitidos (incluyendo el OPTIONS problemático)
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    // 3. Le decimos qué encabezados especiales vamos a dejar pasar
    allowedHeaders: ['Content-Type', 'Authorization']
};

// Aplicamos la configuración
app.use(cors(opcionesCors));


const SECRET_KEY = "mi_clave_super_secreta_ito"; 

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
  usuario: { type: String, required: true },
  password: { type: String, required: true },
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
// 3. ZONA PÚBLICA
// ==========================================
app.post('/usuarios', async (req, res) => {
    try {
        const { usuario, password, rol } = req.body;
        const passwordEncriptada = await bcrypt.hash(password, 10);
        const nuevoUsuario = new Usuario({ usuario, password: passwordEncriptada, rol });
        await nuevoUsuario.save();
        res.status(201).json({ mensaje: 'Usuario creado exitosamente', usuario: nuevoUsuario });
    } catch (error) {
        res.status(400).json({ mensaje: 'Error al registrar', error: error.message });
    }
});

app.post('/login', async (req, res) => {
    try {
        const { usuario, password } = req.body;
        const user = await Usuario.findOne({ usuario: usuario });
        if (!user) return res.status(404).json({ mensaje: 'Usuario no encontrado' });

        const passwordValida = await bcrypt.compare(password, user.password);
        if (!passwordValida) return res.status(401).json({ mensaje: 'Contraseña incorrecta' });

        // Aquí guardamos el rol en el token
        const token = jwt.sign({ id: user._id, rol: user.rol }, SECRET_KEY, { expiresIn: '3m' });
        res.json({ mensaje: 'Login exitoso', token });
    } catch (error) {
        res.status(500).json({ mensaje: 'Error en el servidor', error: error.message });
    }
});

// ==========================================
// 4. LOS CADENEROS (MIDDLEWARES)
// ==========================================

// Cadenero 1: Verifica que traigas un Token válido (Aplica para TODOS)
const verificarToken = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(403).json({ mensaje: 'Acceso denegado. Se requiere Token.' });

    try {
        const tokenLimpio = token.startsWith('Bearer ') ? token.slice(7, token.length) : token;
        const verificado = jwt.verify(tokenLimpio, SECRET_KEY);
        req.user = verificado; // Guardamos los datos del token para usarlos después
        next(); 
    } catch (error) {
        res.status(401).json({ mensaje: 'Token inválido o expirado' });
    }
};

// Cadenero 2: Verifica que tu rol sea administrador (Solo aplica para POST, PUT, DELETE)
const verificarAdministrador = (req, res, next) => {
    // Aceptamos "admin" o "administrador" por si lo escribiste diferente al registrarte
    if (req.user.rol !== 'administrador' && req.user.rol !== 'admin') {
        return res.status(403).json({ mensaje: 'Acceso denegado: Tu rol de usuario solo permite lectura (GET).' });
    }
    next();
};

// Activar el Cadenero 1 para TODO lo que esté abajo
app.use(verificarToken);

// ==========================================
// 5. ZONA PROTEGIDA (Operaciones CRUD)
// ==========================================

// --- Usuarios ---
app.get('/usuarios', async (req, res) => res.json(await Usuario.find()));
app.get('/usuarios/:id', async (req, res) => res.json(await Usuario.findById(req.params.id)));
// Le inyectamos el Cadenero 2 a las modificaciones:
app.put('/usuarios/:id', verificarAdministrador, async (req, res) => {
    const actualizado = await Usuario.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ mensaje: 'Usuario actualizado', usuario: actualizado });
});
app.delete('/usuarios/:id', verificarAdministrador, async (req, res) => {
    const eliminado = await Usuario.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Usuario eliminado', usuario: eliminado });
});

// --- Artículos ---
app.get('/articulos', async (req, res) => res.json(await Articulo.find()));
app.post('/articulos', verificarAdministrador, async (req, res) => {
    const nuevo = new Articulo(req.body);
    await nuevo.save();
    res.status(201).json({ mensaje: 'Artículo creado', articulo: nuevo });
});
app.delete('/articulos/:id', verificarAdministrador, async (req, res) => {
    const eliminado = await Articulo.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Artículo eliminado', articulo: eliminado });
});

// --- Clientes ---
app.get('/clientes', async (req, res) => res.json(await Cliente.find()));
app.post('/clientes', verificarAdministrador, async (req, res) => {
    const nuevo = new Cliente(req.body);
    await nuevo.save();
    res.status(201).json({ mensaje: 'Cliente creado', cliente: nuevo });
});
app.delete('/clientes/:id', verificarAdministrador, async (req, res) => {
    const eliminado = await Cliente.findByIdAndDelete(req.params.id);
    res.json({ mensaje: 'Cliente eliminado', cliente: eliminado });
});

// ==========================================
// 6. INICIAR SERVIDOR
// ==========================================
app.listen(port, '0.0.0.0', () => {
    console.log(`API Segura con Roles ejecutándose en el puerto ${port}`);
});
