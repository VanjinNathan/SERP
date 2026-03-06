import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('emergency.db');

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT,
    department TEXT
  );

  CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT,
    location TEXT,
    lat REAL,
    lng REAL,
    description TEXT,
    injured_count INTEGER,
    severity TEXT,
    status TEXT DEFAULT 'Pending',
    reporter_type TEXT,
    contact TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS assignments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    incident_id INTEGER,
    department TEXT,
    instruction TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(incident_id) REFERENCES incidents(id)
  );
`);

// Seed initial users if empty
const userCount = db.prepare('SELECT count(*) as count FROM users').get() as { count: number };
if (userCount.count === 0) {
  const insertUser = db.prepare('INSERT INTO users (email, password, role, department) VALUES (?, ?, ?, ?)');
  insertUser.run('admin@city.gov', 'admin123', 'Admin', null);
  insertUser.run('fire@city.gov', 'fire123', 'Department', 'Fire');
  insertUser.run('ambulance@city.gov', 'amb123', 'Department', 'Ambulance');
  insertUser.run('police@city.gov', 'pol123', 'Department', 'Police');
  insertUser.run('disaster@city.gov', 'dis123', 'Department', 'Disaster');
  insertUser.run('citizen@user.com', 'user123', 'Citizen', null);

  // Seed some initial incidents
  const insertIncident = db.prepare('INSERT INTO incidents (type, location, lat, lng, description, injured_count, severity, status, reporter_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  insertIncident.run('Road Accident', 'Anna Nagar, Chennai', 13.0850, 80.2101, 'Multi-vehicle collision near metro station.', 2, 'High', 'Pending', 'Citizen');
  insertIncident.run('Fire Emergency', 'T Nagar, Chennai', 13.0324, 80.2337, 'Commercial building fire reported on 3rd floor.', 0, 'Critical', 'Pending', 'Citizen');
  insertIncident.run('Flood Alert', 'Velachery, Chennai', 12.9792, 80.2185, 'Water level rising rapidly in residential area.', 0, 'Medium', 'Pending', 'IoT Sensor');
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  const wss = new WebSocketServer({ server });

  app.use(express.json());

  // WebSocket handling
  const clients = new Set<WebSocket>();
  wss.on('connection', (ws) => {
    clients.add(ws);
    ws.on('close', () => clients.delete(ws));
  });

  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // API Routes
  app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ? AND password = ?').get(email, password) as any;
    if (user) {
      res.json({ id: user.id, email: user.email, role: user.role, department: user.department });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  app.get('/api/incidents', (req, res) => {
    const { department } = req.query;
    let incidents;
    if (department) {
      incidents = db.prepare(`
        SELECT i.*, a.instruction 
        FROM incidents i
        JOIN assignments a ON i.id = a.incident_id
        WHERE a.department = ?
        ORDER BY i.timestamp DESC
      `).all(department);
    } else {
      incidents = db.prepare('SELECT * FROM incidents ORDER BY timestamp DESC').all();
    }
    res.json(incidents);
  });

  app.post('/api/incidents', (req, res) => {
    const { type, location, lat, lng, description, injured_count, severity, reporter_type, contact } = req.body;
    const result = db.prepare(`
      INSERT INTO incidents (type, location, lat, lng, description, injured_count, severity, reporter_type, contact)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(type, location, lat, lng, description, injured_count, severity, reporter_type, contact);
    
    const newIncident = db.prepare('SELECT * FROM incidents WHERE id = ?').get(result.lastInsertRowid);
    broadcast({ type: 'NEW_INCIDENT', payload: newIncident });
    res.json(newIncident);
  });

  app.post('/api/allocate', (req, res) => {
    const { incident_id, departments, instruction } = req.body;
    const insertAssignment = db.prepare('INSERT INTO assignments (incident_id, department, instruction) VALUES (?, ?, ?)');
    
    db.transaction(() => {
      for (const dept of departments) {
        insertAssignment.run(incident_id, dept, instruction);
      }
      db.prepare('UPDATE incidents SET status = "Assigned" WHERE id = ?').run(incident_id);
    })();

    const updatedIncident = db.prepare('SELECT * FROM incidents WHERE id = ?').get(incident_id);
    broadcast({ type: 'INCIDENT_ALLOCATED', payload: { incident: updatedIncident, departments } });
    res.json({ success: true });
  });

  app.patch('/api/incidents/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    db.prepare('UPDATE incidents SET status = ? WHERE id = ?').run(status, id);
    const updatedIncident = db.prepare('SELECT * FROM incidents WHERE id = ?').get(id);
    broadcast({ type: 'STATUS_UPDATED', payload: updatedIncident });
    res.json(updatedIncident);
  });

  app.get('/api/analytics', (req, res) => {
    const stats = {
      total: db.prepare('SELECT count(*) as count FROM incidents').get() as any,
      byType: db.prepare('SELECT type, count(*) as count FROM incidents GROUP BY type').all(),
      bySeverity: db.prepare('SELECT severity, count(*) as count FROM incidents GROUP BY severity').all(),
      byStatus: db.prepare('SELECT status, count(*) as count FROM incidents GROUP BY status').all(),
    };
    res.json(stats);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = 3000;
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
