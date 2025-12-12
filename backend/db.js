const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'tgRdP',
  port: 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

connection.connect(err => {
  if (err) {
    console.error('Erro ao conectar ao MySQL:', err);
    return;
  }
  console.log('Conectado ao MySQL!');
  
  // Verificar e criar tabelas se necessário
  const checkTables = `
    SHOW TABLES LIKE 'usuarios'
  `;
  
  connection.query(checkTables, (err, results) => {
    if (err) {
      console.error('Erro ao verificar tabelas:', err);
      return;
    }
    
    if (results.length === 0) {
      console.log('Tabelas não encontradas. Execute o script SQL fornecido.');
    }
  });
});

module.exports = connection;