import express from 'express';
import fetch from 'node-fetch';

const app = express();

// Aceita JSON e x-www-form-urlencoded
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// 🔧 Helper: tenta extrair um campo por caminhos comuns (inclusive aninhado)
function pick(obj, ...paths) {
  for (const p of paths) {
    const parts = p.split('.');
    let cur = obj;
    let ok = true;
    for (const part of parts) {
      if (cur && Object.prototype.hasOwnProperty.call(cur, part)) {
        cur = cur[part];
      } else {
        ok = false;
        break;
      }
    }
    if (ok && cur !== undefined && cur !== null && cur !== '') return cur;
  }
  return undefined;
}

app.post('/webhook/deposito', async (req, res) => {
  try {
    // 👉 Veja rapidamente o que chegou (sem dados sensíveis)
    console.log('Headers:', req.headers['content-type']);
    console.log('Keys do body:', Object.keys(req.body || {}));

    // Tenta vários nomes/caminhos para cliente e valor
    const cliente =
      pick(req.body, 'cliente', 'nome', 'payer.name', 'user.name', 'data.cliente', 'payload.cliente') || 'Cliente';

    const brutoValor =
      pick(
        req.body,
        'valor_depositado',
        'valor',
        'amount',
        'value',
        'data.valor',
        'payload.valor',
        'payment.amount',
        'deposit.value'
      );

    const numeroValor = Number(
      // remove possíveis separadores “pt-BR”
      typeof brutoValor === 'string'
        ? brutoValor.replace(/\./g, '').replace(',', '.').trim()
        : brutoValor
    );

    if (!Number.isFinite(numeroValor)) {
      console.error('❌ Valor não numérico no payload:', brutoValor);
      return res.status(400).json({
        ok: false,
        error: 'Valor do depósito ausente ou inválido. Envie "valor_depositado" (number) no webhook.'
      });
    }

    const valorFormatado = numeroValor.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

    // ✅ Sua URL do Pushcut (a que você me passou)
    const PUSH_URL =
      'https://api.pushcut.io/gVeRVE2Me97RIvvn5-0pS/notifications/Dep%C3%B3sito%20aprovado%20Norax';

    const titulo = '💰 Depósito aprovado!';
    const texto = `Depósito aprovado no valor de R$${valorFormatado} de ${cliente}.`;

    const resp = await fetch(PUSH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: titulo, text: texto, input: { cliente, valor: numeroValor } })
    });

    if (!resp.ok) {
      const txt = await resp.text();
      console.error('❌ Erro ao chamar Pushcut:', resp.status, txt);
      return res.status(502).json({ ok: false, error: 'Falha ao notificar Pushcut', detail: txt });
    }

    console.log('✅ Notificação enviada:', texto);
    res.status(200).json({ ok: true });
  } catch (err) {
    console.error('❌ Erro ao processar webhook:', err);
    res.status(500).json({ ok: false, error: 'Erro interno ao processar webhook' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
