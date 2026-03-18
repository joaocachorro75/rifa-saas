import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'rifa-saas-secret-2026';

// Database
const db = new Database(path.join(__dirname, 'db', 'rifa.db'));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client/dist')));

// ==================== DATABASE SETUP ====================
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    role TEXT DEFAULT 'user',
    balance REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS rifas (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    image_url TEXT,
    price REAL NOT NULL,
    total_tickets INTEGER NOT NULL,
    tickets_sold INTEGER DEFAULT 0,
    status TEXT DEFAULT 'active',
    start_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    end_date DATETIME,
    draw_date DATETIME,
    winner_ticket INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS tickets (
    id TEXT PRIMARY KEY,
    rifa_id TEXT NOT NULL,
    number INTEGER NOT NULL,
    buyer_name TEXT,
    buyer_email TEXT,
    buyer_phone TEXT,
    status TEXT DEFAULT 'available',
    payment_id TEXT,
    payment_status TEXT,
    purchased_at DATETIME,
    FOREIGN KEY (rifa_id) REFERENCES rifas(id)
  );

  CREATE TABLE IF NOT EXISTS prizes (
    id TEXT PRIMARY KEY,
    rifa_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    position INTEGER DEFAULT 1,
    FOREIGN KEY (rifa_id) REFERENCES rifas(id)
  );
`);

// ==================== AUTH ROUTES ====================
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, name, phone } = req.body;
    
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const id = uuidv4();

    db.prepare(`
      INSERT INTO users (id, email, password, name, phone)
      VALUES (?, ?, ?, ?, ?)
    `).run(id, email, hashedPassword, name, phone);

    const token = jwt.sign({ id, email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({ token, user: { id, email, name, phone, role: 'user' } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar usuário' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciais inválidas' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        role: user.role,
        balance: user.balance
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

// Middleware de autenticação
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ error: 'Token inválido' });
  }
};

// ==================== RIFAS ROUTES ====================
app.get('/api/rifas', (req, res) => {
  try {
    const rifas = db.prepare(`
      SELECT r.*, u.name as creator_name,
        (SELECT COUNT(*) FROM tickets WHERE rifa_id = r.id AND status = 'sold') as sold_count
      FROM rifas r
      JOIN users u ON r.user_id = u.id
      WHERE r.status = 'active'
      ORDER BY r.created_at DESC
    `).all();
    res.json(rifas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar rifas' });
  }
});

app.get('/api/rifas/:id', (req, res) => {
  try {
    const rifa = db.prepare(`
      SELECT r.*, u.name as creator_name
      FROM rifas r
      JOIN users u ON r.user_id = u.id
      WHERE r.id = ?
    `).get(req.params.id);

    if (!rifa) {
      return res.status(404).json({ error: 'Rifa não encontrada' });
    }

    const tickets = db.prepare(`
      SELECT number, status, buyer_name
      FROM tickets
      WHERE rifa_id = ?
      ORDER BY number
    `).all(req.params.id);

    const prizes = db.prepare(`
      SELECT * FROM prizes WHERE rifa_id = ? ORDER BY position
    `).all(req.params.id);

    res.json({ ...rifa, tickets, prizes });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar rifa' });
  }
});

app.post('/api/rifas', authMiddleware, (req, res) => {
  try {
    const { title, description, image_url, price, total_tickets, end_date, prizes } = req.body;
    const id = uuidv4();

    db.prepare(`
      INSERT INTO rifas (id, user_id, title, description, image_url, price, total_tickets, end_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, req.user.id, title, description, image_url, price, total_tickets, end_date);

    // Criar bilhetes
    const insertTicket = db.prepare('INSERT INTO tickets (id, rifa_id, number) VALUES (?, ?, ?)');
    for (let i = 1; i <= total_tickets; i++) {
      insertTicket.run(uuidv4(), id, i);
    }

    // Criar prêmios
    if (prizes && prizes.length > 0) {
      const insertPrize = db.prepare('INSERT INTO prizes (id, rifa_id, title, description, position) VALUES (?, ?, ?, ?, ?)');
      prizes.forEach((prize, index) => {
        insertPrize.run(uuidv4(), id, prize.title, prize.description, index + 1);
      });
    }

    res.json({ id, message: 'Rifa criada com sucesso' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao criar rifa' });
  }
});

