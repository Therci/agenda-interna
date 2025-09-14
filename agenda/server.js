import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
const { verbose } = sqlite3;
const sqlite = verbose();
import jwt from 'jsonwebtoken';
import path from 'path';
import { fileURLToPath } from 'url';
import bcrypt from 'bcrypt';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Middleware
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Database setup
const db = new sqlite.Database('./agenda.db');

// Initialize database
function initializeDatabase() {
  return new Promise((resolve, reject) => {
    // Users table
    db.run(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      avatar TEXT,
      role TEXT DEFAULT 'user',
      is_active BOOLEAN DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
      if (err) return reject(err);

      // Auditoriums table
      db.run(`CREATE TABLE IF NOT EXISTS auditoriums (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        capacity INTEGER DEFAULT 0,
        location TEXT,
        description TEXT,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`, (err) => {
        if (err) return reject(err);

        // Events table
        db.run(`CREATE TABLE IF NOT EXISTS events (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT,
          date DATETIME NOT NULL,
          start_time TIME,
          end_time TIME,
          auditorium_id INTEGER,
          organizer_id INTEGER,
          status TEXT DEFAULT 'scheduled',
          max_participants INTEGER,
          is_active BOOLEAN DEFAULT 1,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY (auditorium_id) REFERENCES auditoriums (id),
          FOREIGN KEY (organizer_id) REFERENCES users (id)
        )`, (err) => {
          if (err) return reject(err);

          // Insert sample data
          insertSampleData().then(resolve).catch(reject);
        });
      });
    });
  });
}

async function insertSampleData() {
  try {
    // Hash password for admin user
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Sample users
    const users = [
      ['Administrador', 'admin@agenda.com', hashedPassword, 'https://i.pravatar.cc/150?u=admin', 'admin', 1],
      ['João Silva', 'joao@empresa.com', await bcrypt.hash('user123', 10), 'https://i.pravatar.cc/150?u=joao', 'user', 1],
      ['Maria Santos', 'maria@empresa.com', await bcrypt.hash('user123', 10), 'https://i.pravatar.cc/150?u=maria', 'user', 1]
    ];

    for (const user of users) {
      db.run('INSERT OR IGNORE INTO users (name, email, password, avatar, role, is_active) VALUES (?, ?, ?, ?, ?, ?)', user);
    }

    // Sample auditoriums
    const auditoriums = [
      ['Auditório Principal', 200, 'Prédio A - Térreo', 'Auditório principal da empresa com equipamentos audiovisuais completos', 1],
      ['Sala de Reuniões Alpha', 50, 'Prédio B - 2º andar', 'Sala de reuniões com projetor e sistema de conferência', 1],
      ['Sala de Reuniões Beta', 30, 'Prédio B - 3º andar', 'Sala de reuniões compacta para equipes pequenas', 1],
      ['Auditório Gamma', 150, 'Prédio C - 1º andar', 'Auditório secundário com capacidade média', 1]
    ];

    for (const auditorium of auditoriums) {
      db.run('INSERT OR IGNORE INTO auditoriums (name, capacity, location, description, is_active) VALUES (?, ?, ?, ?, ?)', auditorium);
    }

    // Sample events
    const events = [
      ['Reunião de Planejamento Trimestral', 'Reunião mensal de planejamento estratégico da empresa', '2024-12-15 10:00:00', '10:00', '12:00', 1, 1, 'scheduled', 50, 1],
      ['Treinamento de Equipe', 'Sessão de treinamento sobre novas ferramentas', '2024-12-20 14:00:00', '14:00', '16:00', 2, 1, 'scheduled', 25, 1],
      ['Apresentação de Projetos', 'Apresentação dos projetos do trimestre', '2025-01-10 09:00:00', '09:00', '11:00', 1, 2, 'scheduled', 100, 1],
      ['Workshop de Inovação', 'Workshop sobre inovação e criatividade', '2025-01-15 13:00:00', '13:00', '17:00', 4, 1, 'scheduled', 80, 1]
    ];

    for (const event of events) {
      db.run('INSERT OR IGNORE INTO events (title, description, date, start_time, end_time, auditorium_id, organizer_id, status, max_participants, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)', event);
    }

    console.log('Sample data inserted successfully');
  } catch (error) {
    console.error('Error inserting sample data:', error);
  }
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
}

// Admin middleware
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }
  next();
}

