import amqp from 'amqplib';
import dotenv from 'dotenv';
dotenv.config();

let channel: amqp.Channel | null = null;

export async function initRabbitMQ() {
    const RABBITMQ_URL = process.env.RABBITMQ_URL;

    const connection = await amqp.connect(`${RABBITMQ_URL}`);
    channel = await connection.createChannel();
    await channel.assertExchange('audio_events', 'fanout', { durable: true });

    console.log('✅ RabbitMQ channel & exchange siap');
}

export async function publishAudioEvent(folderName: string) {
    if (!channel) throw new Error('RabbitMQ channel belum diinisialisasi');

    const message = JSON.stringify({
        event: 'NEW_AUDIO_FOLDER',
        folder: folderName,
        timestamp: new Date().toISOString(),
    });

    channel.publish('audio_events', '', Buffer.from(message));
    console.log(`📤 Event dikirim: ${message}`);
}
