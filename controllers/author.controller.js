import { Sequelize } from 'sequelize';
import { Author } from '../models/index.js';

export const authorController = {

   async getAllAuthors(req, res) {
      try {
         const authors = await Author.findAll({
            order: [
               ['name', 'ASC'],     
               ['firstname', 'ASC'] 
            ]
         });

         const totalAuthors = await Author.count();

         res.json({
            authors,
            totalAuthors,
         });
      } catch (error) {
         res.status(500).json({ error: 'Erreur lors de la récupération des auteurs' });
      }
   },

   async getAuthorById(req, res) {
      try {
         const { id } = req.params;
         if (isNaN(id)) {
            return res.status(400).json({ error: "Invalid ID format" });
         }
         const author = await Author.findByPk(id);
         if (!author) {
            return res.status(404).json({ error: "Author not found. Please verify the provided ID" });
         }
         res.status(200).json(author);
      } catch (err) {
         res.status(500).json({ error: "Internal server error" });
      }
   },

   async createAuthor(req, res) {
      try {
         console.log(req);
         const { name, firstname, bio } = req.body;
         
         // Validation des champs requis
         if (!name || !firstname || !bio) {
            return res.status(400).json({ 
               message: "Les champs name, firstname et bio sont requis." 
            });
         }

         if (name.length > 100 || firstname.length > 100 || bio.length > 500) {
            return res.status(400).json({ 
               message: "Les champs dépassent la longueur maximale autorisée." 
            });
         }

         // Création de l'auteur
         const newAuthor = await Author.create({
            name,
            firstname,
            bio
         });

         return res.status(201).json({
            message: "Auteur créé avec succès.",
            author: newAuthor
         });

      } catch (error) {
         console.error(error);
         return res.status(500).json({ 
            error: "Erreur serveur", 
            message: "L'auteur n'a pas pu être créé." 
         });
      }
   },

   async updateAuthor(req, res) {
      try {
         const { id } = req.params;
         const { name, firstname, bio } = req.body;

         // Vérifier que l'auteur existe
         const author = await Author.findByPk(id);
    
         if (!author) {
            return res.status(404).json({ 
               message: "Auteur introuvable." 
            });
         }

         // Validation des champs (si fournis)
         if (name && name.length > 100) {
            return res.status(400).json({ 
               message: "Le nom ne peut pas dépasser 100 caractères." 
            });
         }

         if (firstname && firstname.length > 100) {
            return res.status(400).json({ 
               message: "Le prénom ne peut pas dépasser 100 caractères." 
            });
         }

         if (bio && bio.length > 500) {
            return res.status(400).json({ 
               message: "La bio ne peut pas dépasser 500 caractères." 
            });
         }

         // Mise à jour uniquement des champs fournis
         if (name) author.name = name;
         if (firstname) author.firstname = firstname;
         if (bio) author.bio = bio;

         await author.save();

         return res.status(200).json({
            message: "Auteur modifié avec succès.",
            author
         });

      } catch (error) {
         console.error(error);
         return res.status(500).json({ 
            error: "Erreur serveur", 
            message: "L'auteur n'a pas pu être modifié." 
         });
      }
   },

   async deleteAuthorById(req, res) {
      try {
         const { id } = req.params;

         // Vérifier que l'auteur existe
         const author = await Author.findByPk(id);
    
         if (!author) {
            return res.status(404).json({ 
               message: "Auteur introuvable." 
            });
         }

         // Supprimer l'auteur
         await author.destroy();

         return res.status(200).json({
            message: "Auteur supprimé avec succès.",
            deletedAuthor: {
               id: author.id,
               name: author.name,
               firstname: author.firstname
            }
         });

      } catch (error) {
         console.error(error);
         return res.status(500).json({ 
            error: "Erreur serveur", 
            message: "L'auteur n'a pas pu être supprimé." 
         });
      }
   }
};