// Auth routes
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    db.get('SELECT * FROM users WHERE email = ? AND is_active = 1', [email], async (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign(
        { id: user.id, email: user.email, name: user.name, role: user.role },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          role: user.role
        },
        token
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

// User management routes (Admin only)
app.get('/api/users', authenticateToken, requireAdmin, (req, res) => {
  db.all('SELECT id, name, email, avatar, role, is_active, created_at FROM users ORDER BY name', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.post('/api/users', authenticateToken, requireAdmin, async (req, res) => {
  const { name, email, password, role } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    db.run('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
      [name, email, hashedPassword, role || 'user'], function(err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
          return res.status(400).json({ error: 'Email already exists' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        id: this.lastID,
        name,
        email,
        role: role || 'user'
      });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { name, email, role, password } = req.body;
  const { id } = req.params;

  try {
    let query = 'UPDATE users SET name = ?, email = ?, role = ?, updated_at = CURRENT_TIMESTAMP';
    let params = [name, email, role];

    if (password) {
      const hashedPassword = await bcrypt.hash(password, 10);
      query += ', password = ?';
      params.push(hashedPassword);
    }

    query += ' WHERE id = ?';
    params.push(id);

    db.run(query, params, function(err) {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
          return res.status(400).json({ error: 'Email already exists' });
        }
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'User not found' });
      }
      res.json({ id: parseInt(id), name, email, role });
    });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

app.delete('/api/users/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  // Soft delete - mark as inactive
  db.run('UPDATE users SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deactivated successfully' });
  });
});

// Auditorium management routes
app.get('/api/auditoriums', authenticateToken, (req, res) => {
  db.all('SELECT * FROM auditoriums WHERE is_active = 1 ORDER BY name', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.get('/api/auditoriums/:id', authenticateToken, (req, res) => {
  db.get('SELECT * FROM auditoriums WHERE id = ? AND is_active = 1', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Auditorium not found' });
    }
    res.json(row);
  });
});

app.post('/api/auditoriums', authenticateToken, requireAdmin, (req, res) => {
  const { name, capacity, location, description } = req.body;

  db.run('INSERT INTO auditoriums (name, capacity, location, description) VALUES (?, ?, ?, ?)',
    [name, capacity, location, description], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.status(201).json({
      id: this.lastID,
      name,
      capacity,
      location,
      description
    });
  });
});

app.put('/api/auditoriums/:id', authenticateToken, requireAdmin, (req, res) => {
  const { name, capacity, location, description } = req.body;
  const { id } = req.params;

  db.run('UPDATE auditoriums SET name = ?, capacity = ?, location = ?, description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    [name, capacity, location, description, id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Auditorium not found' });
    }
    res.json({ id: parseInt(id), name, capacity, location, description });
  });
});

app.delete('/api/auditoriums/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  // Check if auditorium has future events
  db.get('SELECT COUNT(*) as eventCount FROM events WHERE auditorium_id = ? AND date >= date("now") AND is_active = 1', [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (row.eventCount > 0) {
      return res.status(400).json({ error: 'Cannot delete auditorium with scheduled events' });
    }

    // Soft delete
    db.run('UPDATE auditoriums SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Auditorium not found' });
      }
      res.json({ message: 'Auditorium deleted successfully' });
    });
  });
});

// Event management routes
app.get('/api/events', authenticateToken, (req, res) => {
  const query = `
    SELECT e.*, a.name as auditorium_name, a.location as auditorium_location,
           u.name as organizer_name, u.email as organizer_email
    FROM events e
    LEFT JOIN auditoriums a ON e.auditorium_id = a.id
    LEFT JOIN users u ON e.organizer_id = u.id
    WHERE e.is_active = 1
    ORDER BY e.date ASC, e.start_time ASC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.get('/api/events/:id', authenticateToken, (req, res) => {
  const query = `
    SELECT e.*, a.name as auditorium_name, a.location as auditorium_location,
           u.name as organizer_name, u.email as organizer_email
    FROM events e
    LEFT JOIN auditoriums a ON e.auditorium_id = a.id
    LEFT JOIN users u ON e.organizer_id = u.id
    WHERE e.id = ? AND e.is_active = 1
  `;

  db.get(query, [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(row);
  });
});

app.post('/api/events', authenticateToken, (req, res) => {
  const { title, description, date, start_time, end_time, auditorium_id, max_participants } = req.body;
  const organizer_id = req.user.id;

  // Check if auditorium is available at the specified time
  const checkQuery = `
    SELECT COUNT(*) as conflictCount FROM events
    WHERE auditorium_id = ? AND date = ? AND is_active = 1
    AND ((start_time <= ? AND end_time > ?) OR (start_time < ? AND end_time >= ?))
  `;

  db.get(checkQuery, [auditorium_id, date, start_time, end_time, end_time, start_time], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (row.conflictCount > 0) {
      return res.status(400).json({ error: 'Auditorium is not available at this time' });
    }

    db.run(`INSERT INTO events (title, description, date, start_time, end_time, auditorium_id, organizer_id, max_participants)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [title, description, date, start_time, end_time, auditorium_id, organizer_id, max_participants], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        id: this.lastID,
        title,
        description,
        date,
        start_time,
        end_time,
        auditorium_id,
        organizer_id,
        max_participants
      });
    });
  });
});

