const jwt = require('jsonwebtoken');
const { db } = require('../database/init');

const JWT_SECRET = process.env.JWT_SECRET || 'sua_chave_secreta_super_segura_aqui';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Token de acesso necessário' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token inválido' });
    }
    req.user = user;
    next();
  });
};

const requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Acesso negado. Apenas administradores.' });
  }
  next();
};

const requireAdminOrOwner = (req, res, next) => {
  const { id } = req.params;
  if (req.user.role === 'admin' || req.user.id === parseInt(id)) {
    return next();
  }
  return res.status(403).json({ message: 'Acesso negado' });
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireAdminOrOwner,
  JWT_SECRET
};
