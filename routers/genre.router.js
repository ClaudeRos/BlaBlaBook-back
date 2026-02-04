import { Router } from "express";
import { genreController } from "../controllers/index.js";
import { authenticate } from "../middlewares/authentification.middleware.js";
import { authorize } from "../middlewares/isAdmin.middleware.js";

export const genreRouter = Router();

genreRouter.get('/genres', genreController.getAllGenres);
genreRouter.get('/genre/:id', genreController.getGenreById);
genreRouter.post('/genre', authenticate, authorize('admin'), genreController.createGenre);
genreRouter.patch('/genre/:id', authenticate, authorize('admin'), genreController.updateGenre);
genreRouter.delete('/genre/:id', authenticate, authorize('admin'), genreController.deleteGenreById);