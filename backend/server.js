const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const WebSocket = require('ws');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);

const rateLimit = require('express-rate-limit');

// Middleware
app.use(express.json({ limit: '10kb' })); // Body limit
app.use(helmet());
app.use(morgan('dev'));

// Rate Limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: 'Too many requests from this IP, please try again after 15 minutes'
});
app.use('/api', limiter);

// CORS Config
const corsOptions = {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};
app.use(cors(corsOptions));

// WebSocket Server
const wss = new WebSocket.Server({ server });

// Store connected clients
const clients = new Set();

wss.on('connection', (ws) => {
    console.log('New client connected');
    clients.add(ws);
    
    ws.send(JSON.stringify({ type: 'CONNECTION_ESTABLISHED', message: 'Connected to AegisAI Orchestrator' }));
    
    ws.on('close', () => {
        clients.delete(ws);
        console.log('Client disconnected');
    });
});

const broadcast = (data) => {
    clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify(data));
        }
    });
};

// Route to receive traffic from Sensor
app.post('/api/traffic', (req, res) => {
    const flowData = req.body.flow;
    
    if (!flowData) {
        return res.status(400).json({ message: 'No flow data provided' });
    }

    // 1. Log to DB (async to not block)
    // TrafficModel.create(flowData);
    
    // 2. Broadcast to Frontend for Visualization
    broadcast({ type: 'NEW_TRAFFIC_FLOW', data: flowData });

    // 3. Send to AI Engine (if not done by Sensor directly, 
    //    but typically Sensor -> Backend -> Frontend is better for visualization,
    //    and Sensor -> AI -> Backend is better for alerts.
    //    Let's assume Sensor sends to AI, AI sends Alert to Backend.
    //    OR Sensor sends to Backend, Backend sends to AI. 
    //    For this "Visual" focus, let's have Sensor -> Backend (Broadcast) -> AI (Async Analysis).
    
    res.status(200).json({ status: 'received' });
});

// Route to receive Alerts from AI Engine
app.post('/api/alerts', (req, res) => {
    const alertData = req.body;
    broadcast({ type: 'NEW_ALERT', data: alertData });
    res.status(200).json({ status: 'alert_broadcasted' });
});

app.get('/', (req, res) => {
    res.json({ message: 'AegisAI XDR Orchestrator Running' });
});

// New API routes
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/forensics', require('./routes/forensicsRoutes'));
app.use('/api/alerts-history', require('./routes/alertRoutes'));

app.use('/api/auth', require('./routes/authRoutes'));

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Export for usage in other modules if needed
module.exports = { app, wss };
