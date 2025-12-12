// routes/petsitters.js - VERSÃO CORRIGIDA
const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/petsitters/ - Busca todos os petsitters
router.get('/', (req, res) => { // <- REMOVA O async, use callback
  try {
    console.log('Buscando petsitters...');
    
    const query = `
      SELECT 
        id,
        nome,
        email,
        telefone,
        descricao,
        endereco,
        tipo,
        ativo,
        created_at,
        foto_perfil,
        servicos_offerecidos as servicos,
        avaliacao_media as rating,
        total_avaliacoes as reviews_count,
        preco_medio
      FROM usuarios 
      WHERE tipo = 'profissional' 
      AND ativo = 1
      ORDER BY created_at DESC
    `;

    // CORREÇÃO: Use db.query() com callback, não db.execute()
    db.query(query, (err, results) => {
      if (err) {
        console.error('Erro na query:', err);
        return res.status(500).json({ 
          error: 'Erro no banco de dados',
          message: err.message 
        });
      }
      
      console.log(`Encontrados ${results.length} petsitters`);
      
      // Formatar os dados para o frontend
      const petsittersFormatados = results.map(petsitter => ({
        id: petsitter.id.toString(),
        name: petsitter.nome || 'Nome não informado',
        rating: parseFloat(petsitter.rating) || 4.5,
        descricao: petsitter.descricao || 'Cuidador de pets profissional',
        servicos: petsitter.servicos || 'Passeio, Hospedagem, Creche',
        foto: petsitter.foto_perfil || null,
        preco_medio: parseFloat(petsitter.preco_medio) || 45,
        reviews_count: petsitter.reviews_count || 0,
        telefone: petsitter.telefone || '',
        endereco: petsitter.endereco || '',
        email: petsitter.email || ''
      }));

      res.json(petsittersFormatados);
    });
    
  } catch (error) {
    console.error('Erro ao buscar petsitters:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
});

// GET /api/petsitters/:id - Busca um petsitter específico
router.get('/:id', (req, res) => { // <- REMOVA O async também aqui
  try {
    const { id } = req.params;
    
    const query = `
      SELECT * FROM usuarios 
      WHERE id = ? AND tipo = 'profissional' AND ativo = 1
    `;
    
    // CORREÇÃO: Use db.query() com callback
    db.query(query, [id], (err, results) => {
      if (err) {
        console.error('Erro na query:', err);
        return res.status(500).json({ error: 'Erro no banco de dados' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Petsitter não encontrado' });
      }
      
      const petsitter = results[0];
      const petsitterFormatado = {
        id: petsitter.id.toString(),
        name: petsitter.nome,
        rating: parseFloat(petsitter.avaliacao_media) || 4.5,
        descricao: petsitter.descricao,
        servicos: petsitter.servicos_offerecidos,
        foto: petsitter.foto_perfil,
        preco_medio: parseFloat(petsitter.preco_medio) || 45,
        reviews_count: petsitter.total_avaliacoes || 0,
        telefone: petsitter.telefone,
        endereco: petsitter.endereco,
        email: petsitter.email
      };
      
      res.json(petsitterFormatado);
    });
    
  } catch (error) {
    console.error('Erro ao buscar petsitter:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;