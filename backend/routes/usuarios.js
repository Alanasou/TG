const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcrypt');

// Cadastro de usuário
router.post('/cadastro', async (req, res) => {
  try {
    console.log('Recebido cadastro:', req.body);

    const { tipo, nome, cpf_cnpj, email, telefone, senha, categorias } = req.body;

    // Validações obrigatórias
    if (!tipo || !nome || !cpf_cnpj || !email || !senha) {
      return res.status(400).json({ error: 'Todos os campos obrigatórios devem ser preenchidos' });
    }

    // Validação específica para profissionais
    if (tipo === 'profissional' && (!categorias || categorias.length === 0)) {
      return res.status(400).json({ error: 'Profissionais devem selecionar pelo menos uma categoria' });
    }

    // Verificar se usuário já existe
    db.query(
      'SELECT id FROM usuarios WHERE cpf_cnpj = ? OR email = ?',
      [cpf_cnpj, email],
      async (err, results) => {
        if (err) {
          console.error('Erro ao verificar usuário:', err);
          return res.status(500).json({ error: 'Erro interno do servidor' });
        }

        if (results.length > 0) {
          return res.status(400).json({ error: 'CPF/CNPJ ou email já cadastrado' });
        }

        // Criptografar senha
        const hash = await bcrypt.hash(senha, 10);

        // PREPARAR SERVIÇOS OFERECIDOS
        const servicos_offerecidos = (tipo === 'profissional' && categorias) 
          ? categorias.join(', ') 
          : null;

        console.log('📝 Serviços a serem salvos:', servicos_offerecidos);

        // Iniciar transação
        db.beginTransaction((err) => {
          if (err) {
            console.error('Erro ao iniciar transação:', err);
            return res.status(500).json({ error: 'Erro interno do servidor' });
          }

          // INSERIR USUÁRIO COM SERVIÇOS_OFERECIDOS
          db.query(
            'INSERT INTO usuarios (tipo, nome, cpf_cnpj, email, telefone, senha, servicos_offerecidos) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [tipo, nome, cpf_cnpj, email, telefone, hash, servicos_offerecidos],
            (err, results) => {
              if (err) {
                return db.rollback(() => {
                  console.error('Erro no INSERT usuario:', err);
                  res.status(500).json({ error: 'Erro ao cadastrar usuário' });
                });
              }

              const usuarioId = results.insertId;

              // Se for profissional, inserir nas categorias!!!
              if (tipo === 'profissional' && categorias && categorias.length > 0) {
                const categoriasValues = categorias.map(categoria => [usuarioId, categoria]);
                
                db.query(
                  'INSERT INTO usuario_categorias (usuario_id, categoria) VALUES ?',
                  [categoriasValues],
                  (err) => {
                    if (err) {
                      return db.rollback(() => {
                        console.error('Erro no INSERT categorias:', err);
                        res.status(500).json({ error: 'Erro ao cadastrar categorias' });
                      });
                    }

                    // COMMIT DA TRANSAÇÃO
                    db.commit((err) => {
                      if (err) {
                        return db.rollback(() => {
                          console.error('Erro no commit:', err);
                          res.status(500).json({ error: 'Erro ao finalizar cadastro' });
                        });
                      }

                      console.log('PROFISSIONAL CADASTRADO COM SUCESSO:', { 
                        usuarioId, 
                        nome, 
                        servicos_offerecidos,
                        categorias 
                      });

                      res.status(201).json({ 
                        message: 'Profissional cadastrado com sucesso',
                        usuario: {
                          id: usuarioId,
                          nome,
                          email,
                          tipo,
                          categorias,
                          servicos_offerecidos
                        }
                      });
                    });
                  }
                );
              } else {
                // COMMIT PARA PESSOA FÍSICA
                db.commit((err) => {
                  if (err) {
                    return db.rollback(() => {
                      console.error('Erro no commit:', err);
                      res.status(500).json({ error: 'Erro ao finalizar cadastro' });
                    });
                  }

                  console.log('USUÁRIO CADASTRADO:', { 
                    usuarioId, 
                    nome, 
                    tipo 
                  });

                  res.status(201).json({ 
                    message: 'Usuário cadastrado com sucesso',
                    usuario: {
                      id: usuarioId,
                      nome,
                      email,
                      tipo
                    }
                  });
                });
              }
            }
          );
        });
      }
    );
  } catch (error) {
    console.error('Erro no cadastro:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Login de usuário
router.post('/login', async (req, res) => {
  try {
    const { cpf_cnpj, senha, tipo } = req.body;

    console.log('Tentativa de login:', { cpf_cnpj, tipo });

    if (!cpf_cnpj || !senha || !tipo) {
      return res.status(400).json({ error: 'CPF/CNPJ, senha e tipo são obrigatórios' });
    }

    db.query(
      'SELECT * FROM usuarios WHERE cpf_cnpj = ? AND tipo = ?',
      [cpf_cnpj.replace(/\D/g, ''), tipo],
      async (err, results) => {
        if (err) {
          console.error('Erro no SELECT:', err);
          return res.status(500).json({ error: 'Erro interno do servidor' });
        }

        if (results.length === 0) {
          return res.status(401).json({ error: 'Usuário não encontrado para este tipo de perfil' });
        }

        const usuario = results[0];
        
        // Verificar senha
        const match = await bcrypt.compare(senha, usuario.senha);
        if (!match) {
          return res.status(401).json({ error: 'Senha incorreta' });
        }

        // Buscar categorias se for profissional
        if (tipo === 'profissional') {
          db.query(
            'SELECT categoria FROM usuario_categorias WHERE usuario_id = ?',
            [usuario.id],
            (err, categoriasResults) => {
              if (err) {
                console.error('Erro ao buscar categorias:', err);
                // Continua mesmo com erro nas categorias
              }

              const categorias = categoriasResults.map(row => row.categoria);
              
              // Remover senha do objeto de retorno
              const { senha: _, ...usuarioSemSenha } = usuario;
              
              res.status(200).json({ 
                message: 'Login realizado com sucesso', 
                usuario: {
                  ...usuarioSemSenha,
                  categorias
                }
              });
            }
          );
        } else {
          // Remover senha do objeto de retorno
          const { senha: _, ...usuarioSemSenha } = usuario;

          res.status(200).json({ 
            message: 'Login realizado com sucesso', 
            usuario: usuarioSemSenha 
          });
        }
      }
    );
  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;