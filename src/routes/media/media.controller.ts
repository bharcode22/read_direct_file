import path from 'path';
import chokidar from 'chokidar';
import { publishAudioEvent } from './rabbitmqPublisher';
import env from 'dotenv';
env.config();

const AUDIO_DIR = process.env.AUDIO_DIR;

function startChokidarWatcher() {
    const watcher = chokidar.watch(`${AUDIO_DIR}`, {
        persistent: true,
        ignoreInitial: true,
        depth: 1,
        awaitWriteFinish: {
            stabilityThreshold: 2000,
            pollInterval: 100
        }
    });

    watcher.on('addDir', async (dirPath) => {
        const folderName = path.basename(dirPath);

        await publishAudioEvent(folderName);
    });

    watcher.on('error', error => console.error(`❌ Watcher error:`, error));

    console.log(`👀 Watching for new directories in: ${AUDIO_DIR}`);
}

export {
    startChokidarWatcher
};
