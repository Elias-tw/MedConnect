require('dotenv').config({ quiet: true });
const dns = require('node:dns');
const express = require('express');
const path = require('node:path');
const cors = require('cors');
const { once } = require('node:events');
const conectar = require('./DB');

const app = express();
const port = process.env.PORT || 5000;
const host = '127.0.0.1';

app.use(cors());
app.use(express.json());
app.use('/api/agendamentos', require('./routes/rotasagendamento'));
app.use('/api/medicos', require('./routes/rotasmedicos'));
app.use('/api/pacientes', require('./routes/rotaspacientes'));
app.use('/api/prontuarios', require('./routes/rotasprontuarios'));
app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada.' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(require('./middlewares/erro'));

async function iniciar() {
  if (!process.env.MONGO_URI) throw new Error('Configure MONGO_URI no arquivo .env.');
  if (/^mongodb\+srv:\/\/(?:[^/]*@)?[^/@]+\.mongodb\.net(?:[/?]|$)/i.test(process.env.MONGO_URI)) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
  await conectar();
  // Aguarda os índices usados nas validações de unicidade.
  await Promise.all(Object.values(require('./models')).map((modelo) => modelo.init()));
  const servidor = app.listen(port, host);
  await once(servidor, 'listening');
  console.log('Acesse: http://' + host + ':' + servidor.address().port);
}

if (require.main === module) {
  iniciar().catch((erro) => {
    console.error('Não foi possível iniciar o servidor:', erro.message);
    process.exit(1);
  });
}

module.exports = app;

