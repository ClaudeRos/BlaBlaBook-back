import { Genre } from '../models/index.js';


export const genreController = {

  async getAllGenres(req, res) {
    try {
      const genres = await Genre.findAll({});

      const totalGenres = await Genre.count();

      res.json({
        genres,
        totalGenres,
    });
    } catch (error) {
      res.status(500).json({ error: 'Cannot get genres' });
    }
  },

  async getGenreById(req, res) {
    try {
      const { id } = req.params;
      if (isNaN(id)) {
        return res.status(400).json({ error: "Invalid ID format" });
      }
      const genre = await Genre.findByPk(id);
      if (!genre) {
        return res.status(404).json({ error: "Genre not found. Please verify the provided ID" });
      }
      res.status(200).json(genre);
    } catch (err) {
      res.status(500).json({ error: "Internal server error" });
    }
  },

  async createGenre(req, res) {
    try {
      const { name } = req.body;
         
      // Validation du champ requis
      if (!name) {
        return res.status(400).json({ 
          message: "Le champ name est requis." 
        });
      }

      if (name.length > 100) {
        return res.status(400).json({ 
          message: "Le champ dépasse la longueur maximale autorisée." 
        });
      }

      // Création du genre littéraire
      const newGenre = await Genre.create({
        name
      });

      return res.status(201).json({
        message: "Genre littéraire créé avec succès.",
        genre: newGenre
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({ 
        error: "Erreur serveur", 
        message: "Le genre littéraire n'a pas pu être créé." 
      });
    }
  },
  
  async updateGenre(req, res) {
    try {
      const { id } = req.params;
      const { name } = req.body;

      // Vérifier que le genre littéraire existe
      const genre = await Genre.findByPk(id);
    
      if (!genre) {
        return res.status(404).json({ 
          message: "Genre littéraire introuvable." 
        });
      }

      // Validation du champ (si fourni)
      if (name && name.length > 100) {
        return res.status(400).json({ 
          message: "Le nom ne peut pas dépasser 100 caractères." 
        });
      }

      // Mise à jour uniquement du champ fourni
      if (name) genre.name = name;

      await genre.save();

      return res.status(200).json({
        message: "Genre littéraire modifié avec succès.",
        genre
      });

    } catch (error) {
      console.error(error);
      return res.status(500).json({ 
        error: "Erreur serveur", 
        message: "Le genre littéraire n'a pas pu être modifié." 
      });
    }
  },
  
  async deleteGenreById(req, res) {
    try {
      const { id } = req.params;
  
      // Vérifier que le genre littéraire existe
      const genre = await Genre.findByPk(id);
      
      if (!genre) {
        return res.status(404).json({ 
          message: "Genre littéraire introuvable." 
        });
      }
  
      // Supprimer le genre littéraire
      await genre.destroy();
  
      return res.status(200).json({
        message: "Genre littéraire supprimé avec succès.",
        deletedGenre: {
          id: genre.id,
          name: genre.name
        }
      });
  
    } catch (error) {
      console.error(error);
      return res.status(500).json({ 
        error: "Erreur serveur", 
        message: "Le genre littéraire n'a pas pu être supprimé." 
      });
    }
  }
};
