import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('cafe.db');

// Initialize DB schema
db.exec(`
  CREATE TABLE IF NOT EXISTS menu (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    amharic_name TEXT NOT NULL,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    image TEXT
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    student_id TEXT NOT NULL,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'placed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed initial data if empty
const menuCount = db.prepare('SELECT count(*) as count FROM menu').get() as { count: number };
if (menuCount.count === 0) {
  const insert = db.prepare('INSERT INTO menu (name, amharic_name, price, category, image) VALUES (?, ?, ?, ?, ?)');
  const seedData = [
    ['Beyaynetu', 'በያይነቱ', 120, 'Food', 'https://images.unsplash.com/photo-1541510912111-8db31bffff12?w=500&q=80'],
    ['Special Firfir', 'ስፔሻል ፍርፍር', 100, 'Food', 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&q=80'],
    ['Shiro', 'ሽሮ', 80, 'Food', 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=500&q=80'],
    ['Minchet', 'ምንቸት', 150, 'Food', 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&q=80'],
    ['Fateera', 'ፋቲራ', 70, 'Breakfast', 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&q=80'],
    ['Tea', 'ሻይ', 15, 'Drink', 'https://images.unsplash.com/photo-1544787210-2213d24295c5?w=500&q=80'],
    ['Macchiato', 'ማኪያቶ', 40, 'Drink', 'https://images.unsplash.com/photo-1510127034890-ba27508e9f1c?w=500&q=80'],
    ['Spris', 'ስፕሪስ', 35, 'Drink', 'https://images.unsplash.com/photo-1543218024-57a75543c21d?w=500&q=80']
  ];
  for (const item of seedData) {
    insert.run(...item);
  }
}

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new SocketIOServer(httpServer);
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/menu', (req, res) => {
    const menu = db.prepare('SELECT * FROM menu').all();
    res.json(menu);
  });

  app.get('/api/orders', (req, res) => {
    const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
    res.json(orders);
  });

  app.post('/api/orders', (req, res) => {
    const { studentId, items, total } = req.body;
    const info = db.prepare('INSERT INTO orders (student_id, items, total) VALUES (?, ?, ?)')
      .run(studentId, JSON.stringify(items), total);
    
    const newOrder = {
      id: info.lastInsertRowid,
      student_id: studentId,
      items: JSON.stringify(items),
      total,
      status: 'placed',
      created_at: new Date().toISOString()
    };

    io.emit('order_created', newOrder);
    res.status(201).json(newOrder);
  });

  app.patch('/api/orders/:id/status', (req, res) => {
    const { status } = req.body;
    const { id } = req.params;
    db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, id);
    
    io.emit('order_updated', { id: Number(id), status });
    res.json({ success: true, status });
  });

  // Socket.IO logic
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
