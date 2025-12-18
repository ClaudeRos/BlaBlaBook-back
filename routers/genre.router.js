import { Router } from "express";
import { genreController } from "../controllers/index.js";

export const genreRouter = Router();

genreRouter.get('/genres', genreController.getAllGenres);
genreRouter.get('/genre/:id', genreController.getGenreById);
genreRouter.post('/genre', genreController.createGenre);
genreRouter.patch('/genre/:id', genreController.updateGenre);
genreRouter.delete('/genre/:id', genreController.deleteGenreById);