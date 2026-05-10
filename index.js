const session = require('express-session');
const Keycloak = require('keycloak-connect');
const express = require('express');
const db = require('./database');
const app = express();
app.use(express.json());
const memoryStore = new session.MemoryStore();

app.use(
  session({
    secret: 'api-secret',
    resave: false,
    saveUninitialized: true,
    store: memoryStore
  })
);

const keycloak = new Keycloak(
  { store: memoryStore },
  './keycloak-config.json'
);

app.use(keycloak.middleware());

const PORT = 3000;
app.get('/', (req, res) => {
res.json("Person Registry, choose the right routing!")
})

app.get('/secure', keycloak.protect(), (req, res) => {
  res.json({
    message: 'Authenticated Successfully!'
  });
});
// Récupérer toutes les users
app.get('/users', (req, res) => {
db.all("SELECT * FROM users", [], (err, rows) => {
if (err) {
res.status(400).json({
"error": err.message
});
return;
}
res.json({
"message": "success",
"data": rows
});
});
});
app.get('/users/:id', (req, res) => {
const id = req.params.id;
db.get("SELECT * FROM users WHERE id = ?", [id], (err, row) => {
if (err) {
res.status(400).json({
"error": err.message
});
return; }
res.json({
"message": "success",
"data": row });
});
});
app.post('/users', (req, res) => {
const {name ,address }= req.body;
db.run(`INSERT INTO users (name, address) VALUES (?, ?)`, [name, address], function(err) {
if (err) {
res.status(400).json({
"error": err.message
});
return; }
res.json({
"message": "success",
"data": {
id: this.lastID }
});
});
});
app.put('/users/:id', (req, res) => {
const id = req.params.id;
const {name ,address }= req.body;
db.run(`UPDATE users SET name = ?, address = ? WHERE id = ?`, [name, address ,id], function(err) {
if (err) {
res.status(400).json({
"error": err.message
});
return; }
res.json({
"message": "success"
});
});
});
app.delete('/users/:id', (req, res) => {
const id = req.params.id;
db.run(`DELETE FROM users WHERE id = ?`, id, function(err) {
if (err) {
res.status(400).json({
"error": err.message
});
return;
}
res.json({
"message": "success" });
});
});

app.listen(PORT, () => {console.log(`Server running on port ${PORT}`); });
