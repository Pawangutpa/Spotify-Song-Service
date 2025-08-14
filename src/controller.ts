import { sql } from "./config/db";
import { Trycatch } from "./TryCatch";
import { redisClient } from "./index.js";

const expire_cache = 3600; 

export const allAlbums = Trycatch(async (req, res) => {
    let albums;

    try {
        if (redisClient.isReady) {
            const cachedAlbums = await redisClient.get("albums");
            if (cachedAlbums) {
                console.log("Cache hit: albums");
                albums = JSON.parse(cachedAlbums);
                return res.status(200).json(albums);
            }
        }
    } catch (error: any) {
        console.error("Redis get error (albums):", error.message);
    }

    console.log("Cache miss: albums");
    albums = await sql`SELECT * FROM albums`;

    try {
        if (redisClient.isReady) {
            await redisClient.set("albums", JSON.stringify(albums), { EX: expire_cache });
        }
    } catch (error: any) {
        console.error("Redis set error (albums):", error.message);
    }

    return res.status(200).json(albums);
});

export const allSongs = Trycatch(async (req, res) => {
    let songs;

    try {
        if (redisClient.isReady) {
            const cachedSongs = await redisClient.get("songs");
            if (cachedSongs) {
                console.log("Cache hit: songs");
                songs = JSON.parse(cachedSongs);
                return res.status(200).json(songs);
            }
        }
    } catch (error: any) {
        console.error("Redis get error (songs):", error.message);
    }

    console.log("Cache miss: songs");
    songs = await sql`SELECT * FROM songs`;

    try {
        if (redisClient.isReady) {
            await redisClient.set("songs", JSON.stringify(songs), { EX: expire_cache });
        }
    } catch (error: any) {
        console.error("Redis set error (songs):", error.message);
    }

    return res.status(200).json(songs);
});

export const allSongOfAlbum = Trycatch(async (req, res) => {
    const albumid = req.params.id;
    const cacheKey = `album:${albumid}:songs`;

    try {
        if (redisClient.isReady) {
            const cachedData = await redisClient.get(cacheKey);
            if (cachedData) {
                console.log(`Cache hit: songs of album ${albumid}`);
                const response = JSON.parse(cachedData);
                return res.status(200).json(response);
            }
        }
    } catch (error: any) {
        console.error(`Redis get error (album:${albumid}):`, error.message);
    }

    console.log(`Cache miss: songs of album ${albumid}`);
    const album = await sql`SELECT * FROM albums WHERE id = ${albumid}`;
    if (album.length === 0) {
        return res.status(404).json({
            success: false,
            message: "No such album",
        });
    }

    const songofalbum = await sql`SELECT * FROM songs WHERE album_id = ${albumid}`;
    const response = { album: album[0], songs: songofalbum };

    try {
        if (redisClient.isReady) {
            await redisClient.set(cacheKey, JSON.stringify(response), { EX: expire_cache });
        }
    } catch (error: any) {
        console.error(`Redis set error (album:${albumid}):`, error.message);
    }

    return res.status(200).json(response);
});

export const getSingleSong = Trycatch(async (req, res) => {
    const { id } = req.params;
    const cacheKey = `song:${id}`;

    try {
        if (redisClient.isReady) {
            const cachedSong = await redisClient.get(cacheKey);
            if (cachedSong) {
                console.log(`Cache hit: song ${id}`);
                const song = JSON.parse(cachedSong);
                return res.status(200).json(song);
            }
        }
    } catch (error: any) {
        console.error(`Redis get error (song:${id}):`, error.message);
    }

    console.log(`Cache miss: song ${id}`);
    const song = await sql`SELECT * FROM songs WHERE id = ${id}`;
    if (song.length === 0) {
        return res.status(404).json({
            success: false,
            message: "Song not found",
        });
    }

    try {
        if (redisClient.isReady) {
            await redisClient.set(cacheKey, JSON.stringify(song[0]), { EX: expire_cache });
        }
    } catch (error: any) {
        console.error(`Redis set error (song:${id}):`, error.message);
    }

    return res.status(200).json(song[0]);
});
