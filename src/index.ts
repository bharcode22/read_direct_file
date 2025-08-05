import { createServer } from 'http';
import App from './server';

const server = createServer(App);
const PORT = 3002;
const HOST = '0.0.0.0';

const onListening = () => {
    const addr = server.address();
    const bind = typeof addr === 'string' ? `pipe ${addr}` : `port ${PORT}`;
    console.log(`Listening on ${bind}`);
    console.log(`http://${HOST}:${PORT}`);
};

server.on('listening', onListening);
server.listen(PORT, HOST);

export default server
