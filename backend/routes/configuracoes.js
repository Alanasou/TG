const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');

// Buscar configurações do usuário
router.get('/:usuarioId', (req, res) => {
  const { usuarioId } = req.params;

  const query = `
    SELECT 
      u.id, u.nome, u.email, u.telefone, u.endereco,
      COALESCE(c.notificacoes_push, 1) as notificacoes_push,
      COALESCE(c.promocoes_ofertas, 1) as promocoes_ofertas,
      COALESCE(c.termos_aceitos, 0) as termos_aceitos,
      c.termos_aceitos_em
    FROM usuarios u
    LEFT JOIN configuracoes_usuario c ON u.id = c.usuario_id
    WHERE u.id = ?
  `;

  db.query(query, [usuarioId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }
    
    res.json(results[0]);
  });
});

// Atualizar configurações
router.put('/:usuarioId', (req, res) => {
  const { usuarioId } = req.params;
  const { notificacoes_push, promocoes_ofertas } = req.body;

  const query = `
    INSERT INTO configuracoes_usuario (usuario_id, notificacoes_push, promocoes_ofertas) 
    VALUES (?, ?, ?)
    ON DUPLICATE KEY UPDATE 
      notificacoes_push = VALUES(notificacoes_push),
      promocoes_ofertas = VALUES(promocoes_ofertas),
      updated_at = CURRENT_TIMESTAMP
  `;

  db.query(query, [usuarioId, notificacoes_push, promocoes_ofertas], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Configurações atualizadas com sucesso' });
  });
});

// Aceitar termos
router.post('/:usuarioId/aceitar-termos', (req, res) => {
  const { usuarioId } = req.params;

  const query = `
    INSERT INTO configuracoes_usuario (usuario_id, termos_aceitos, termos_aceitos_em) 
    VALUES (?, TRUE, CURRENT_TIMESTAMP)
    ON DUPLICATE KEY UPDATE 
      termos_aceitos = TRUE,
      termos_aceitos_em = CURRENT_TIMESTAMP,
      updated_at = CURRENT_TIMESTAMP
  `;

  db.query(query, [usuarioId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Termos aceitos com sucesso' });
  });
});

// Alterar senha
router.put('/:usuarioId/alterar-senha', async (req, res) => {
  const { usuarioId } = req.params;
  const { senha_atual, nova_senha, confirmar_senha } = req.body;

  if (nova_senha !== confirmar_senha) {
    return res.status(400).json({ error: 'As senhas não coincidem' });
  }

  if (nova_senha.length < 6) {
    return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres' });
  }

  try {
    // Buscar usuário e verificar senha atual
    db.query(
      'SELECT senha FROM usuarios WHERE id = ?',
      [usuarioId],
      async (err, results) => {
        if (err || results.length === 0) {
          return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        const usuario = results[0];
        const senhaCorreta = await bcrypt.compare(senha_atual, usuario.senha);
        
        if (!senhaCorreta) {
          return res.status(401).json({ error: 'Senha atual incorreta' });
        }

        // Criptografar nova senha
        const hash = await bcrypt.hash(nova_senha, 10);

        // Atualizar senha
        db.query(
          'UPDATE usuarios SET senha = ? WHERE id = ?',
          [hash, usuarioId],
          (err, results) => {
            if (err) {
              return res.status(500).json({ error: err.message });
            }
            res.json({ message: 'Senha alterada com sucesso' });
          }
        );
      }
    );
  } catch (error) {
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Excluir conta
router.delete('/:usuarioId', (req, res) => {
  const { usuarioId } = req.params;
  const { senha } = req.body;

  // Primeiro verificar a senha
  db.query(
    'SELECT senha FROM usuarios WHERE id = ?',
    [usuarioId],
    async (err, results) => {
      if (err || results.length === 0) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      const usuario = results[0];
      const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
      
      if (!senhaCorreta) {
        return res.status(401).json({ error: 'Senha incorreta' });
      }

      // Excluir usuário (o CASCADE vai excluir as configurações também)
      db.query('DELETE FROM usuarios WHERE id = ?', [usuarioId], (err, results) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Conta excluída com sucesso' });
      });
    }
  );
});

module.exports = router;