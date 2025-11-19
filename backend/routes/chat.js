const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/chat/conversas - Listar conversas do usuário
router.get('/conversas/:usuarioId', async (req, res) => {
  try {
    const { usuarioId } = req.params;

    const query = `
      SELECT 
        c.id as conversa_id,
        CASE 
          WHEN c.usuario1_id = ? THEN u2.id
          ELSE u1.id
        END as outro_usuario_id,
        CASE 
          WHEN c.usuario1_id = ? THEN u2.nome
          ELSE u1.nome
        END as outro_usuario_nome,
        CASE 
          WHEN c.usuario1_id = ? THEN u2.tipo
          ELSE u1.tipo
        END as outro_usuario_tipo,
        m.mensagem as ultima_mensagem,
        m.created_at as ultima_mensagem_data,
        (SELECT COUNT(*) FROM mensagens msg 
         WHERE msg.conversa_id = c.id AND msg.lida = FALSE AND msg.remetente_id != ?) as mensagens_nao_lidas
      FROM conversas c
      INNER JOIN usuarios u1 ON c.usuario1_id = u1.id
      INNER JOIN usuarios u2 ON c.usuario2_id = u2.id
      LEFT JOIN mensagens m ON m.id = (
        SELECT id FROM mensagens 
        WHERE conversa_id = c.id 
        ORDER BY created_at DESC 
        LIMIT 1
      )
      WHERE c.usuario1_id = ? OR c.usuario2_id = ?
      ORDER BY COALESCE(m.created_at, c.created_at) DESC
    `;

    db.query(query, [usuarioId, usuarioId, usuarioId, usuarioId, usuarioId, usuarioId], (err, results) => {
      if (err) {
        console.error('Erro ao buscar conversas:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      res.json(results);
    });
  } catch (error) {
    console.error('Erro no servidor:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/chat/mensagens/:conversaId - Buscar mensagens de uma conversa
router.get('/mensagens/:conversaId', async (req, res) => {
  try {
    const { conversaId } = req.params;
    const usuarioAtualId = req.query.usuarioAtualId;

    const query = `
      SELECT 
        m.id,
        m.remetente_id,
        u.nome as remetente_nome,
        u.tipo as remetente_tipo,
        m.mensagem,
        m.lida,
        m.created_at
      FROM mensagens m
      INNER JOIN usuarios u ON m.remetente_id = u.id
      WHERE m.conversa_id = ?
      ORDER BY m.created_at ASC
    `;

    db.query(query, [conversaId], (err, results) => {
      if (err) {
        console.error('Erro ao buscar mensagens:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }

      // Marcar mensagens como lidas (apenas as do outro usuário)
      if (usuarioAtualId) {
        const updateQuery = `
          UPDATE mensagens 
          SET lida = TRUE 
          WHERE conversa_id = ? AND remetente_id != ? AND lida = FALSE
        `;
        db.query(updateQuery, [conversaId, usuarioAtualId]);
      }

      res.json(results);
    });
  } catch (error) {
    console.error('Erro no servidor:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// POST /api/chat/enviar-mensagem - Enviar mensagem (CRIA CONVERSA AUTOMATICAMENTE)
router.post('/enviar-mensagem', async (req, res) => {
  try {
    const { remetente_id, destinatario_id, mensagem } = req.body;

    if (!remetente_id || !destinatario_id || !mensagem) {
      return res.status(400).json({ error: 'Dados incompletos' });
    }

    // 1. Buscar ou criar conversa automaticamente
    const conversa = await buscarOuCriarConversa(remetente_id, destinatario_id);
    
    if (!conversa) {
      return res.status(500).json({ error: 'Erro ao criar/find conversa' });
    }

    // 2. Inserir mensagem
    const insertMensagemQuery = `
      INSERT INTO mensagens (conversa_id, remetente_id, mensagem) 
      VALUES (?, ?, ?)
    `;

    db.query(insertMensagemQuery, [conversa.id, remetente_id, mensagem], (err, results) => {
      if (err) {
        console.error('Erro ao enviar mensagem:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }

      // 3. Buscar mensagem criada com dados completos
      const selectQuery = `
        SELECT 
          m.id,
          m.remetente_id,
          u.nome as remetente_nome,
          u.tipo as remetente_tipo,
          m.mensagem,
          m.lida,
          m.created_at
        FROM mensagens m
        INNER JOIN usuarios u ON m.remetente_id = u.id
        WHERE m.id = ?
      `;

      db.query(selectQuery, [results.insertId], (err, messageResults) => {
        if (err) {
          console.error('Erro ao buscar mensagem criada:', err);
          return res.status(500).json({ error: 'Erro interno do servidor' });
        }

        res.status(201).json({
          message: 'Mensagem enviada com sucesso',
          mensagem: messageResults[0],
          conversa_id: conversa.id
        });
      });
    });
  } catch (error) {
    console.error('Erro no servidor:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/chat/usuarios - Listar usuários para conversar
router.get('/usuarios/:usuarioAtualId', async (req, res) => {
  try {
    const { usuarioAtualId } = req.params;

    console.log('Buscando usuários para:', usuarioAtualId);

    const query = `
      SELECT 
        id, 
        nome, 
        tipo,
        email,
        created_at
      FROM usuarios 
      WHERE id != ?
      ORDER BY nome
    `;

    db.query(query, [usuarioAtualId], (err, results) => {
      if (err) {
        console.error('Erro ao buscar usuários:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      
      console.log('Usuários encontrados:', results.length);
      res.json(results);
    });
  } catch (error) {
    console.error('Erro no servidor:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/chat/debug - Rota de diagnóstico
router.get('/debug', async (req, res) => {
  try {
    // Contar usuários
    db.query('SELECT COUNT(*) as total FROM usuarios', (err, countResults) => {
      if (err) {
        return res.status(500).json({ error: 'Erro ao contar usuários' });
      }
      
      // Listar usuários
      db.query('SELECT id, nome, email, tipo FROM usuarios ORDER BY id', (err, userResults) => {
        if (err) {
          return res.status(500).json({ error: 'Erro ao listar usuários' });
        }
        
        res.json({
          total_usuarios: countResults[0].total,
          usuarios: userResults,
          mensagem: userResults.length === 0 ? 'Nenhum usuário cadastrado' : 'Usuários encontrados'
        });
      });
    });
  } catch (error) {
    console.error('Erro no debug:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// GET /api/chat/verificar-conversa - Verificar se já existe conversa entre dois usuários
router.get('/verificar-conversa/:usuario1Id/:usuario2Id', async (req, res) => {
  try {
    const { usuario1Id, usuario2Id } = req.params;

    const query = `
      SELECT id 
      FROM conversas 
      WHERE (usuario1_id = ? AND usuario2_id = ?) 
         OR (usuario1_id = ? AND usuario2_id = ?)
      LIMIT 1
    `;

    db.query(query, [usuario1Id, usuario2Id, usuario2Id, usuario1Id], (err, results) => {
      if (err) {
        console.error('Erro ao verificar conversa:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }

      res.json({ 
        existe: results.length > 0,
        conversa_id: results.length > 0 ? results[0].id : null
      });
    });
  } catch (error) {
    console.error('Erro no servidor:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// FUNÇÃO AUXILIAR: Buscar ou criar conversa automaticamente
function buscarOuCriarConversa(usuario1Id, usuario2Id) {
  return new Promise((resolve, reject) => {
    // Sempre ordenar os IDs para evitar duplicatas
    const [menorId, maiorId] = [usuario1Id, usuario2Id].sort((a, b) => a - b);
    
    const checkQuery = `
      SELECT id FROM conversas 
      WHERE usuario1_id = ? AND usuario2_id = ?
    `;

    db.query(checkQuery, [menorId, maiorId], (err, results) => {
      if (err) {
        console.error('Erro ao verificar conversa:', err);
        return reject(err);
      }

      if (results.length > 0) {
        // Conversa já existe
        resolve({ id: results[0].id, nova: false });
      } else {
        // Criar nova conversa
        const insertQuery = `
          INSERT INTO conversas (usuario1_id, usuario2_id) 
          VALUES (?, ?)
        `;

        db.query(insertQuery, [menorId, maiorId], (err, insertResults) => {
          if (err) {
            console.error('Erro ao criar conversa:', err);
            return reject(err);
          }
          resolve({ id: insertResults.insertId, nova: true });
        });
      }
    });
  });
}

module.exports = router;