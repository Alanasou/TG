const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();

// Middlewares
app.use(cors({
  origin: ['http://localhost:3000', 'http://192.168.0.103:3000', 'exp://192.168.0.103:19000'],
  credentials: true
}));
app.use(express.json());

// Importar rotas
const usuarioRoutes = require('./routes/usuarios');
const agendamentoRoutes = require('./routes/agendamentos');
const petRoutes = require('./routes/pets');
const mensagemRoutes = require('./routes/mensagens');
const favoritoRoutes = require('./routes/favoritos');
const configuracoesRoutes = require('./routes/configuracoes');
const chatRoutes = require('./routes/chat');
const petsittersRoutes = require('./routes/petsitters');
const buscaRoutes = require('./routes/busca');

// Rotas
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/agendamentos', agendamentoRoutes);
app.use('/api/pets', petRoutes);
app.use('/api/mensagens', mensagemRoutes);
app.use('/api/favoritos', favoritoRoutes);
app.use('/api/configuracoes', configuracoesRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/petsitters', petsittersRoutes);
app.use('/api', buscaRoutes);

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

// Rota para petsitters (profissionais)
app.get('/api/petsitters', (req, res) => {
  const query = `
    SELECT 
      u.id, u.nome, u.email, u.telefone, u.descricao
    FROM usuarios u
    WHERE u.tipo = 'profissional'
  `;
  
  db.query(query, (err, results) => {
    if (err) {
      console.error('Erro ao buscar petsitters:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    res.json(results);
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

// Rota 
app.get('/', (req, res) => {
  res.json({ 
    message: 'API Rolê de Pet',
    version: '1.0.0'
  });
});


// Middleware para rotas não encontradas
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Middleware de tratamento de erro global
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/api/health`);
  console.log(`Teste: http://localhost:${PORT}/api/test`);
});