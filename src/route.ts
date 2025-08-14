import express from 'express';
import { allAlbums, allSongOfAlbum, allSongs, getSingleSong } from './controller.js';
const router=express.Router();

router.get("/album/all",allAlbums);
router.get("/song/all",allSongs);
router.get("/album/:id",allSongOfAlbum);
router.get("/song/:id",getSingleSong);

export default router;