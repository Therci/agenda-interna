module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'sua_chave_secreta_super_segura_aqui',
  NODE_ENV: process.env.NODE_ENV || 'development'
};

