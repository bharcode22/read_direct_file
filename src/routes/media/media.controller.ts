import { Request, Response } from 'express';
import fs from 'fs/promises';
import path from 'path';
import pLimit from 'p-limit';
import { parseFile } from 'music-metadata';

const AUDIO_DIR = '/mnt/data/developerfile/media/audio';

function formatDuration(duration: number): string {
    const minutes = Math.floor(duration / 60);
    const seconds = Math.round(duration % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

const listAudioFiles = async (req: Request, res: Response): Promise<any> => {
    const concurrency = 5;
    const limit = pLimit(concurrency);

    try {
        const allFiles = await fs.readdir(AUDIO_DIR, { withFileTypes: true });

        console.log(`${AUDIO_DIR} total files: ${allFiles.length}`);

        const audioFiles = allFiles
            .filter(file => file.isFile() && /\.(mp3|wav|m4a|ogg)$/i.test(file.name))
            .map(file => file.name);

        console.log('Audio file terdeteksi:', audioFiles);

        const filesWithStats = await Promise.all(
            audioFiles.map(async file => {
                const filePath = path.join(AUDIO_DIR, file);
                const stat = await fs.stat(filePath);

                if (!stat.isFile()) {
                    console.warn(`Lewati ${file} karena bukan file`);
                    return null; // skip
                }

                return {
                    name: file,
                    path: filePath,
                    lastModified: stat.mtime,
                };
            })
        );

        // Urutkan berdasarkan modifikasi terbaru
        // filesWithStats.sort((a, b) => b.lastModified.getTime() - a.lastModified.getTime());

        // Hapus file null (yang bukan file)
        const validFiles = filesWithStats.filter(Boolean) as {
            name: string;
            path: string;
            lastModified: Date;
        }[];

        const processingTasks = validFiles.map(file =>
            limit(async () => {
                let duration: string | null = null;
                try {
                    const metadata = await parseFile(file.path);
                    if (metadata.format.duration) {
                        duration = formatDuration(metadata.format.duration);
                    }
                } catch (err: any) {
                    console.warn(`❌ Gagal parsing file ${file.name}: ${err.message}`);
                }

                return {
                    path: `/media/audio/${encodeURIComponent(file.name)}`,
                    title: file.name,
                    duration: duration || 'Unknown',
                    lastModified: file.lastModified,
                };
            })
        );

        const fileList = await Promise.all(processingTasks);

        res.status(200).json({
            message: 'All songs retrieved successfully',
            totalItems: fileList.length,
            data: fileList,
        });

    } catch (error: any) {
        console.error('Unexpected error:', error);
        res.status(500).json({
            message: 'Internal server error',
            error: error.message || error,
        });
    }
};

export {
    listAudioFiles
};
