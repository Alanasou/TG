const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');

// Cadastro
router.post('/cadastro', async (req, res) => {
  console.log('Recebido cadastro:', req.body);

  const { tipo, nome, cpf_cnpj, email, telefone, senha, confirmarSenha } = req.body;

  if (senha !== confirmarSenha) {
    return res.status(400).json({ error: 'As senhas não coincidem' });
  }

  const hash = await bcrypt.hash(senha, 10);

  db.query(
    'INSERT INTO usuarios (tipo, nome, cpf_cnpj, email, telefone, senha) VALUES (?, ?, ?, ?, ?, ?)',
    [tipo, nome, cpf_cnpj, email, telefone, hash],
    (err, results) => {
      if (err) {
      console.error('Erro no INSERT:', err);  
      return res.status(500).json({ error: 'Erro ao cadastrar' });
      }

      console.log('Usuário cadastrado com sucesso:', results);
      res.status(201).json({ message: 'Usuário cadastrado com sucesso' });
    }
  );
});

// Login
router.post('/login', (req, res) => {
  const { cpf_cnpj, senha, tipo } = req.body;

  db.query(
    'SELECT * FROM usuarios WHERE cpf_cnpj = ? AND tipo = ?',
    [cpf_cnpj, tipo],
    async (err, results) => {
      if (err || results.length === 0) return res.status(401).json({ error: 'Usuário não encontrado' });

      const usuario = results[0];
      const match = await bcrypt.compare(senha, usuario.senha);
      if (!match) return res.status(401).json({ error: 'Senha incorreta' });

      res.status(200).json({ message: 'Login realizado com sucesso', usuario });
    }
  );
});

module.exports = router;
