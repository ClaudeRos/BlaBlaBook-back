import { Router } from "express";
import { bookController } from '../controllers/index.js';
import upload from "../middlewares/uploadCover.middleware.js";

export const bookRouter = Router();

bookRouter.get('/', bookController.getRandomBooks);
bookRouter.get('/catalog', bookController.getAllBooks);
bookRouter.get('/book/:id', bookController.getBookById);
bookRouter.get('/search', bookController.searchBooks);
bookRouter.post('/books/:id/cover', upload.single('cover'), bookController.uploadCover);
bookRouter.delete('/book/:id', bookController.deleteBookById);
bookRouter.post('/book', upload.single('cover'), bookController.createBook);
bookRouter.patch('/book/:id', upload.single('cover'), bookController.updateBook);