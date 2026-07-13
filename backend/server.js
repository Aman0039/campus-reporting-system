// Entry point for the Smart Campus Issue Reporting & Tracking System backend
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoSanitize = require("express-mongo-sanitize");
const helmet = require("helmet");

const connectDB = require('./config/db');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const issueRoutes = require('./routes/issueRoutes');

const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(helmet());


// Prevent NoSQL Injection
app.use(mongoSanitize());

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/issues', issueRoutes);

// Serve the frontend (HTML/CSS/JS) from the public folder
app.use(express.static(path.join(__dirname, '..', 'public')));

// Fallback: any non-API route serves index.html (simple multi-page site still works
// because each .html file is served directly by express.static above)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});



// Serve Frontend
// =======================
const publicPath = path.join(__dirname, "..", "public");

app.use(express.static(publicPath));

// Home page
app.get("/", (req, res) => {
    res.sendFile(path.join(publicPath, "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
