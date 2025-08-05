// routes/media/media.router.ts
import { Router } from 'express';
import { listAudioFiles } from './media.controller';

class MultimediaRoutes {
    public router: Router;

    constructor() {
        this.router = Router();
        this.initializeRoutes();
    }

    private initializeRoutes(): void {
        this.router.get('/read', listAudioFiles);
    }
}

export default new MultimediaRoutes().router;
