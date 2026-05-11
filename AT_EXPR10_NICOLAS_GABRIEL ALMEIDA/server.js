const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = 3000;

// Conexão com o banco de dados
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) console.error("Erro ao abrir o banco:", err.message);
    else console.log("Conectado ao banco SQLite.");
});

// Criação da tabela (garante que ela exista ao iniciar o servidor)
db.run(`CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT, 
    task TEXT, 
    status TEXT
)`);

// --- ROTAS ---

// 1. Rota Principal: Consulta o banco e exibe as tarefas
app.get('/', (req, res) => {
    db.all("SELECT * FROM tasks", [], (err, rows) => {
        if (err) return res.status(500).send(err.message);
        res.json(rows);
    });
});

// 2. Rota /insere-poucos: Popula 5 tarefas manualmente
app.get('/insere-poucos', (req, res) => {
    const stmt = db.prepare("INSERT INTO tasks (task, status) VALUES (?, ?)");
    for (let i = 1; i <= 5; i++) {
        stmt.run(`Tarefa Simples ${i}`, 'pendente');
    }
    stmt.finalize();
    res.send("5 tarefas inseridas com sucesso!");
});

// 3. Rota /popula-muitos: Popula 100 tarefas automaticamente usando um loop
app.get('/popula-muitos', (req, res) => {
    db.serialize(() => {
        db.run("BEGIN TRANSACTION"); // Inicia transação para ser muito mais rápido
        const stmt = db.prepare("INSERT INTO tasks (task, status) VALUES (?, ?)");
        
        for (let i = 1; i <= 100; i++) {
            stmt.run(`Tarefa Automática #${i}`, 'em andamento');
        }
        
        stmt.finalize();
        db.run("COMMIT", (err) => {
            if (err) return res.status(500).send("Erro ao popular: " + err.message);
            res.send("100 tarefas inseridas via script com sucesso!");
        });
    });
});

// Inicialização do servidor
app.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
});