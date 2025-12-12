const express = require('express');
const router = express.Router();
const db = require('../db');

// Adicionar aos favoritos
router.post('/', (req, res) => {
  const { tutor_id, petsitter_id } = req.body;

  if (!tutor_id || !petsitter_id) {
    return res.status(400).json({ error: 'IDs do tutor e petsitter são obrigatórios' });
  }

  const query = `
    INSERT IGNORE INTO favoritos (tutor_id, petsitter_id) 
    VALUES (?, ?)
  `;

  db.query(query, [tutor_id, petsitter_id], (err, results) => {
    if (err) {
      console.error('Erro ao adicionar favorito:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    
    if (results.affectedRows === 0) {
      return res.status(400).json({ error: 'Favorito já existe' });
    }
    
    res.json({ 
      message: 'Adicionado aos favoritos',
      success: true 
    });
  });
});

// Remover dos favoritos
router.delete('/', (req, res) => {
  const { tutor_id, petsitter_id } = req.body;

  if (!tutor_id || !petsitter_id) {
    return res.status(400).json({ error: 'IDs do tutor e petsitter são obrigatórios' });
  }

  const query = `
    DELETE FROM favoritos 
    WHERE tutor_id = ? AND petsitter_id = ?
  `;

  db.query(query, [tutor_id, petsitter_id], (err, results) => {
    if (err) {
      console.error('Erro ao remover favorito:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    
    res.json({ 
      message: 'Removido dos favoritos',
      success: true 
    });
  });
});

// Listar favoritos do tutor
router.get('/tutor/:tutorId', (req, res) => {
  const { tutorId } = req.params;

  const query = `
    SELECT 
      u.id,
      u.nome,
      u.email,
      u.telefone,
      u.endereco,
      u.descricao,
      u.foto_perfil as foto,
      u.servicos_offerecidos as servicos,
      u.avaliacao_media as rating,
      u.total_avaliacoes as reviews_count,
      u.preco_medio,
      f.created_at as favoritado_em
    FROM favoritos f
    INNER JOIN usuarios u ON f.petsitter_id = u.id
    WHERE f.tutor_id = ? 
      AND u.tipo = 'profissional'
      AND u.ativo = 1
    ORDER BY f.created_at DESC
  `;

  db.query(query, [tutorId], (err, results) => {
    if (err) {
      console.error('Erro ao buscar favoritos:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    
    const favoritosFormatados = results.map(petsitter => ({
      id: petsitter.id.toString(),
      name: petsitter.nome,
      rating: parseFloat(petsitter.rating) || 4.5,
      descricao: petsitter.descricao || '',
      servicos: petsitter.servicos || 'Serviços diversos',
      foto: petsitter.foto,
      preco_medio: parseFloat(petsitter.preco_medio) || 45,
      reviews_count: petsitter.reviews_count || 0,
      telefone: petsitter.telefone || '',
      endereco: petsitter.endereco || '',
      email: petsitter.email || '',
      favoritado_em: petsitter.favoritado_em
    }));
    
    res.json(favoritosFormatados);
  });
});

// Verificar se é favorito
router.get('/verificar/:tutorId/:petsitterId', (req, res) => {
  const { tutorId, petsitterId } = req.params;

  const query = `
    SELECT id FROM favoritos 
    WHERE tutor_id = ? AND petsitter_id = ?
  `;

  db.query(query, [tutorId, petsitterId], (err, results) => {
    if (err) {
      console.error('Erro ao verificar favorito:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    
    res.json({ 
      isFavorito: results.length > 0,
      favoritoId: results.length > 0 ? results[0].id : null
    });
  });
});

module.exports = router;