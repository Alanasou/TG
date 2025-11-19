const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/petsitters - Busca todos os petsitters (usuários do tipo profissional)
router.get('/petsitters', async (req, res) => {
  try {
    console.log('Buscando petsitters...');
    
    const query = `
      SELECT 
        id,
        nome as name,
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
        preco_medio as preco_medio
      FROM usuarios 
      WHERE tipo = 'profissional' 
      AND ativo = 1
      ORDER BY created_at DESC
    `;

    const [petsitters] = await db.execute(query);
    
    console.log(`Encontrados ${petsitters.length} petsitters`);
    
    // Formatar os dados para o frontend
    const petsittersFormatados = petsitters.map(petsitter => ({
      id: petsitter.id.toString(),
      name: petsitter.nome || 'Nome não informado',
      rating: petsitter.rating || 4.5, // valor padrão se não tiver (teste)
      descricao: petsitter.descricao || 'Cuidador de pets profissional',
      servicos: petsitter.servicos || 'Passeio, Hospedagem, Creche',
      foto: petsitter.foto_perfil || null,
      preco_medio: petsitter.preco_medio || 45,
      reviews_count: petsitter.reviews_count || 128,
      telefone: petsitter.telefone,
      endereco: petsitter.endereco
    }));

    res.json(petsittersFormatados);
    
  } catch (error) {
    console.error('Erro ao buscar petsitters:', error);
    res.status(500).json({ 
      error: 'Erro interno do servidor',
      message: error.message 
    });
  }
});

// GET /api/petsitters/:id - Busca um petsitter específico
router.get('/petsitters/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT * FROM usuarios 
      WHERE id = ? AND tipo = 'profissional' AND ativo = 1
    `;
    
    const [petsitters] = await db.execute(query, [id]);
    
    if (petsitters.length === 0) {
      return res.status(404).json({ error: 'Petsitter não encontrado' });
    }
    
    const petsitter = petsitters[0];
    const petsitterFormatado = {
      id: petsitter.id.toString(),
      name: petsitter.nome,
      rating: petsitter.avaliacao_media || 4.5,
      descricao: petsitter.descricao,
      servicos: petsitter.servicos_offerecidos,
      foto: petsitter.foto_perfil,
      preco_medio: petsitter.preco_medio || 45,
      reviews_count: petsitter.total_avaliacoes || 128,
      telefone: petsitter.telefone,
      endereco: petsitter.endereco,
      email: petsitter.email
    };
    
    res.json(petsitterFormatado);
    
  } catch (error) {
    console.error('Erro ao buscar petsitter:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;