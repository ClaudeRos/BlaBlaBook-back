import { Router } from "express";
import { authorController } from "../controllers/index.js";
import { authenticate } from "../middlewares/authentification.middleware.js";
import { authorize } from "../middlewares/isAdmin.middleware.js";

export const authorRouter = Router();

authorRouter.get('/authors', authorController.getAllAuthors);
authorRouter.get('/author/:id', authorController.getAuthorById);
authorRouter.post('/author', authenticate, authorize('admin'), authorController.createAuthor);
authorRouter.patch('/author/:id', authenticate, authorize('admin'), authorController.updateAuthor);
authorRouter.delete('/author/:id', authenticate, authorize('admin'), authorController.deleteAuthorById);