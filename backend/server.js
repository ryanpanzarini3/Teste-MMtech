const express = require('express');
const cors = require('cors');
const Datastore = require('@seald-io/nedb');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new Datastore({
  filename: path.join(dataDir, 'contacts.db'),
  autoload: true,
});

app.use(cors());
app.use(express.json());



function validateContact({ name, email, phone }) {
  const errors = {};

  if (!name || name.trim().length < 2) {
    errors.name = 'Nome é obrigatório e deve ter pelo menos 2 caracteres';
  } else if (name.trim().length > 100) {
    errors.name = 'Nome deve ter no máximo 100 caracteres';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email.trim())) {
    errors.email = 'Informe um email válido';
  }

  const phoneRegex = /^\(\d{2}\)\s\d{4,5}-\d{4}$/;
  if (!phone || !phoneRegex.test(phone.trim())) {
    errors.phone = 'Informe um telefone no formato (XX) XXXX-XXXX ou (XX) XXXXX-XXXX';
  }

  return errors;
}

app.get('/api/contacts', (req, res) => {
  const { search } = req.query;
  let query = {};

  if (search && search.trim()) {
    const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    query = { $or: [{ name: regex }, { email: regex }, { phone: regex }] };
  }

  db.find(query).sort({ name: 1 }).exec((err, docs) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar contatos' });
    res.json(docs);
  });
});

app.get('/api/contacts/:id', (req, res) => {
  db.findOne({ _id: req.params.id }, (err, doc) => {
    if (err) return res.status(500).json({ error: 'Erro ao buscar contato' });
    if (!doc) return res.status(404).json({ error: 'Contato não encontrado' });
    res.json(doc);
  });
});

app.post('/api/contacts', (req, res) => {
  const { name, email, phone } = req.body;
  const errors = validateContact({ name, email, phone });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const normalizedEmail = email.trim().toLowerCase();

  db.findOne({ email: normalizedEmail }, (err, existing) => {
    if (err) return res.status(500).json({ error: 'Erro interno' });
    if (existing) {
      return res.status(400).json({ errors: { email: 'Este email já está cadastrado' } });
    }

    const contact = {
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      createdAt: new Date().toISOString(),
    };

    db.insert(contact, (err, newDoc) => {
      if (err) return res.status(500).json({ error: 'Erro ao criar contato' });
      res.status(201).json(newDoc);
    });
  });
});

app.put('/api/contacts/:id', (req, res) => {
  const { name, email, phone } = req.body;
  const errors = validateContact({ name, email, phone });
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ errors });
  }

  const normalizedEmail = email.trim().toLowerCase();

  db.findOne({ email: normalizedEmail, _id: { $ne: req.params.id } }, (err, existing) => {
    if (err) return res.status(500).json({ error: 'Erro interno' });
    if (existing) {
      return res.status(400).json({ errors: { email: 'Este email já está cadastrado' } });
    }

    db.update(
      { _id: req.params.id },
      {
        $set: {
          name: name.trim(),
          email: normalizedEmail,
          phone: phone.trim(),
          updatedAt: new Date().toISOString(),
        },
      },
      {},
      (err, numReplaced) => {
        if (err) return res.status(500).json({ error: 'Erro ao atualizar contato' });
        if (numReplaced === 0) return res.status(404).json({ error: 'Contato não encontrado' });

        db.findOne({ _id: req.params.id }, (err, doc) => {
          if (err) return res.status(500).json({ error: 'Erro ao buscar contato' });
          res.json(doc);
        });
      }
    );
  });
});

app.delete('/api/contacts/:id', (req, res) => {
  db.remove({ _id: req.params.id }, {}, (err, numRemoved) => {
    if (err) return res.status(500).json({ error: 'Erro ao remover contato' });
    if (numRemoved === 0) return res.status(404).json({ error: 'Contato não encontrado' });
    res.json({ message: 'Contato removido com sucesso' });
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