app.put('/api/events/:id', authenticateToken, (req, res) => {
  const { title, description, date, start_time, end_time, auditorium_id, max_participants, status } = req.body;
  const { id } = req.params;

  // Check if user can edit this event (admin or organizer)
  if (req.user.role !== 'admin') {
    db.get('SELECT organizer_id FROM events WHERE id = ?', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row || row.organizer_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only edit your own events' });
      }
    });
  }

  // Check for conflicts if auditorium changed
  const checkQuery = `
    SELECT COUNT(*) as conflictCount FROM events
    WHERE auditorium_id = ? AND date = ? AND id != ? AND is_active = 1
    AND ((start_time <= ? AND end_time > ?) OR (start_time < ? AND end_time >= ?))
  `;

  db.get(checkQuery, [auditorium_id, date, id, start_time, end_time, end_time, start_time], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (row.conflictCount > 0) {
      return res.status(400).json({ error: 'Auditorium is not available at this time' });
    }

    db.run(`UPDATE events SET title = ?, description = ?, date = ?, start_time = ?, end_time = ?,
            auditorium_id = ?, max_participants = ?, status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?`,
      [title, description, date, start_time, end_time, auditorium_id, max_participants, status, id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Event not found' });
      }
      res.json({
        id: parseInt(id),
        title,
        description,
        date,
        start_time,
        end_time,
        auditorium_id,
        max_participants,
        status
      });
    });
  });
});

app.delete('/api/events/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  // Check if user can delete this event (admin or organizer)
  if (req.user.role !== 'admin') {
    db.get('SELECT organizer_id FROM events WHERE id = ?', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row || row.organizer_id !== req.user.id) {
        return res.status(403).json({ error: 'You can only delete your own events' });
      }
    });
  }

  // Soft delete
  db.run('UPDATE events SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json({ message: 'Event deleted successfully' });
  });
});

// Statistics routes
app.get('/api/stats/overview', authenticateToken, (req, res) => {
  const queries = {
    totalEvents: 'SELECT COUNT(*) as count FROM events WHERE is_active = 1',
    upcomingEvents: 'SELECT COUNT(*) as count FROM events WHERE is_active = 1 AND date >= date("now")',
    totalAuditoriums: 'SELECT COUNT(*) as count FROM auditoriums WHERE is_active = 1',
    totalUsers: 'SELECT COUNT(*) as count FROM users WHERE is_active = 1'
  };

  const results = {};

  const executeQuery = (key, query) => {
    return new Promise((resolve, reject) => {
      db.get(query, [], (err, row) => {
        if (err) reject(err);
        else {
          results[key] = row.count;
          resolve();
        }
      });
    });
  };

  Promise.all([
    executeQuery('totalEvents', queries.totalEvents),
    executeQuery('upcomingEvents', queries.upcomingEvents),
    executeQuery('totalAuditoriums', queries.totalAuditoriums),
    executeQuery('totalUsers', queries.totalUsers)
  ]).then(() => {
    res.json(results);
  }).catch(err => {
    res.status(500).json({ error: err.message });
  });
});

app.get('/api/stats/events-by-month', authenticateToken, (req, res) => {
  const query = `
    SELECT strftime('%Y-%m', date) as month, COUNT(*) as count
    FROM events
    WHERE is_active = 1
    GROUP BY strftime('%Y-%m', date)
    ORDER BY month ASC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
                       'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

    const formattedRows = rows.map(row => ({
      month: monthNames[new Date(row.month + '-01').getMonth()],
      count: row.count
    }));

    res.json(formattedRows);
  });
});

app.get('/api/stats/auditorium-usage', authenticateToken, (req, res) => {
  const query = `
    SELECT a.name, COUNT(e.id) as usage_count
    FROM auditoriums a
    LEFT JOIN events e ON a.id = e.auditorium_id AND e.is_active = 1
    WHERE a.is_active = 1
    GROUP BY a.id, a.name
    ORDER BY usage_count DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
async function startServer() {
  try {
    await initializeDatabase();
    console.log('Database initialized successfully.');

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error closing database:', err.message);
    } else {
      console.log('Database connection closed.');
    }
    process.exit(0);
  });
});

startServer();