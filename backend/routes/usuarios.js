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

        // Preparar serviços oferecidos
        const servicos_offerecidos = (tipo === 'profissional' && categorias) 
          ? categorias.join(', ') 
          : null;

        console.log('Serviços a serem salvos:', servicos_offerecidos);

        // Iniciar transação
        db.beginTransaction((err) => {
          if (err) {
            console.error('Erro ao iniciar transação:', err);
            return res.status(500).json({ error: 'Erro interno do servidor' });
          }

          // Inserir usuário com serviços_offerecidos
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

              // Se for profissional, inserir nas categorias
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

                    // Commit da transação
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
                // Commit para pessoa física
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

// Atualizar perfil do usuário
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nome, email, telefone, endereco, cidade, estado,
      descricao, servicos_offerecidos, experiencias,
      formacoes, disponibilidade, certificados, status
    } = req.body;

    console.log('Atualizando usuário:', id, { nome, cidade, descricao });

    const query = `
      UPDATE usuarios 
      SET 
        nome = COALESCE(?, nome),
        email = COALESCE(?, email),
        telefone = COALESCE(?, telefone),
        endereco = COALESCE(?, endereco),
        cidade = COALESCE(?, cidade),
        estado = COALESCE(?, estado),
        descricao = COALESCE(?, descricao),
        servicos_offerecidos = COALESCE(?, servicos_offerecidos),
        experiencias = COALESCE(?, experiencias),
        formacoes = COALESCE(?, formacoes),
        disponibilidade = COALESCE(?, disponibilidade),
        certificados = COALESCE(?, certificados),
        status = COALESCE(?, status),
        updated_at = NOW()
      WHERE id = ?
    `;

    db.query(query, [
      nome, email, telefone, endereco, cidade, estado,
      descricao, servicos_offerecidos, experiencias,
      formacoes, disponibilidade, certificados, status,
      id
    ], (err, result) => {
      if (err) {
        console.error('Erro na query:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Buscar usuário atualizado
      db.query(
        'SELECT * FROM usuarios WHERE id = ?',
        [id],
        (err, results) => {
          if (err) {
            console.error('Erro ao buscar usuário atualizado:', err);
            return res.status(500).json({ error: 'Erro interno do servidor' });
          }
          
          res.json({
            success: true,
            message: 'Perfil atualizado com sucesso',
            usuario: results[0]
          });
        }
      );
    });
  } catch (error) {
    console.error('Erro ao atualizar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Atualizar dados privados
router.put('/:id/privado', async (req, res) => {
  try {
    const { id } = req.params;
    const { cpf_cnpj, telefone } = req.body;

    console.log('Atualizando dados privados:', id, { cpf_cnpj, telefone });

    const query = `
      UPDATE usuarios 
      SET 
        cpf_cnpj = ?,
        telefone = ?,
        updated_at = NOW()
      WHERE id = ?
    `;

    db.query(query, [cpf_cnpj, telefone, id], (err, result) => {
      if (err) {
        console.error('Erro na query:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Buscar usuário atualizado
      db.query(
        'SELECT * FROM usuarios WHERE id = ?',
        [id],
        (err, results) => {
          if (err) {
            console.error('Erro ao buscar usuário atualizado:', err);
            return res.status(500).json({ error: 'Erro interno do servidor' });
          }
          
          res.json({
            success: true,
            message: 'Dados privados atualizados com sucesso',
            usuario: results[0]
          });
        }
      );
    });
  } catch (error) {
    console.error('Erro ao atualizar dados privados:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar usuário completo
router.get('/:id/completo', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        id,
        nome,
        email,
        telefone,
        cpf_cnpj,
        descricao,
        endereco,
        cidade,
        estado,
        tipo,
        ativo,
        created_at,
        foto_perfil,
        servicos_offerecidos,
        avaliacao_media,
        total_avaliacoes,
        preco_medio,
        idade,
        experiencias,
        formacoes,
        disponibilidade,
        certificados,
        status
      FROM usuarios 
      WHERE id = ?
    `;
    
    db.query(query, [id], (err, results) => {
      if (err) {
        console.error('Erro ao buscar usuário:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }
      
      res.json(results[0]);
    });
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Rota específica para buscar petsitter
router.get('/petsitter/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        id,
        nome,
        email,
        telefone,
        descricao,
        endereco,
        estado,
        tipo,
        ativo,
        created_at,
        foto_perfil,
        servicos_offerecidos,
        avaliacao_media,
        total_avaliacoes,
        preco_medio,
        idade,
        experiencias,
        formacoes,
        disponibilidade,
        certificados,
        status
      FROM usuarios 
      WHERE id = ? AND tipo = 'profissional' AND ativo = 1
    `;
    
    db.query(query, [id], (err, usuarios) => {
      if (err) {
        console.error('Erro ao buscar petsitter:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      
      if (usuarios.length === 0) {
        return res.status(404).json({ error: 'Petsitter não encontrado' });
      }
      
      const usuario = usuarios[0];
      
      // Buscar estatísticas adicionais
      const statsQuery = `
        SELECT 
          COUNT(DISTINCT ag.tutor_id) as clientes_ativos,
          COUNT(CASE WHEN ag.status = 'concluido' THEN 1 END) as total_agendamentos
        FROM agendamentos ag
        WHERE ag.petsitter_id = ? AND ag.status = 'concluido'
      `;
      
      db.query(statsQuery, [id], (err, stats) => {
        if (err) {
          console.error('Erro ao buscar estatísticas:', err);
        }
        
        // Buscar avaliações
        const avaliacoesQuery = `
          SELECT a.*, u.nome as tutor_nome
          FROM avaliacoes a
          INNER JOIN agendamentos ag ON a.agendamento_id = ag.id
          INNER JOIN usuarios u ON ag.tutor_id = u.id
          WHERE ag.petsitter_id = ?
          ORDER BY a.created_at DESC
        `;
        
        db.query(avaliacoesQuery, [id], (err, avaliacoes) => {
          if (err) {
            console.error('Erro ao buscar avaliações:', err);
          }
          
          res.json({
            ...usuario,
            clientes_ativos: stats?.[0]?.clientes_ativos || 0,
            total_agendamentos: stats?.[0]?.total_agendamentos || 0,
            avaliacoes: avaliacoes || []
          });
        });
      });
    });
  } catch (error) {
    console.error('Erro ao buscar petsitter:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Rota para buscar perfil público do petsitter
router.get('/publico/petsitter/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        id,
        nome,
        descricao,
        estado,
        foto_perfil,
        servicos_offerecidos,
        avaliacao_media,
        total_avaliacoes,
        preco_medio,
        experiencias,
        formacoes,
        disponibilidade,
        certificados
      FROM usuarios 
      WHERE id = ? AND tipo = 'profissional' AND ativo = 1 AND status = 'ativo'
    `;
    
    db.query(query, [id], (err, results) => {
      if (err) {
        console.error('Erro ao buscar perfil público:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Petsitter não encontrado ou inativo' });
      }
      
      const petsitter = results[0];
      
      res.json(petsitter);
    });
  } catch (error) {
    console.error('Erro ao buscar perfil público:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Recuperação de senha - Gerar código
router.post('/esqueci-senha', async (req, res) => {
  try {
    const { cpf_cnpj, telefone } = req.body;

    if (!cpf_cnpj || !telefone) {
      return res.status(400).json({ error: 'CPF/CNPJ e telefone são obrigatórios' });
    }

    // Buscar usuário pelo CPF/CNPJ e telefone
    db.query(
      'SELECT id, nome FROM usuarios WHERE cpf_cnpj = ? AND telefone = ?',
      [cpf_cnpj.replace(/\D/g, ''), telefone.replace(/\D/g, '')],
      async (err, results) => {
        if (err) {
          console.error('Erro ao buscar usuário:', err);
          return res.status(500).json({ error: 'Erro interno do servidor' });
        }

        if (results.length === 0) {
          return res.status(404).json({ error: 'Nenhum usuário encontrado com estes dados' });
        }

        const usuario = results[0];
        
        // Gerar código de 4 dígitos
        const codigo = Math.floor(1000 + Math.random() * 9000).toString();
        const expiracao = new Date(Date.now() + 10 * 60 * 1000); // 10 minutos

        // Usar configuracoes_usuario para armazenar o código temporariamente
        db.query(
          `INSERT INTO configuracoes_usuario (usuario_id, notificacoes_push, promocoes_ofertas, termos_aceitos, termos_aceitos_em) 
           VALUES (?, ?, TRUE, FALSE, ?)
           ON DUPLICATE KEY UPDATE 
             notificacoes_push = VALUES(notificacoes_push),
             termos_aceitos_em = VALUES(termos_aceitos_em),
             updated_at = CURRENT_TIMESTAMP`,
          [usuario.id, codigo, expiracao],
          (err) => {
            if (err) {
              console.error('Erro ao salvar código:', err);
              return res.status(500).json({ error: 'Erro ao gerar código' });
            }

            // Em produção, enviar SMS aqui
            console.log(`Código de verificação para ${usuario.nome}: ${codigo}`);
            
            res.json({ 
              message: 'Código enviado com sucesso',
              usuario_id: usuario.id,
              codigo: codigo
            });
          }
        );
      }
    );
  } catch (error) {
    console.error('Erro no esqueci-senha:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Verificar código
router.post('/verificar-codigo', async (req, res) => {
  try {
    const { usuario_id, codigo } = req.body;

    if (!usuario_id || !codigo) {
      return res.status(400).json({ error: 'Usuário e código são obrigatórios' });
    }

    // Buscar código válido na tabela configuracoes_usuario
    db.query(
      `SELECT notificacoes_push, termos_aceitos_em 
       FROM configuracoes_usuario 
       WHERE usuario_id = ? AND notificacoes_push = ? AND termos_aceitos_em > NOW()`,
      [usuario_id, codigo],
      (err, results) => {
        if (err) {
          console.error('Erro ao verificar código:', err);
          return res.status(500).json({ error: 'Erro interno do servidor' });
        }

        if (results.length === 0) {
          return res.status(400).json({ error: 'Código inválido ou expirado' });
        }

        // Limpar o código após verificação bem-sucedida
        db.query(
          'UPDATE configuracoes_usuario SET notificacoes_push = NULL, termos_aceitos_em = NULL WHERE usuario_id = ?',
          [usuario_id],
          (err) => {
            if (err) {
              console.error('Erro ao limpar código:', err);
            }

            res.json({ 
              message: 'Código verificado com sucesso',
              token: 'token_temporario_' + Date.now()
            });
          }
        );
      }
    );
  } catch (error) {
    console.error('Erro na verificação:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Redefinir senha
router.post('/redefinir-senha', async (req, res) => {
  try {
    const { usuario_id, nova_senha, confirmar_senha } = req.body;

    if (!usuario_id || !nova_senha || !confirmar_senha) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }

    if (nova_senha !== confirmar_senha) {
      return res.status(400).json({ error: 'As senhas não coincidem' });
    }

    if (nova_senha.length < 6) {
      return res.status(400).json({ error: 'A senha deve ter pelo menos 6 caracteres' });
    }

    // Criptografar nova senha
    const hash = await bcrypt.hash(nova_senha, 10);

    // Atualizar senha
    db.query(
      'UPDATE usuarios SET senha = ? WHERE id = ?',
      [hash, usuario_id],
      (err, results) => {
        if (err) {
          console.error('Erro ao atualizar senha:', err);
          return res.status(500).json({ error: 'Erro ao redefinir senha' });
        }

        if (results.affectedRows === 0) {
          return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        res.json({ message: 'Senha redefinida com sucesso' });
      }
    );
  } catch (error) {
    console.error('Erro na redefinição:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// Buscar usuário por ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const query = `
      SELECT 
        id,
        nome,
        email,
        telefone,
        descricao,
        endereco,
        estado,
        tipo,
        ativo,
        created_at,
        foto_perfil,
        servicos_offerecidos,
        avaliacao_media,
        total_avaliacoes,
        preco_medio,
        idade,
        experiencias,
        formacoes,
        disponibilidade,
        certificados,
        status
      FROM usuarios 
      WHERE id = ? AND ativo = 1
    `;
    
    db.query(query, [id], (err, results) => {
      if (err) {
        console.error('Erro ao buscar usuário:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      
      if (results.length === 0) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }
      
      res.json(results[0]);
    });
  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

module.exports = router;