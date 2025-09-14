#!/usr/bin/env node

const { spawn } = require('child_process');
const path = require('path');

console.log('🚀 Iniciando Sistema de Agenda Interna de Eventos...\n');

// Verificar se as dependências estão instaladas
const fs = require('fs');
const serverPackageJson = path.join(__dirname, 'server', 'package.json');
const clientPackageJson = path.join(__dirname, 'client', 'package.json');

if (!fs.existsSync(serverPackageJson) || !fs.existsSync(clientPackageJson)) {
  console.log('❌ Arquivos package.json não encontrados. Execute primeiro: npm run install-all');
  process.exit(1);
}

// Iniciar o servidor backend
console.log('📡 Iniciando servidor backend...');
const server = spawn('npm', ['run', 'server'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

// Aguardar um pouco e iniciar o frontend
setTimeout(() => {
  console.log('🎨 Iniciando frontend...');
  const client = spawn('npm', ['run', 'client'], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: true
  });

  // Tratar encerramento
  process.on('SIGINT', () => {
    console.log('\n🛑 Encerrando aplicação...');
    server.kill();
    client.kill();
    process.exit(0);
  });

}, 2000);

console.log('\n✅ Aplicação iniciada com sucesso!');
console.log('🌐 Frontend: http://localhost:3000');
console.log('🔧 Backend: http://localhost:5000');
console.log('\n📋 Credenciais de acesso:');
console.log('   Admin: admin@agenda.com / admin123');
console.log('   Funcionário: funcionario@agenda.com / func123');
console.log('\n⏹️  Pressione Ctrl+C para parar a aplicação');

