const express = require('express');
const { db } = require('../database/init');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Relatório de eventos por período
router.get('/events-by-period', authenticateToken, (req, res) => {
  const { start_date, end_date } = req.query;

  if (!start_date || !end_date) {
    return res.status(400).json({ message: 'start_date e end_date são obrigatórios' });
  }

  const query = `
    SELECT 
      DATE(start_date) as date,
      COUNT(*) as total_events,
      SUM(CASE WHEN status = 'agendado' THEN 1 ELSE 0 END) as scheduled,
      SUM(CASE WHEN status = 'em_andamento' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status = 'concluido' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN status = 'cancelado' THEN 1 ELSE 0 END) as cancelled
    FROM events 
    WHERE start_date >= ? AND end_date <= ?
    GROUP BY DATE(start_date)
    ORDER BY date ASC
  `;

  db.all(query, [start_date, end_date], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao gerar relatório' });
    }
    res.json(results);
  });
});

// Relatório de uso de auditórios
router.get('/auditorium-usage', authenticateToken, (req, res) => {
  const { start_date, end_date } = req.query;

  if (!start_date || !end_date) {
    return res.status(400).json({ message: 'start_date e end_date são obrigatórios' });
  }

  const query = `
    SELECT 
      a.name as auditorium_name,
      a.capacity,
      COUNT(e.id) as total_events,
      SUM(CASE WHEN e.status != 'cancelado' THEN 1 ELSE 0 END) as active_events,
      ROUND(AVG(CASE WHEN e.status != 'cancelado' THEN 1.0 ELSE 0 END) * 100, 2) as usage_percentage
    FROM auditoriums a
    LEFT JOIN events e ON a.id = e.auditorium_id 
      AND e.start_date >= ? 
      AND e.end_date <= ?
    GROUP BY a.id, a.name, a.capacity
    ORDER BY total_events DESC
  `;

  db.all(query, [start_date, end_date], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao gerar relatório' });
    }
    res.json(results);
  });
});

// Relatório de eventos por usuário (apenas admin)
router.get('/events-by-user', authenticateToken, requireAdmin, (req, res) => {
  const { start_date, end_date } = req.query;

  if (!start_date || !end_date) {
    return res.status(400).json({ message: 'start_date e end_date são obrigatórios' });
  }

  const query = `
    SELECT 
      u.name as user_name,
      u.role,
      COUNT(e.id) as total_events,
      SUM(CASE WHEN e.status = 'agendado' THEN 1 ELSE 0 END) as scheduled,
      SUM(CASE WHEN e.status = 'em_andamento' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN e.status = 'concluido' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN e.status = 'cancelado' THEN 1 ELSE 0 END) as cancelled
    FROM users u
    LEFT JOIN events e ON u.id = e.created_by 
      AND e.start_date >= ? 
      AND e.end_date <= ?
    GROUP BY u.id, u.name, u.role
    ORDER BY total_events DESC
  `;

  db.all(query, [start_date, end_date], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao gerar relatório' });
    }
    res.json(results);
  });
});

// Estatísticas gerais
router.get('/statistics', authenticateToken, (req, res) => {
  const queries = [
    'SELECT COUNT(*) as total_users FROM users',
    'SELECT COUNT(*) as total_auditoriums FROM auditoriums',
    'SELECT COUNT(*) as total_events FROM events',
    'SELECT COUNT(*) as active_events FROM events WHERE status != "cancelado"',
    'SELECT COUNT(*) as total_notifications FROM notifications',
    'SELECT COUNT(*) as unread_notifications FROM notifications WHERE read = 0'
  ];

  const results = {};

  let completed = 0;
  const totalQueries = queries.length;

  queries.forEach((query, index) => {
    const key = query.split(' ')[5].replace('FROM ', '').replace('_', '');
    
    db.get(query, (err, result) => {
      if (err) {
        return res.status(500).json({ message: 'Erro ao gerar estatísticas' });
      }

      results[key] = result[Object.keys(result)[0]];
      completed++;

      if (completed === totalQueries) {
        res.json(results);
      }
    });
  });
});

// Relatório de eventos próximos
router.get('/upcoming-events', authenticateToken, (req, res) => {
  const { days = 7 } = req.query;
  
  const query = `
    SELECT 
      e.*,
      a.name as auditorium_name,
      a.location,
      u.name as created_by_name
    FROM events e
    LEFT JOIN auditoriums a ON e.auditorium_id = a.id
    LEFT JOIN users u ON e.created_by = u.id
    WHERE e.start_date >= datetime('now')
      AND e.start_date <= datetime('now', '+${days} days')
      AND e.status != 'cancelado'
    ORDER BY e.start_date ASC
  `;

  db.all(query, (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erro ao buscar eventos próximos' });
    }
    res.json(results);
  });
});

module.exports = router;

