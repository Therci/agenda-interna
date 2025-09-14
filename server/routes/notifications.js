const express = require('express');
const { body, validationResult } = require('express-validator');
const { db } = require('../database/init');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Listar notificações do usuário logado
router.get('/', authenticateToken, (req, res) => {
  const { read, limit = 50 } = req.query;
  
  let query = 'SELECT * FROM notifications WHERE user_id = ?';
  const params = [req.user.id];
  
  if (read !== undefined) {
    query += ' AND read = ?';
    params.push(read === 'true' ? 1 : 0);
  }
  
  query += ' ORDER BY created_at DESC LIMIT ?';
  params.push(parseInt(limit));

  db.all(query, params, (err, notifications) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao buscar notificações' });
    }
    res.json(notifications);
  });
});

// Marcar notificação como lida
router.put('/:id/read', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.run(
    'UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?',
    [id, req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Erro ao atualizar notificação' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Notificação não encontrada' });
      }

      res.json({ message: 'Notificação marcada como lida' });
    }
  );
});

// Marcar todas as notificações como lidas
router.put('/mark-all-read', authenticateToken, (req, res) => {
  db.run(
    'UPDATE notifications SET read = 1 WHERE user_id = ? AND read = 0',
    [req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Erro ao atualizar notificações' });
      }

      res.json({ 
        message: 'Todas as notificações foram marcadas como lidas',
        updated: this.changes
      });
    }
  );
});

// Deletar notificação
router.delete('/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  db.run(
    'DELETE FROM notifications WHERE id = ? AND user_id = ?',
    [id, req.user.id],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Erro ao deletar notificação' });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: 'Notificação não encontrada' });
      }

      res.json({ message: 'Notificação deletada com sucesso' });
    }
  );
});

// Criar notificação (apenas admin)
router.post('/', authenticateToken, requireAdmin, [
  body('user_id').isInt(),
  body('title').notEmpty().trim(),
  body('message').notEmpty().trim(),
  body('type').optional().isIn(['info', 'warning', 'success', 'error']),
  body('event_id').optional().isInt()
], (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { user_id, event_id, title, message, type = 'info' } = req.body;

    db.run(
      'INSERT INTO notifications (user_id, event_id, title, message, type) VALUES (?, ?, ?, ?, ?)',
      [user_id, event_id, title, message, type],
      function(err) {
        if (err) {
          return res.status(500).json({ message: 'Erro ao criar notificação' });
        }

        res.status(201).json({
          id: this.lastID,
          message: 'Notificação criada com sucesso'
        });
      }
    );
  } catch (error) {
    res.status(500).json({ message: 'Erro interno do servidor' });
  }
});

// Contar notificações não lidas
router.get('/unread-count', authenticateToken, (req, res) => {
  db.get(
    'SELECT COUNT(*) as count FROM notifications WHERE user_id = ? AND read = 0',
    [req.user.id],
    (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Erro ao contar notificações' });
      }
      res.json({ count: result.count });
    }
  );
});

module.exports = router;

