const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

let users = [
  { id: 1, email: 'admin@test.com', password: '123456' }
];

let products = [
  { id: 1, name: 'Producto Demo', stock: 10, price: 100 }
];

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) return res.status(401).send('Credenciales inválidas');

  const token = jwt.sign({ id: user.id }, 'secret');

  res.json({ user, token });
});

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.sendStatus(403);

  try {
    req.user = jwt.verify(token, 'secret');
    next();
  } catch {
    res.sendStatus(403);
  }
}

app.get('/api/products', auth, (req, res) => {
  res.json(products);
});

app.post('/api/products', auth, (req, res) => {
  const newProduct = { ...req.body, id: Date.now() };
  products.push(newProduct);
  res.json(newProduct);
});

app.delete('/api/products/:id', auth, (req, res) => {
  products = products.filter(p => p.id != req.params.id);
  res.sendStatus(204);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log('API running on port ' + PORT);
});
