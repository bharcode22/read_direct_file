import { json, urlencoded } from 'body-parser';
import express, { NextFunction, Request, Response } from 'express';

import media from './routes/media/media.routes';

class App {
    public httpServer = express();

    constructor() {
        this.httpServer.use(urlencoded({ extended: true, limit: '500mb' }));

        this.httpServer.use((req: Request, res: Response, next: NextFunction) => {
            res.header('Access-Control-Allow-Origin', '*');
            res.header(
                'Access-Control-Allow-Headers',
                'Origin, X-Requested-With, Content-Type, Accept, Cache-Control, Authorization, X-CSRFToken, X-Authorization',
            );
            res.header('Access-Control-Allow-Methods', 'PUT, POST, GET, PATCH, OPTIONS, DELETE');
            res.header('Access-Control-Allow-Credentials', 'true');
            next();
        });
        this.httpServer.set('trust proxy', true);

        this.httpServer.get('/', (req: Request, res: Response) => {
            console.log('Welcome to Training Dashboard API');
            res.send('Hallo from Admin API');
        });

        // Tambahkan routes
        this.httpServer.use('', media);

        this.httpServer.use((err: Error, req: Request, res: Response, next: NextFunction) => {
            console.log(`error in url ${req.originalUrl} - error: ${err}`);
            res.send(err.message);
            next();
        });

    }
}

export default new App().httpServer;
