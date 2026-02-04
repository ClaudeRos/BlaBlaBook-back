import { Router } from "express";
import { bookController } from '../controllers/index.js';
import { authenticate } from "../middlewares/authentification.middleware.js";
import { authorize } from "../middlewares/isAdmin.middleware.js";
import upload from "../middlewares/uploadCover.middleware.js";

export const bookRouter = Router();

bookRouter.get('/', bookController.getRandomBooks);
bookRouter.get('/catalog', bookController.getAllBooks);
bookRouter.get('/book/:id', bookController.getBookById);
bookRouter.get('/search', bookController.searchBooks);
bookRouter.post('/books/:id/cover', authenticate, authorize('admin'), upload.single('cover'), bookController.uploadCover);
bookRouter.delete('/book/:id', authenticate, authorize('admin'), bookController.deleteBookById);
bookRouter.post('/book', authenticate, authorize('admin'), upload.single('cover'), bookController.createBook);
bookRouter.patch('/book/:id', authenticate, authorize('admin'), upload.single('cover'), bookController.updateBook);