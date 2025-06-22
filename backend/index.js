const express = require('express');
const cors = require('cors');
const app = express();
const usuariosRoutes = require('./routes/usuarios');
const db = require('./db'); // Certifique-se que o arquivo db.js existe

app.use(cors());
app.use(express.json());

app.use('/usuarios', usuariosRoutes);

app.listen(3000, '0.0.0.0', () => {
  console.log('Servidor rodando na porta 3000');
});
