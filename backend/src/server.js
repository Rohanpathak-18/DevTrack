import 'dotenv/config';
import app from './app.js';
import { connectDatabase } from './config/db.js';
const port = process.env.PORT || 4000;
await connectDatabase();
app.listen(port, () => console.info(`DevTrack API listening on http://localhost:${port}`));
