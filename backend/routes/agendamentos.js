const express = require('express');
const router = express.Router();
const db = require('../db');

// Criar agendamento
router.post('/', (req, res) => {
  const { 
    tutor_id, 
    petsitter_id, 
    titulo, 
    data_hora,
    duracao, 
    observacoes, 
    valor 
  } = req.body;

  // Verificar se o usuário é um tutor
  db.query(
    'SELECT tipo FROM usuarios WHERE id = ?',
    [tutor_id],
    (err, results) => {
      if (err || results.length === 0) {
        return res.status(404).json({ error: 'Tutor não encontrado' });
      }
      
      if (results[0].tipo !== 'pessoa_fisica') {
        return res.status(403).json({ error: 'Apenas tutores podem criar agendamentos' });
      }

      // Converter data_hora para formato MySQL se necessário
      let dataHoraMySQL = data_hora;
      if (data_hora && data_hora.includes('T')) {
        try {
          const date = new Date(data_hora);
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const hours = String(date.getHours()).padStart(2, '0');
          const minutes = String(date.getMinutes()).padStart(2, '0');
          const seconds = String(date.getSeconds()).padStart(2, '0');
          dataHoraMySQL = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        } catch (error) {
          console.error('Erro ao converter data:', error);
          return res.status(400).json({ error: 'Formato de data inválido' });
        }
      }

      const query = `
        INSERT INTO agendamentos 
        (tutor_id, petsitter_id, titulo, data_hora, duracao, observacoes, valor, status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, 'agendado')
      `;

      db.query(query, 
        [tutor_id, petsitter_id, titulo, dataHoraMySQL, duracao, observacoes, valor], 
        (err, results) => {
          if (err) {
            console.error('Erro ao criar agendamento:', err);
            return res.status(500).json({ error: err.message });
          }
          
          // Buscar agendamento criado
          const selectQuery = `
            SELECT 
              a.*,
              tutor.nome as tutor_nome,
              petsitter.nome as petsitter_nome
            FROM agendamentos a
            LEFT JOIN usuarios tutor ON a.tutor_id = tutor.id
            LEFT JOIN usuarios petsitter ON a.petsitter_id = petsitter.id
            WHERE a.id = ?
          `;
          
          db.query(selectQuery, [results.insertId], (err, agendamentoResults) => {
            if (err) {
              console.error('Erro ao buscar agendamento criado:', err);
              return res.status(500).json({ error: 'Agendamento criado, mas erro ao buscar dados' });
            }
            
            res.status(201).json({ 
              message: 'Agendamento criado com sucesso', 
              agendamento: agendamentoResults[0]
            });
          });
        }
      );
    }
  );
});

// Listar agendamentos por usuário
router.get('/usuario/:usuarioId', (req, res) => {
  const { usuarioId } = req.params;
  
  const query = `
    SELECT 
      a.*,
      tutor.nome as tutor_nome,
      petsitter.nome as petsitter_nome,
      av.nota,
      av.comentario
    FROM agendamentos a
    LEFT JOIN usuarios tutor ON a.tutor_id = tutor.id
    LEFT JOIN usuarios petsitter ON a.petsitter_id = petsitter.id
    LEFT JOIN avaliacoes av ON a.id = av.agendamento_id
    WHERE a.tutor_id = ? OR a.petsitter_id = ?
    ORDER BY a.data_hora DESC
  `;
  
  db.query(query, [usuarioId, usuarioId], (err, results) => {
    if (err) {
      console.error('Erro ao buscar agendamentos:', err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Buscar agendamentos por data
router.get('/data/:data', (req, res) => {
  const { data } = req.params;
  
  const query = `
    SELECT 
      a.*,
      tutor.nome as tutor_nome,
      petsitter.nome as petsitter_nome
    FROM agendamentos a
    LEFT JOIN usuarios tutor ON a.tutor_id = tutor.id
    LEFT JOIN usuarios petsitter ON a.petsitter_id = petsitter.id
    WHERE DATE(a.data_hora) = ?
    ORDER BY a.data_hora ASC
  `;
  
  db.query(query, [data], (err, results) => {
    if (err) {
      console.error('Erro ao buscar agendamentos por data:', err);
      return res.status(500).json({ error: err.message });
    }
    res.json(results);
  });
});

// Atualizar status do agendamento
router.put('/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  db.query(
    'UPDATE agendamentos SET status = ? WHERE id = ?',
    [status, id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: 'Status atualizado com sucesso' });
    }
  );
});

// Atualizar status do agendamento para aceitar
router.put('/:id/aceitar', (req, res) => {
  const { id } = req.params;
  const { petsitter_id } = req.body;

  db.query(
    'SELECT petsitter_id FROM agendamentos WHERE id = ?',
    [id],
    (err, results) => {
      if (err || results.length === 0) {
        return res.status(404).json({ error: 'Agendamento não encontrado' });
      }
      
      if (results[0].petsitter_id != petsitter_id) {
        return res.status(403).json({ error: 'Sem permissão para aceitar este agendamento' });
      }

      db.query(
        'UPDATE agendamentos SET status = "confirmado" WHERE id = ?',
        [id],
        (err, results) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({ message: 'Agendamento aceito com sucesso' });
        }
      );
    }
  );
});

// Deletar agendamento
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const { usuario_id } = req.body;

  if (!usuario_id) {
    return res.status(400).json({ error: 'ID do usuário é obrigatório' });
  }

  db.query('SELECT * FROM agendamentos WHERE id = ?', [id], (err, results) => {
    if (err || results.length === 0) {
      return res.status(404).json({ error: 'Agendamento não encontrado' });
    }

    const agendamento = results[0];

    // Verifica se o usuário tem permissão
    if (agendamento.tutor_id != usuario_id && agendamento.petsitter_id != usuario_id) {
      return res.status(403).json({ error: 'Sem permissão para excluir este agendamento' });
    }

    if (agendamento.status === 'aguardando_exclusao') {
      // Deleta o agendamento e avaliações relacionadas automaticamente (ON DELETE CASCADE)
      db.query('DELETE FROM agendamentos WHERE id = ?', [id], (err) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json({ message: 'Agendamento e avaliações relacionadas excluídos com sucesso' });
      });
    } else {
      db.query(
        'UPDATE agendamentos SET status = "aguardando_exclusao" WHERE id = ?',
        [id],
        (err) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json({
            message: 'Agendamento marcado para exclusão. Aguardando confirmação do outro lado.',
            aguardando_exclusao: true,
          });
        }
      );
    }
  });
});


