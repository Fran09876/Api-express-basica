const express = require('express');
const app = express();
const port = 3000;

// Middleware para que Express entienda el formato JSON que enviaremos desde Postman
app.use(express.json());

// Simularemos nuestra base de datos con este arreglo temporal
let usuarios = [
    { id: 1, usuario: 'admin', password: '123', rol: 'administrador' },
    { id: 2, usuario: 'juanp', password: 'abc', rol: 'usuario' }
];

// 1. GET (Sin parámetros) - Obtener todos los usuarios
app.get('/usuarios', (req, res) => {
    res.json(usuarios);
});

// 2. GET (Con parámetro) - Obtener un usuario por su ID
app.get('/usuarios/:id', (req, res) => {
    const idBuscado = parseInt(req.params.id);
    const usuario = usuarios.find(u => u.id === idBuscado);
    
    if (usuario) {
        res.json(usuario);
    } else {
        res.status(404).json({ mensaje: 'Usuario no encontrado' });
    }
});

// 3. POST - Crear un nuevo usuario
app.post('/usuarios', (req, res) => {
    const nuevoUsuario = req.body;
    // Asignar un ID automáticamente basado en el tamaño del arreglo
    nuevoUsuario.id = usuarios.length > 0 ? usuarios[usuarios.length - 1].id + 1 : 1;
    
    usuarios.push(nuevoUsuario);
    res.status(201).json({ mensaje: 'Usuario creado exitosamente', usuario: nuevoUsuario });
});

// 4. PUT (Con parámetro) - Actualizar un usuario existente
app.put('/usuarios/:id', (req, res) => {
    const idBuscado = parseInt(req.params.id);
    const indice = usuarios.findIndex(u => u.id === idBuscado);
    
    if (indice !== -1) {
        // Actualizamos los datos, manteniendo el mismo ID
        usuarios[indice] = { id: idBuscado, ...req.body };
        res.json({ mensaje: 'Usuario actualizado', usuario: usuarios[indice] });
    } else {
        res.status(404).json({ mensaje: 'Usuario no encontrado para actualizar' });
    }
});

// 5. DELETE (Con parámetro) - Eliminar un usuario
app.delete('/usuarios/:id', (req, res) => {
    const idBuscado = parseInt(req.params.id);
    const indice = usuarios.findIndex(u => u.id === idBuscado);
    
    if (indice !== -1) {
        const usuarioEliminado = usuarios.splice(indice, 1);
        res.json({ mensaje: 'Usuario eliminado', usuario: usuarioEliminado[0] });
    } else {
        res.status(404).json({ mensaje: 'Usuario no encontrado para eliminar' });
    }
});

// Iniciar el servidor permitiendo conexiones externas
app.listen(port, '0.0.0.0', () => {
    console.log(`API de usuarios ejecutándose en el puerto ${port}`);
});
