const express = require('express');
const { body, validationResult } = require('express-validator');
const { db } = require('../database/init');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Listar auditórios
router.get('/', authenticateToken, (req, res) => {
  db.all('SELECT * FROM auditoriums ORDER BY name ASC', (err, auditoriums) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao buscar auditórios' });
    }
    res.json(auditoriums);
  });
});

// Obter auditório por ID
router.get('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  
  db.get('SELECT * FROM auditoriums WHERE id = ?', [id], (err, auditorium) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao buscar auditório' });
    }
    
    if (!auditorium) {
      return res.status(404).json({ message: 'Auditório não encontrado' });
    }
    
    res.json(auditorium);
  });
});

// Criar auditório (apenas admin)
router.post('/', authenticateToken, requireAdmin, [
  body('name').notEmpty().trim(),
  body('capacity').isInt({ min: 1 }),
  body('location').notEmpty().trim(),
  body('description').optional().trim()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, capacity, location, description } = req.body;

    db.run(
      'INSERT INTO auditoriums (name, capacity, location, description) VALUES (?, ?, ?, ?)',
      [name, capacity, location, description],
      function(err) {
        if (err) {
          return res.status(500).json({ message: 'Erro ao criar auditório' });
        }

        res.status(201).json({
          id: this.lastID,
          name,
          capacity,
          location,
          description,
          message: 'Auditório criado com sucesso'
        });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Atualizar auditório (apenas admin)
router.put('/:id', authenticateToken, requireAdmin, [
  body('name').optional().notEmpty().trim(),
  body('capacity').optional().isInt({ min: 1 }),
  body('location').optional().notEmpty().trim(),
  body('description').optional().trim()
], (req, res) => {
  const { id } = req.params;
  const { name, capacity, location, description } = req.body;

  const updates = [];
  const values = [];

  if (name) {
    updates.push('name = ?');
    values.push(name);
  }
  if (capacity) {
    updates.push('capacity = ?');
    values.push(capacity);
  }
  if (location) {
    updates.push('location = ?');
    values.push(location);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    values.push(description);
  }

  if (updates.length === 0) {
    return res.status(400).json({ message: 'Nenhum campo para atualizar' });
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  values.push(id);

  db.run(
    `UPDATE auditoriums SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Erro ao atualizar auditório' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Auditório não encontrado' });
      }

      res.json({ message: 'Auditório atualizado com sucesso' });
    }
  );
});

// Deletar auditório (apenas admin)
router.delete('/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;

  // Verificar se há eventos associados
  db.get('SELECT id FROM events WHERE auditorium_id = ?', [id], (err, event) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao verificar eventos' });
    }

    if (event) {
      return res.status(400).json({ 
        message: 'Não é possível deletar auditório com eventos associados' 
      });
    }

    db.run('DELETE FROM auditoriums WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ message: 'Erro ao deletar auditório' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Auditório não encontrado' });
      }

      res.json({ message: 'Auditório deletado com sucesso' });
    });
  });
});

// Verificar disponibilidade do auditório
router.get('/:id/availability', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { start_date, end_date } = req.query;

  if (!start_date || !end_date) {
    return res.status(400).json({ message: 'start_date e end_date são obrigatórios' });
  }

  db.get(`
    SELECT id FROM events 
    WHERE auditorium_id = ? 
    AND status != 'cancelado'
    AND ((start_date <= ? AND end_date > ?) OR (start_date < ? AND end_date >= ?))
  `, [id, start_date, start_date, end_date, end_date], (err, conflict) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao verificar disponibilidade' });
    }

    res.json({ 
      available: !conflict,
      message: conflict ? 'Auditório não disponível' : 'Auditório disponível'
    });
  });
});

module.exports = router;

