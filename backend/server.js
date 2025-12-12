const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db');

const app = express();

// Middlewares
app.use(cors({
  origin: ['http://localhost:3000', 'http://192.168.0.103:3000', 'exp://192.168.18.221:19000', 'http://localhost:19006'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir arquivos estáticos
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Importar rotas
const usuarioRoutes = require('./routes/usuarios');
const agendamentoRoutes = require('./routes/agendamentos');
const mensagemRoutes = require('./routes/mensagens');
const favoritoRoutes = require('./routes/favoritos');
const configuracoesRoutes = require('./routes/configuracoes');
const chatRoutes = require('./routes/chat');
const petsittersRoutes = require('./routes/petsitters');
const buscaRoutes = require('./routes/busca');
const petRoutes = require('./routes/pets');
const avaliacaoRoutes = require('./routes/avaliacoes');


// Rotas
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/agendamentos', agendamentoRoutes);
app.use('/api/mensagens', mensagemRoutes);
app.use('/api/favoritos', favoritoRoutes);
app.use('/api/configuracoes', configuracoesRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/petsitters', petsittersRoutes);
app.use('/api', buscaRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/avaliacoes', avaliacaoRoutes);


// Rota para serviços disponíveis
app.get('/api/servicos', (req, res) => {
  const servicos = [
    { id: 1, nome: 'Passeio', descricao: 'Passeio com seu pet' },
    { id: 2, nome: 'Hospedagem', descricao: 'Hospedagem para seu pet' },
    { id: 3, nome: 'Creche', descricao: 'Creche diária' },
    { id: 4, nome: 'Banho & Tosa', descricao: 'Serviços de beleza' },
    { id: 5, nome: 'Veterinário', descricao: 'Acompanhamento veterinário' },
    { id: 6, nome: 'Medicação', descricao: 'Administração de medicamentos' }
  ];
  res.json(servicos);
});


// Rota para obter dados completos do usuário
app.get('/api/usuarios/:id/completo', (req, res) => {
  const { id } = req.params;
  
  const query = 'SELECT * FROM usuarios WHERE id = ?';
  db.query(query, [id], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    // Remover dados sensíveis
    const usuario = results[0];
    delete usuario.senha;
    
    res.json(usuario);
  });
});

// Rota para upload de foto de usuário (para resolver erro 404)
const multer = require('multer');
const fs = require('fs');

// Criar diretório de uploads se não existir
const uploadDir = path.join(__dirname, 'uploads', 'usuarios');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, `usuario-${req.params.id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage: storage });

// Rota de upload de foto
app.post('/api/usuarios/:id/upload-foto', upload.single('foto'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhuma imagem enviada' });
  }
  
  const fotoUrl = `/uploads/usuarios/${req.file.filename}`;
  
  const query = 'UPDATE usuarios SET foto_perfil = ? WHERE id = ?';
  db.query(query, [fotoUrl, req.params.id], (err, results) => {
    if (err) {
      console.error('Erro ao atualizar foto:', err);
      return res.status(500).json({ error: 'Erro ao atualizar foto no banco de dados' });
    }
    
    res.json({ 
      success: true, 
      foto_url: fotoUrl,
      message: 'Foto atualizada com sucesso'
    });
  });
});

// Rota health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Backend Rolê de Pet funcionando!',
    timestamp: new Date().toISOString()
  });
});

// Rota de teste simples
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend funcionando corretamente!',
    timestamp: new Date().toISOString()
  });
});

// Rota raiz
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Rolê de Pet',
    version: '1.0.0',
    endpoints: {
      usuarios: '/api/usuarios',
      usuarios_petsitters: '/api/usuarios/petsitters',
      usuarios_upload: '/api/usuarios/:id/upload-foto',
      agendamentos: '/api/agendamentos',
      petsitters: '/api/petsitters',
      servicos: '/api/servicos',
      health: '/api/health',
      uploads: '/api/uploads',
      codigos: '/api/codigos'
    }
  });
});

// Middleware para rotas não encontradas
app.use('*', (req, res) => {
  res.status(404).json({ 
    error: 'Rota não encontrada',
    path: req.originalUrl,
    method: req.method 
  });
});

// Middleware de tratamento de erro global
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: 'Erro no upload do arquivo' });
  }
  
  res.status(500).json({ 
    error: 'Erro interno do servidor',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`=== Servidor Rolê de Pet ===`);
  console.log(`Servidor rodando em: http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Teste: http://localhost:${PORT}/api/test`);
  console.log(`Uploads estáticos: http://localhost:${PORT}/uploads`);
  console.log(`Petsitters: http://localhost:${PORT}/api/usuarios/petsitters`);
  console.log(`==================================`);
});