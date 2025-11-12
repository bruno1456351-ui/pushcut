import express from 'express';
import fetch from 'node-fetch';

const app = express();
app.use(express.json());

app.post('/webhook/deposito', async (req, res) => {
  try {
    const { cliente, valor_depositado } = req.body;

    const mensagem = `💰 Depósito aprovado no valor de R$${valor_depositado.toFixed(2)} de ${cliente}.`;

    const PUSH_URL = 'https://api.pushcut.io/gVeRVE2Me97RIvvn5-0pS/notifications/Dep%C3%B3sito%20aprovado%20Norax';

    await fetch(PUSH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: '💰 Depósito aprovado!',
        text: mensagem
      })
    });

    console.log('Notificação enviada com sucesso:', mensagem);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Erro ao processar webhook:', err);
    res.status(500).json({ error: 'Erro interno ao enviar notificação' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
