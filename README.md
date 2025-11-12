# 💰 Notificação de Depósito Aprovado — Norax → Pushcut

Servidor Node.js que recebe o webhook da corretora Norax e envia uma notificação para o Pushcut no seu iPhone.

### 🚀 Endpoint
`POST /webhook/deposito`

### 🧾 Exemplo de JSON recebido:
```json
{
  "cliente": "João Silva",
  "valor_depositado": 350.75
}
```

### 📱 Resultado:
Notificação push no iPhone com a mensagem:
```
💰 Depósito aprovado no valor de R$350,75 de João Silva.
```

### 🧰 Como rodar localmente
```bash
npm install
npm start
```

Ou implante diretamente no [Render](https://render.com).
