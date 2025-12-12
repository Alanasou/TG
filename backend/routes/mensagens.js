const express = require('express');
const router = express.Router();
const db = require('../db');

// Enviar mensagem
router.post('/', (req, res) => {
  const { remetente_id, destinatario_id, conteudo } = req.body;

  if (!remetente_id || !destinatario_id || !conteudo) {
    return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
  }

  db.query(
    'INSERT INTO mensagens (remetente_id, destinatario_id, conteudo) VALUES (?, ?, ?)',
    [remetente_id, destinatario_id, conteudo],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ message: 'Mensagem enviada', id: results.insertId });
    }
  );
});

// Buscar conversas do usuário
router.get('/conversas/:usuarioId', (req, res) => {
  const { usuarioId } = req.params;

  const query = `
    SELECT 
      u.id as outro_usuario_id,
      u.nome as outro_usuario_nome,
      u.tipo as outro_usuario_tipo,
      m.conteudo as ultima_mensagem,
      m.created_at as ultima_mensagem_data,
      COUNT(ml.id) as mensagens_nao_lidas
    FROM usuarios u
    INNER JOIN (
      SELECT 
        CASE 
          WHEN remetente_id = ? THEN destinatario_id 
          ELSE remetente_id 
        END as outro_usuario_id,
        MAX(created_at) as max_data
      FROM mensagens 
      WHERE remetente_id = ? OR destinatario_id = ?
      GROUP BY outro_usuario_id
    ) ultimas ON u.id = ultimas.outro_usuario_id
    INNER JOIN mensagens m ON m.created_at = ultimas.max_data
    LEFT JOIN mensagens ml ON ml.destinatario_id = ? AND ml.remetente_id = u.id AND ml.lida = FALSE
    GROUP BY u.id, u.nome, u.tipo, m.conteudo, m.created_at
    ORDER BY ultimas.max_data DESC
  `;

  db.query(query, [usuarioId, usuarioId, usuarioId, usuarioId], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Buscar mensagens entre dois usuários
router.get('/:usuario1Id/:usuario2Id', (req, res) => {
  const { usuario1Id, usuario2Id } = req.params;

  const query = `
    SELECT m.*, u.nome as remetente_nome, u.tipo as remetente_tipo
    FROM mensagens m
    JOIN usuarios u ON m.remetente_id = u.id
    WHERE (m.remetente_id = ? AND m.destinatario_id = ?) 
       OR (m.remetente_id = ? AND m.destinatario_id = ?)
    ORDER BY m.created_at ASC
  `;

  db.query(query, [usuario1Id, usuario2Id, usuario2Id, usuario1Id], (err, results) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    
    // Marcar mensagens como lidas
    db.query(
      'UPDATE mensagens SET lida = TRUE WHERE destinatario_id = ? AND remetente_id = ? AND lida = FALSE',
      [usuario1Id, usuario2Id]
    );

    res.json(results);
  });
});

module.exports = router;