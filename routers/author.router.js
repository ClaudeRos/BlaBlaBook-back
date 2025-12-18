import { Router } from "express";
import { authorController } from "../controllers/index.js";

export const authorRouter = Router();

authorRouter.get('/authors', authorController.getAllAuthors);
authorRouter.get('/author/:id', authorController.getAuthorById);
authorRouter.post('/author', authorController.createAuthor);
authorRouter.patch('/author/:id', authorController.updateAuthor);
authorRouter.delete('/author/:id', authorController.deleteAuthorById);