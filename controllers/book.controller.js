import { Book, Author, Genre } from "../models/index.js";
import { Sequelize, Op } from "sequelize";
import fs from 'fs/promises';
import path from 'path';

export const bookController = {
  async getRandomBooks(req, res) {
    try {
      const books = await Book.findAll({
        order: Sequelize.literal("RANDOM()"),
        limit: 10,
        include: [
          { model: Author, as: "authors", through: { attributes: [] } },
          { model: Genre, as: "genres", through: { attributes: [] } },
        ],
      });
      res.json(books);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Erreur lors de la récupération des livres" });
    }
  },

  async getAllBooks(req, res) {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const offset = (page - 1) * limit;

    try {
      const books = await Book.findAll({
        include: [
          { model: Author, as: "authors", through: { attributes: [] } },
          { model: Genre, as: "genres", through: { attributes: [] } },
        ],
        order: [["release_date", "DESC"]],
        limit,
        offset,
      });

      const totalBooks = await Book.count();
      const totalPages = Math.ceil(totalBooks / limit);

      res.json({
        page,
        totalPages,
        totalBooks,
        books,
      });

    } catch (error) {
      res
        .status(500)
        .json({ error: "Erreur lors de la récupération des livres" });
    }
  },

  async getBookById(req, res) {
    try {
      const book = await Book.findByPk(req.params.id, {
        include: [
          { model: Author, as: "authors", through: { attributes: [] } },
          { model: Genre, as: "genres", through: { attributes: [] } },
        ],
      });
      // Inclure les auteurs et genres associés include: [Author, Genre]
      if (!book) return res.status(404).json({ error: "Livre non trouvé" });
      res.json(book);
    } catch (error) {
      res.status(500).json({ error: "Erreur serveur" });
    }
  },

  async uploadCover(req, res) {
    try {
      const book = await Book.findByPk(req.params.id);
      if (!book) {
        return res.status(404).json({ error: "Book not found" });
      }
      book.cover = `${req.protocol}://${req.get("host")}/uploads/books/images/${
        req.file.filename
      }`;
      await book.save();

      res.status(200).json({
        message: "Cover image uploaded successfully",
        cover_url: book.cover,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Internal server error" });
    }
  },

  async searchBooks(req, res) {
    try {
      const { q, type } = req.query;

      if (!q || q.trim().length < 2) {
        return res.json([]);
      }

      const searchTerm = q.trim();
      const words = searchTerm.split(/\s+/);

      let results = [];

      if (!type || type === "title") {
        // Recherche dans les titres
        results = [...results, ...(await Book.findAll({
          where: {
            [Op.or]: [
              { title: { [Op.iLike]: `%${searchTerm}%` } }
            ]
          },
          include: [{ model: Author, as: "authors" }, { model: Genre, as: "genres" }],
          limit: 10
        }))];
      }

      if (!type || type === "author") {
        // Recherche par auteur
        results = [...results, ...(await Book.findAll({
          include: [
            {
              model: Author,
              as: "authors",
              where: {
                [Op.and]: words.map(word => ({
                  [Op.or]: [
                    { firstname: { [Op.iLike]: `%${word}%` } },
                    { name: { [Op.iLike]: `%${word}%` } }
                  ]
                }))
              }
            },
            { model: Genre, as: "genres" }
          ],
          limit: 10
        }))];
      }

      if (!type || type === "genre") {
        // Recherche par genre
        results = [...results, ...(await Book.findAll({
          include: [
            { model: Author, as: "authors" },
            {
              model: Genre,
              as: "genres",
              where: { name: { [Op.iLike]: `%${searchTerm}%` } }
            }
          ],
          limit: 10
        }))];
      }

      // Dédupliquer
      const uniqueBooks = results.reduce((acc, book) => {
        if (!acc.find(b => b.id === book.id)) acc.push(book);
        return acc;
      }, []);

      res.json(uniqueBooks.slice(0, 10));
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Erreur recherche" });
    }
  },

  async deleteBookById(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ message: "L'id est requis." });
      }
      
      // Récupérer le livre avant suppression
      const book = await Book.findByPk(id);
      if (!book) {
        return res.status(404).json({ message: "Livre non trouvé." });
      }
      console.log('La route pour delete est bien appelée !')
      
      // Supprimer le fichier cover
      if (book.cover) {
        // Extraire le chemin du fichier (enlever le /uploads/ du début)
        const filePath = book.cover.replace('/uploads/', '');
        try {
          await fs.unlink(path.join('uploads', filePath));
        } catch (fileError) {
          console.warn('Erreur lors de la suppression du fichier:', fileError);
        }
      }      
   
      // Supprimer le livre
      await book.destroy();    
        
      return res.status(200).json({
        message: "Livre supprimé du catalogue avec succès."
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({ 
      error: "Erreur serveur", 
      message: "Le livre n'a pas pu être supprimé." 
      });
    }
  },

  async createBook(req, res) {
    try {
      const { title, release_date, synopsis, genre_ids, author_ids } = req.body;
      
        // Le fichier uploadé est dans req.file grâce au middleware
        if (!req.file) {
            return res.status(400).json({ 
                message: "La cover est requise." 
              });
            }
          
          // Validation des champs requis
          if (!title || !synopsis) {
            return res.status(400).json({ 
              message: "Les champs title et synopsis sont requis." 
            });
          }

      // Parse les IDs (envoyés en tant que strings depuis FormData)
      const parsedGenreIds = JSON.parse(genre_ids || '[]');
      const parsedAuthorIds = JSON.parse(author_ids || '[]');

      if (!parsedAuthorIds || parsedAuthorIds.length === 0) {
        return res.status(400).json({ 
          message: "Au moins un auteur est requis." 
        });
      }

      if (!parsedGenreIds || parsedGenreIds.length === 0) {
        return res.status(400).json({ 
          message: "Au moins un genre est requis." 
        });
      }

      // Création du livre avec le chemin relatif de la cover
      const newBook = await Book.create({
        title,
        release_date: release_date || null,
        cover: `/uploads/books/images/${req.file.filename}`, // Chemin complet
        synopsis
      });
      console.log(newBook);

      // Association des genres et auteurs
      await newBook.setGenres(parsedGenreIds);
      await newBook.setAuthors(parsedAuthorIds);

      // Récupération du livre avec ses relations
      const bookWithRelations = await Book.findByPk(newBook.id, {
        include: [
          { association: 'genres' },
          { association: 'authors' }
        ]
      });

      return res.status(201).json({
        message: "Livre créé avec succès.",
        book: bookWithRelations
      });

    } catch (error) {
      console.error(error);
      
      // Supprimer le fichier uploadé en cas d'erreur
      if (req.file) {
        const fs = require('fs');
        fs.unlink(req.file.path, (err) => {
          if (err) console.error('Erreur suppression fichier:', err);
        });
      }

      return res.status(500).json({ 
        error: "Erreur serveur", 
        message: "Le livre n'a pas pu être créé." 
      });
    }
  },

  async updateBook(req, res) {
    try {
      const { id } = req.params;
      const { title, synopsis, release_date, genre_ids, author_ids } = req.body;
      console.log(req.body);
      

      const book = await Book.findByPk(id);
      if (!book) {
        return res.status(404).json({ message: "Livre introuvable" });
      }

      // Mise à jour des champs fournis uniquement
      if (title) book.title = title;
      if (synopsis) book.synopsis = synopsis;
      if (release_date) book.release_date = release_date;

      // Gestion de la nouvelle cover (optionnelle)
      if (req.file) {
        // Supprimer l'ancienne cover si elle existe
        if (book.cover) {
          const filePath = book.cover.replace('/uploads/', '');
          try {
            await fs.unlink(path.join('uploads', filePath));
          } catch (err) {
            console.warn('Erreur suppression ancienne cover:', err);
          }
        }
        book.cover = `/uploads/books/images/${req.file.filename}`;
      }

      await book.save();

      // Mise à jour des relations (si fournies)
      if (genre_ids) {
        const parsedGenreIds = JSON.parse(genre_ids);
        await book.setGenres(parsedGenreIds);
      }

      if (author_ids) {
        const parsedAuthorIds = JSON.parse(author_ids);
        console.log(author_ids);
        
        await book.setAuthors(parsedAuthorIds);
      }

      // Récupérer le livre mis à jour avec relations
      const updatedBook = await Book.findByPk(id, {
        include: ['genres', 'authors']
      });

      return res.status(200).json({
        message: "Livre modifié avec succès",
        book: updatedBook
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({ 
        error: "Erreur serveur", 
        message: "Le livre n'a pas pu être modifié" 
      });
    }
  }
};
