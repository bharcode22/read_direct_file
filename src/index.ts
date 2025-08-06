import { createServer } from 'http';
import express, { Express } from 'express';
import { startChokidarWatcher } from './routes/media/media.controller';
import { initRabbitMQ } from './routes/media/rabbitmqPublisher';

const PORT = 3002;
const HOST = '0.0.0.0';

const app: Express = express();
const server = createServer(app);

async function startServer() {
    try {
        await initRabbitMQ();
        
        server.listen(PORT, HOST, () => {
            const addr = server.address();
            const bind = typeof addr === 'string' ? `pipe ${addr}` : `port ${PORT}`;
            console.log(`✅ Listening on ${bind}`);
            console.log(`🌐 http://${HOST}:${PORT}`);
            startChokidarWatcher();
        });

    } catch (err) {
        console.error('❌ Gagal memulai server:', err);
        process.exit(1);
    }
}

startServer();
