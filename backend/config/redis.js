import Redis from 'ioredis';

const redis = new Redis({
    host: 'localhost',  
    port: 6379,        
    retryStrategy: (times) => {
        
        return Math.min(times * 500, 2000);
    }
});

redis.on('connect', () => {
    console.log('Connected to Redis');
});

redis.on('error', (err) => {
    console.error('❌ Redis Error:', err);
});


export async function getCache(key) {
    try {
        const value = await redis.get(key);
        return value ? JSON.parse(value) : null;
    } catch (error) {
        console.error('Redis get error:', error);
        return null;
    }
}

export async function setCache(key, value, ttlSeconds = 3600) {
    try {
        await redis.setex(key, ttlSeconds, JSON.stringify(value));
    } catch (error) {
        console.error('Redis set error:', error);
    }
}

export default redis;