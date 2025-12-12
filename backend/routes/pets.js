const express = require('express');
const router = express.Router();
const db = require('../db');

// GET /api/pets/tutor/:tutorId - Buscar pets do tutor
router.get('/tutor/:tutorId', (req, res) => {
  const { tutorId } = req.params;
  
  db.query(
    'SELECT * FROM pets WHERE tutor_id = ? ORDER BY nome',
    [tutorId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(results);
    }
  );
});

// POST /api/pets - Adicionar pet
router.post('/', (req, res) => {
  const { tutor_id, nome, especie, raca, idade, observacoes } = req.body;
  
  if (!tutor_id || !nome) {
    return res.status(400).json({ error: 'Tutor ID e nome são obrigatórios' });
  }
  
  db.query(
    'INSERT INTO pets (tutor_id, nome, especie, raca, idade, observacoes) VALUES (?, ?, ?, ?, ?, ?)',
    [tutor_id, nome, especie, raca, idade, observacoes],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ 
        message: 'Pet adicionado com sucesso',
        id: results.insertId 
      });
    }
  );
});

// DELETE /api/pets/:id - Excluir pet
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  db.query(
    'DELETE FROM pets WHERE id = ?',
    [id],
    (err, results) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: 'Pet excluído com sucesso' });
    }
  );
});

// -----------------------------
// UPLOAD DE FOTO DO PET
// -----------------------------
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Criar pasta uploads/pets se não existir
const uploadDir = path.join(__dirname, '..', 'uploads', 'pets');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    cb(null, `pet-${req.params.id}-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

// POST /api/pets/:id/upload-foto
router.post('/:id/upload-foto', upload.single('foto'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'Nenhuma imagem enviada' });
  }

  const fotoUrl = `/uploads/pets/${req.file.filename}`;
  
  db.query(
    'UPDATE pets SET imagem = ? WHERE id = ?',
    [fotoUrl, req.params.id],
    (err) => {
      if (err) {
        return res.status(500).json({ error: 'Erro ao salvar imagem' });
      }

      res.json({
        success: true,
        foto_url: fotoUrl,
        message: 'Foto do pet atualizada com sucesso'
      });
    }
  );
});


module.exports = router;