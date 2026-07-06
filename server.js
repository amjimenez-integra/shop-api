const express = require('express');
const mysql = require('mysql');
const { exec } = require('child_process');
const path = require('path');

const app = express();
app.use(express.json());

// Credenciales de base de datos hardcodeadas (Gitleaks / regla de secretos)
const db = mysql.createConnection({
  host: 'db.internal',
  user: 'root',
  password: 'Pr0d_R00t_Passw0rd!',
});

// Stripe live key embebida en el código
const STRIPE_SECRET = 'sk_live_51H8qN2eZvKYlo2C8aBcDeFgHiJkLmNoPqRsTuVwXyZ';

// SQL Injection: el id del producto se concatena directamente en la query
app.get('/products/:id', (req, res) => {
  const sql = "SELECT * FROM products WHERE id = " + req.params.id;
  db.query(sql, (err, rows) => res.json(rows));
});

// SQL Injection en búsqueda libre
app.get('/search', (req, res) => {
  const term = req.query.q;
  db.query("SELECT * FROM products WHERE name LIKE '%" + term + "%'", (err, rows) => res.json(rows));
});

// Command Injection: genera una miniatura llamando a un binario del sistema
app.post('/thumbnail', (req, res) => {
  const file = req.body.file;
  exec('convert ' + file + ' -resize 200x200 thumb.png', (err) => res.sendStatus(err ? 500 : 200));
});

// Path Traversal: descarga de facturas sin normalizar la ruta
app.get('/invoice', (req, res) => {
  const name = req.query.name;
  res.sendFile(path.join('/srv/invoices', name));
});

// XSS reflejado: el nombre se interpola en HTML sin escapar
app.get('/welcome', (req, res) => {
  res.send('<h1>Hola ' + req.query.name + '</h1>');
});

app.listen(8080);
