const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'agenda.db');
const db = new sqlite3.Database(dbPath);

const initDatabase = () => {
  // Criar tabela de usuários
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('admin', 'funcionario')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Criar tabela de auditórios
  db.run(`
    CREATE TABLE IF NOT EXISTS auditoriums (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      capacity INTEGER NOT NULL,
      location TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Criar tabela de eventos
  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      start_date DATETIME NOT NULL,
      end_date DATETIME NOT NULL,
      auditorium_id INTEGER,
      created_by INTEGER NOT NULL,
      status TEXT DEFAULT 'agendado' CHECK(status IN ('agendado', 'em_andamento', 'concluido', 'cancelado')),
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (auditorium_id) REFERENCES auditoriums (id),
      FOREIGN KEY (created_by) REFERENCES users (id)
    )
  `);

  // Criar tabela de notificações
  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      event_id INTEGER,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info' CHECK(type IN ('info', 'warning', 'success', 'error')),
      read BOOLEAN DEFAULT FALSE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id),
      FOREIGN KEY (event_id) REFERENCES events (id)
    )
  `);

  // Inserir usuário admin padrão
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.run(`
    INSERT OR IGNORE INTO users (name, email, password, role) 
    VALUES ('Administrador', 'admin@agenda.com', ?, 'admin')
  `, [hashedPassword]);

  // Inserir usuário funcionário de exemplo
  const hashedPasswordFunc = bcrypt.hashSync('func123', 10);
  db.run(`
    INSERT OR IGNORE INTO users (name, email, password, role) 
    VALUES ('Funcionário Exemplo', 'funcionario@agenda.com', ?, 'funcionario')
  `, [hashedPasswordFunc]);

  // Inserir alguns auditórios de exemplo
  db.run(`
    INSERT OR IGNORE INTO auditoriums (name, capacity, location, description) 
    VALUES 
    ('Auditório Principal', 200, '1º Andar', 'Auditório principal com sistema de som e projeção'),
    ('Sala de Reuniões A', 20, '2º Andar', 'Sala para reuniões pequenas'),
    ('Sala de Treinamento', 50, '3º Andar', 'Sala equipada para treinamentos'),
    ('Auditório Pequeno', 30, '1º Andar', 'Auditório para eventos menores')
  `);

  console.log('Banco de dados inicializado com sucesso!');
};

module.exports = { initDatabase, db };