// Gerar código de validação
router.post('/:id/gerar-codigo', (req, res) => {
  const { id } = req.params;
  const { petsitter_id } = req.body;

  db.query(
    'SELECT petsitter_id, status FROM agendamentos WHERE id = ?',
    [id],
    (err, results) => {
      if (err || results.length === 0) {
        return res.status(404).json({ error: 'Agendamento não encontrado' });
      }
      
      const agendamento = results[0];
      if (agendamento.petsitter_id != petsitter_id) {
        return res.status(403).json({ error: 'Sem permissão para gerar código' });
      }

      if (agendamento.status !== 'confirmado') {
        return res.status(400).json({ error: 'Só é possível gerar código para agendamentos confirmados' });
      }

      const codigo = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      db.query(
        'UPDATE agendamentos SET codigo_validacao = ? WHERE id = ?',
        [codigo, id],
        (err) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          
          res.json({ 
            success: true,
            message: 'Código gerado com sucesso',
            codigo: codigo,
            agendamento_id: id
          });
        }
      );
    }
  );
});

// Validar código e concluir agendamento
router.post('/validar-codigo', (req, res) => {
  const { codigo, usuario_id } = req.body;
  
  if (!codigo || !usuario_id) {
    return res.status(400).json({ error: 'Código e usuário são obrigatórios' });
  }
  
  db.query(
    `SELECT a.*, u.nome as petsitter_nome 
     FROM agendamentos a
     LEFT JOIN usuarios u ON a.petsitter_id = u.id
     WHERE codigo_validacao = ?`,
    [codigo],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      if (results.length === 0) return res.status(404).json({ success: false, error: 'Código inválido' });

      const agendamento = results[0];
      if (agendamento.tutor_id != usuario_id) return res.status(403).json({ success: false, error: 'Este código não pertence a você' });
      if (agendamento.status !== 'confirmado') return res.status(400).json({ success: false, error: 'Este agendamento não está confirmado' });

      db.query(
        `UPDATE agendamentos 
         SET status = 'concluido', codigo_validacao = NULL, updated_at = NOW() 
         WHERE id = ?`,
        [agendamento.id],
        (err) => {
          if (err) return res.status(500).json({ error: err.message });
          res.json({ success: true, message: 'Agendamento concluído com sucesso!', agendamento_id: agendamento.id, petsitter_nome: agendamento.petsitter_nome });
        }
      );
    }
  );
});

// Buscar códigos pendentes do tutor
router.get('/tutor/:tutorId/codigos-pendentes', (req, res) => {
  const { tutorId } = req.params;
  
  db.query(
    `SELECT a.id, a.titulo, a.data_hora, a.codigo_validacao
     FROM agendamentos a
     WHERE a.tutor_id = ? AND a.status = 'confirmado' AND a.codigo_validacao IS NOT NULL
     ORDER BY a.data_hora ASC`,
    [tutorId],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, agendamentos: results, total_pendentes: results.length });
    }
  );
});

// Buscar códigos gerados pelo petsitter
router.get('/petsitter/:petsitterId/codigos-gerados', (req, res) => {
  const { petsitterId } = req.params;
  
  db.query(
    `SELECT a.id, a.titulo, a.data_hora, a.codigo_validacao, u.nome as tutor_nome
     FROM agendamentos a
     LEFT JOIN usuarios u ON a.tutor_id = u.id
     WHERE a.petsitter_id = ? AND a.codigo_validacao IS NOT NULL AND a.status = 'confirmado'
     ORDER BY a.data_hora DESC`,
    [petsitterId],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, agendamentos: results, total_gerados: results.length });
    }
  );
});

// Contar agendamentos ativos do tutor
router.get('/contador/:tutorId', (req, res) => {
  const { tutorId } = req.params;
  
  db.query(
    `SELECT COUNT(*) as total_ativos FROM agendamentos 
     WHERE tutor_id = ? AND status IN ('agendado', 'confirmado', 'em_andamento')`,
    [tutorId],
    (err, results) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ total_ativos: results[0].total_ativos || 0 });
    }
  );
});

// Buscar detalhes do agendamento
router.get('/:id/detalhes', (req, res) => {
  const { id } = req.params;
  
  const query = `
    SELECT 
      a.*,
      tutor.nome as tutor_nome,
      tutor.telefone as tutor_telefone,
      petsitter.nome as petsitter_nome,
      petsitter.telefone as petsitter_telefone,
      petsitter.foto_perfil as petsitter_foto
    FROM agendamentos a
    LEFT JOIN usuarios tutor ON a.tutor_id = tutor.id
    LEFT JOIN usuarios petsitter ON a.petsitter_id = petsitter.id
    WHERE a.id = ?
  `;
  
  db.query(query, [id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length === 0) return res.status(404).json({ error: 'Agendamento não encontrado' });
    res.json(results[0]);
  });
});

module.exports = router;
