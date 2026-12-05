const cors = require('cors');

app.use(cors({ origin: ['http://localhost:5173'] }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/ai', require('./routes/aiRoutes'));