app.get('/api/my-rifas', authMiddleware, (req, res) => {
  try {
    const rifas = db.prepare(`
      SELECT r.*,
        (SELECT COUNT(*) FROM tickets WHERE rifa_id = r.id AND status = 'sold') as sold_count
      FROM rifas r
      WHERE r.user_id = ?
      ORDER BY r.created_at DESC
    `).all(req.user.id);
    res.json(rifas);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar rifas' });
  }
});

// ==================== TICKETS ROUTES ====================
app.post('/api/tickets/buy', authMiddleware, (req, res) => {
  try {
    const { rifa_id, tickets: ticketNumbers, buyer_name, buyer_phone } = req.body;

    const rifa = db.prepare('SELECT * FROM rifas WHERE id = ?').get(rifa_id);
    if (!rifa) {
      return res.status(404).json({ error: 'Rifa não encontrada' });
    }

    const total = ticketNumbers.length * rifa.price;

    // Verificar se bilhetes estão disponíveis
    const checkAvailable = db.prepare(`
      SELECT COUNT(*) as count FROM tickets
      WHERE rifa_id = ? AND number IN (${ticketNumbers.map(() => '?').join(',')}) AND status = 'available'
    `);
    const available = checkAvailable.get(rifa_id, ...ticketNumbers);

    if (available.count !== ticketNumbers.length) {
      return res.status(400).json({ error: 'Alguns bilhetes não estão disponíveis' });
    }

    // Marcar como vendidos
    const updateTicket = db.prepare(`
      UPDATE tickets SET
        status = 'sold',
        buyer_name = ?,
        buyer_email = ?,
        buyer_phone = ?,
        purchased_at = CURRENT_TIMESTAMP
      WHERE rifa_id = ? AND number = ?
    `);

    for (const number of ticketNumbers) {
      updateTicket.run(buyer_name, req.user.email, buyer_phone, rifa_id, number);
    }

    // Atualizar contador
    db.prepare('UPDATE rifas SET tickets_sold = tickets_sold + ? WHERE id = ?').run(ticketNumbers.length, rifa_id);

    res.json({
      success: true,
      tickets: ticketNumbers,
      total,
      message: 'Bilhetes comprados com sucesso!'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao comprar bilhetes' });
  }
});

app.get('/api/my-tickets', authMiddleware, (req, res) => {
  try {
    const tickets = db.prepare(`
      SELECT t.*, r.title as rifa_title, r.price, r.image_url, r.status as rifa_status
      FROM tickets t
      JOIN rifas r ON t.rifa_id = r.id
      WHERE t.buyer_email = ?
      ORDER BY t.purchased_at DESC
    `).all(req.user.email);
    res.json(tickets);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar bilhetes' });
  }
});

// ==================== SORTEIO ====================
app.post('/api/rifas/:id/draw', authMiddleware, (req, res) => {
  try {
    const rifa = db.prepare('SELECT * FROM rifas WHERE id = ?').get(req.params.id);

    if (!rifa) {
      return res.status(404).json({ error: 'Rifa não encontrada' });
    }

    if (rifa.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Você não tem permissão' });
    }

    // Pegar todos os bilhetes vendidos
    const soldTickets = db.prepare(`
      SELECT number, buyer_name, buyer_phone
      FROM tickets WHERE rifa_id = ? AND status = 'sold'
    `).all(req.params.id);

    if (soldTickets.length === 0) {
      return res.status(400).json({ error: 'Nenhum bilhete vendido' });
    }

    // Sorteio aleatório
    const winnerIndex = Math.floor(Math.random() * soldTickets.length);
    const winner = soldTickets[winnerIndex];

    // Atualizar rifa
    db.prepare('UPDATE rifas SET status = ?, winner_ticket = ? WHERE id = ?')
      .run('finished', winner.number, req.params.id);

    res.json({
      winner_ticket: winner.number,
      winner_name: winner.buyer_name,
      winner_phone: winner.buyer_phone,
      total_sold: soldTickets.length
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao realizar sorteio' });
  }
});

// ==================== STATS ====================
app.get('/api/stats', (req, res) => {
  try {
    const stats = {
      total_rifas: db.prepare('SELECT COUNT(*) as count FROM rifas').get().count,
      active_rifas: db.prepare('SELECT COUNT(*) as count FROM rifas WHERE status = "active"').get().count,
      total_tickets_sold: db.prepare('SELECT COUNT(*) as count FROM tickets WHERE status = "sold"').get().count,
      total_users: db.prepare('SELECT COUNT(*) as count FROM users').get().count
    };
    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar estatísticas' });
  }
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/dist/index.html'));
});

app.listen(PORT, () => {
  console.log(`🎫 Rifa SaaS rodando na porta ${PORT}`);
});
