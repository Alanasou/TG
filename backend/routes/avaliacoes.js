const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/avaliacoes/petsitter/:petsitterId - Buscar avaliações do petsitter
router.get('/petsitter/:petsitterId', (req, res) => {
  const { petsitterId } = req.params;
  
  const query = `
    SELECT 
      a.*,
      u.nome as tutor_nome,
      ag.titulo as servico_titulo,
      ag.data_hora
    FROM avaliacoes a
    INNER JOIN agendamentos ag ON a.agendamento_id = ag.id
    INNER JOIN usuarios u ON ag.tutor_id = u.id
    WHERE ag.petsitter_id = ?
    ORDER BY a.created_at DESC
  `;
  
  db.query(query, [petsitterId], (err, results) => {
    if (err) {
      console.error('Erro ao buscar avaliações:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    
    const avaliacoesFormatadas = results.map(avaliacao => ({
      id: avaliacao.id,
      nota: parseFloat(avaliacao.nota),
      comentario: avaliacao.comentario,
      tutor_nome: avaliacao.tutor_nome,
      servico_titulo: avaliacao.servico_titulo,
      data_hora: avaliacao.data_hora,
      created_at: avaliacao.created_at
    }));
    
    res.json(avaliacoesFormatadas);
  });
});

// POST /api/avaliacoes - Adicionar avaliação
router.post('/', (req, res) => {
  const { agendamento_id, nota, comentario } = req.body;
  
  if (!agendamento_id || !nota) {
    return res.status(400).json({ error: 'Agendamento ID e nota são obrigatórios' });
  }
  
  if (nota < 1 || nota > 5) {
    return res.status(400).json({ error: 'A nota deve ser entre 1 e 5' });
  }
  
  // Verificar se já existe avaliação para este agendamento
  db.query(
    'SELECT id FROM avaliacoes WHERE agendamento_id = ?',
    [agendamento_id],
    (err, results) => {
      if (err) {
        console.error('Erro ao verificar avaliação:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      
      if (results.length > 0) {
        return res.status(400).json({ error: 'Este agendamento já foi avaliado' });
      }
      
      // Verificar se o agendamento está concluído
      db.query(
        'SELECT petsitter_id, status FROM agendamentos WHERE id = ?',
        [agendamento_id],
        async (err, agendamentoResults) => {
          if (err || agendamentoResults.length === 0) {
            return res.status(404).json({ error: 'Agendamento não encontrado' });
          }
          
          const agendamento = agendamentoResults[0];
          if (agendamento.status !== 'concluido') {
            return res.status(400).json({ error: 'Só é possível avaliar agendamentos concluídos' });
          }
          
          // Inserir nova avaliação
          db.query(
            'INSERT INTO avaliacoes (agendamento_id, nota, comentario) VALUES (?, ?, ?)',
            [agendamento_id, nota, comentario],
            async (err, results) => {
              if (err) {
                console.error('Erro ao inserir avaliação:', err);
                return res.status(500).json({ error: 'Erro interno do servidor' });
              }
              
              // Atualizar média do petsitter
              try {
                await atualizarMediaPetsitter(agendamento.petsitter_id);
                res.status(201).json({ 
                  message: 'Avaliação adicionada com sucesso',
                  id: results.insertId 
                });
              } catch (updateError) {
                console.error('Erro ao atualizar média:', updateError);
                res.status(201).json({ 
                  message: 'Avaliação adicionada, mas houve um erro ao atualizar a média',
                  id: results.insertId 
                });
              }
            }
          );
        }
      );
    }
  );
});

// GET /api/avaliacoes/agendamento/:agendamentoId - Verificar se agendamento foi avaliado
router.get('/agendamento/:agendamentoId', (req, res) => {
  const { agendamentoId } = req.params;
  
  db.query(
    'SELECT id FROM avaliacoes WHERE agendamento_id = ?',
    [agendamentoId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      
      res.json({ 
        avaliado: results.length > 0,
        avaliacao_id: results.length > 0 ? results[0].id : null
      });
    }
  );
});

// Função para atualizar a média do petsitter
async function atualizarMediaPetsitter(petsitter_id) {
  return new Promise((resolve, reject) => {
    // Calcular nova média
    const query = `
      SELECT 
        AVG(a.nota) as media,
        COUNT(a.id) as total
      FROM avaliacoes a
      INNER JOIN agendamentos ag ON a.agendamento_id = ag.id
      WHERE ag.petsitter_id = ?
    `;
    
    db.query(query, [petsitter_id], (err, stats) => {
      if (err) {
        return reject(err);
      }
      
      const media = stats[0].media ? parseFloat(stats[0].media) : 0;
      const total = stats[0].total || 0;
      
      // Atualizar usuário
      db.query(
        'UPDATE usuarios SET avaliacao_media = ?, total_avaliacoes = ? WHERE id = ?',
        [media, total, petsitter_id],
        (err) => {
          if (err) return reject(err);
          resolve({ media, total });
        }
      );
    });
  });
}

module.exports = router;