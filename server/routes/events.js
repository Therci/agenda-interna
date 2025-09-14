const express = require('express');
const { body, validationResult } = require('express-validator');
const { db } = require('../database/init');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Listar eventos
router.get('/', authenticateToken, (req, res) => {
  const { start_date, end_date, status } = req.query;
  
  let query = `
    SELECT e.*, a.name as auditorium_name, u.name as created_by_name 
    FROM events e 
    LEFT JOIN auditoriums a ON e.auditorium_id = a.id 
    LEFT JOIN users u ON e.created_by = u.id 
    WHERE 1=1
  `;
  
  const params = [];
  
  if (start_date) {
    query += ' AND e.start_date >= ?';
    params.push(start_date);
  }
  
  if (end_date) {
    query += ' AND e.end_date <= ?';
    params.push(end_date);
  }
  
  if (status) {
    query += ' AND e.status = ?';
    params.push(status);
  }
  
  query += ' ORDER BY e.start_date ASC';

  db.all(query, params, (err, events) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao buscar eventos' });
    }
    res.json(events);
  });
});

// Obter evento por ID
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  db.get(`
    SELECT e.*, a.name as auditorium_name, a.capacity, a.location, u.name as created_by_name 
    FROM events e 
    LEFT JOIN auditoriums a ON e.auditorium_id = a.id 
    LEFT JOIN users u ON e.created_by = u.id 
    WHERE e.id = ?
  `, [id], (err, event) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao buscar evento' });
    }
    
    if (!event) {
      return res.status(404).json({ message: 'Evento não encontrado' });
    }
    
    res.json(event);
  });
});

// Criar evento (apenas admin)
router.post('/', authenticateToken, requireAdmin, [
  body('title').notEmpty().trim(),
  body('start_date').isISO8601(),
  body('end_date').isISO8601(),
  body('auditorium_id').optional().isInt(),
  body('description').optional().trim()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, start_date, end_date, auditorium_id } = req.body;

    // Verificar se o auditório está disponível
    if (auditorium_id) {
      db.get(`
        SELECT id FROM events 
        WHERE auditorium_id = ? 
        AND status != 'cancelado'
        AND ((start_date <= ? AND end_date > ?) OR (start_date < ? AND end_date >= ?))
      `, [auditorium_id, start_date, start_date, end_date, end_date], (err, conflict) => {
        if (err) {
          return res.status(500).json({ message: 'Erro ao verificar disponibilidade' });
        }

        if (conflict) {
          return res.status(400).json({ message: 'Auditório não está disponível neste horário' });
        }

        createEvent();
      });
    } else {
      createEvent();
    }

    function createEvent() {
      db.run(`
        INSERT INTO events (title, description, start_date, end_date, auditorium_id, created_by) 
        VALUES (?, ?, ?, ?, ?, ?)
      `, [title, description, start_date, end_date, auditorium_id, req.user.id], function(err) {
        if (err) {
          return res.status(500).json({ message: 'Erro ao criar evento' });
        }

        // Criar notificação para todos os funcionários
        db.all('SELECT id FROM users WHERE role = "funcionario"', (err, funcionarios) => {
          if (!err && funcionarios.length > 0) {
            const notificationPromises = funcionarios.map(funcionario => {
              return new Promise((resolve) => {
                db.run(`
                  INSERT INTO notifications (user_id, event_id, title, message, type) 
                  VALUES (?, ?, ?, ?, ?)
                `, [
                  funcionario.id,
                  this.lastID,
                  'Novo Evento',
                  `Um novo evento "${title}" foi criado`,
                  'info'
                ], resolve);
              });
            });

            Promise.all(notificationPromises);
          }
        });

        res.status(201).json({
          id: this.lastID,
          message: 'Evento criado com sucesso'
        });
      });
    }
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Atualizar evento (apenas admin)
router.put('/:id', authenticateToken, requireAdmin, [
  body('title').optional().notEmpty().trim(),
  body('description').optional().trim(),
  body('start_date').optional().isISO8601(),
  body('end_date').optional().isISO8601(),
  body('auditorium_id').optional().isInt(),
  body('status').optional().isIn(['agendado', 'em_andamento', 'concluido', 'cancelado'])
], (req, res) => {
  const { id } = req.params;
  const { title, description, start_date, end_date, auditorium_id, status } = req.body;

  const updates = [];
  const values = [];

  if (title) {
    updates.push('title = ?');
    values.push(title);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    values.push(description);
  }
  if (start_date) {
    updates.push('start_date = ?');
    values.push(start_date);
  }
  if (end_date) {
    updates.push('end_date = ?');
    values.push(end_date);
  }
  if (auditorium_id !== undefined) {
    updates.push('auditorium_id = ?');
    values.push(auditorium_id);
  }
  if (status) {
    updates.push('status = ?');
    values.push(status);
  }

  if (updates.length === 0) {
    return res.status(400).json({ message: 'Nenhum campo para atualizar' });
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  db.run(
    `UPDATE events SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Erro ao atualizar evento' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Evento não encontrado' });
      }

      // Criar notificação de atualização
      db.all('SELECT id FROM users WHERE role = "funcionario"', (err, funcionarios) => {
        if (!err && funcionarios.length > 0) {
          const notificationPromises = funcionarios.map(funcionario => {
            return new Promise((resolve) => {
              db.run(`
                INSERT INTO notifications (user_id, event_id, title, message, type) 
                VALUES (?, ?, ?, ?, ?)
              `, [
                funcionario.id,
                id,
                'Evento Atualizado',
                `O evento foi atualizado`,
                'info'
              ], resolve);
            });
          });

          Promise.all(notificationPromises);
        }
      });

      res.json({ message: 'Evento atualizado com sucesso' });
    }
  );
});

// Deletar evento (apenas admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  db.run('DELETE FROM events WHERE id = ?', [id], function(err) {
    if (err) {
      return res.status(500).json({ message: 'Erro ao deletar evento' });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: 'Evento não encontrado' });
    }

    res.json({ message: 'Evento deletado com sucesso' });
  });
});

// Obter eventos do usuário logado
router.get('/my/events', authenticateToken, (req, res) => {
  const { start_date, end_date } = req.query;
  
  let query = `
    SELECT e.*, a.name as auditorium_name 
    FROM events e 
    LEFT JOIN auditoriums a ON e.auditorium_id = a.id 
    WHERE e.created_by = ?
  `;
  
  const params = [req.user.id];
  
  if (start_date) {
    query += ' AND e.start_date >= ?';
    params.push(start_date);
  }
  
  if (end_date) {
    query += ' AND e.end_date <= ?';
    params.push(end_date);
  }
  
  query += ' ORDER BY e.start_date ASC';

  db.all(query, params, (err, events) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao buscar eventos' });
    }
    res.json(events);
  });
});

module.exports = router;

