const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/busca', (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q) {
      return res.status(400).json({ error: 'Termo de busca não fornecido' });
    }

    console.log(`Buscando por: "${q}"`);
    
    const query = `
      SELECT 
        id,
        nome,
        email,
        telefone,
        descricao,
        foto_perfil as foto,
        servicos_offerecidos as servicos,
        avaliacao_media as rating,
        total_avaliacoes as reviews_count,
        preco_medio,
        endereco,
        created_at
      FROM usuarios 
      WHERE tipo = 'profissional' 
        AND ativo = 1
        AND (
          nome LIKE ? 
          OR servicos_offerecidos LIKE ? 
          OR servicos_offerecidos LIKE ?
          OR descricao LIKE ?
          OR endereco LIKE ?
        )
      ORDER BY 
        CASE 
          WHEN servicos_offerecidos LIKE ? THEN 1
          WHEN nome LIKE ? THEN 2
          ELSE 3
        END,
        avaliacao_media DESC
    `;

    const searchTerm = `%${q}%`;
    const searchTermComVirgula = `%${q},%`;
    
    console.log('📊 Executando busca melhorada...');
    
    db.query(query, [
      searchTerm,
      searchTerm,  
      searchTermComVirgula,
      searchTerm,
      searchTerm,
      searchTerm,
      searchTerm
    ], (err, results) => {
      if (err) {
        console.error('Erro na busca:', err);
        return res.status(500).json({ 
          error: 'Erro interno do servidor',
          message: err.message 
        });
      }
      
      console.log(`Encontrados ${results.length} resultados para "${q}"`);
      
      const petsittersFormatados = results.map(petsitter => ({
        id: petsitter.id.toString(),
        name: petsitter.nome || 'Nome não informado',
        rating: parseFloat(petsitter.rating) || 4.5,
        descricao: petsitter.descricao || '',
        servicos: petsitter.servicos || 'Serviços diversos',
        foto: petsitter.foto,
        preco_medio: parseFloat(petsitter.preco_medio) || 45,
        reviews_count: petsitter.reviews_count || 0,
        telefone: petsitter.telefone || '',
        endereco: petsitter.endereco || '',
        email: petsitter.email || ''
      }));

      res.json(petsittersFormatados);
    });
    
  } catch (error) {
    console.error('Erro geral na busca:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
});

module.exports = router;