// PM2: mantém o bot ligado 24h e religa-o sozinho se o processo cair ou o servidor reiniciar.
//   npm run 24h        → liga em segundo plano
//   npx pm2 logs bot   → ver o terminal do bot
//   npx pm2 stop bot   → parar
module.exports = {
  apps: [
    {
      name: "bot",
      script: "index.js",
      cwd: __dirname,
      autorestart: true,
      restart_delay: 5000,
      max_restarts: 1000,
      max_memory_restart: "400M",
      time: true,
    },
  ],
};
