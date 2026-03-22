const db = require('../models/db');

// ========== CRÉER UN ARTICLE ==========
exports.createArticle = (req, res) => {
  try {
    const { titre, contenu, auteur, date, categorie, tags } = req.body;

    // Validation des champs obligatoires
    if (!titre || !contenu || !auteur || !date || !categorie) {
      return res.status(400).json({
        success: false,
        message: 'Champs obligatoires manquants. Veuillez fournir : titre, contenu, auteur, date, categorie'
      });
    }

    // Validation du format de la date (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'Format de date invalide. Utilisez le format YYYY-MM-DD'
      });
    }

    const stmt = db.prepare(`
      INSERT INTO articles (titre, contenu, auteur, date, categorie, tags)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    const tagsStr = JSON.stringify(tags || []);
    const result = stmt.run(titre, contenu, auteur, date, categorie, tagsStr);

    res.status(201).json({
      success: true,
      message: 'Article créé avec succès',
      id: result.lastInsertRowid
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: err.message
    });
  }
};

// ========== LIRE TOUS LES ARTICLES ==========
exports.getAllArticles = (req, res) => {
  try {
    const { categorie, auteur, date } = req.query;

    let sql = 'SELECT * FROM articles WHERE 1=1';
    const params = [];

    if (categorie) {
      sql += ' AND categorie = ?';
      params.push(categorie);
    }
    if (auteur) {
      sql += ' AND auteur = ?';
      params.push(auteur);
    }
    if (date) {
      sql += ' AND date = ?';
      params.push(date);
    }

    sql += ' ORDER BY id DESC';

    const stmt = db.prepare(sql);
    const articles = stmt.all(...params);

    // Parser les tags de chaque article
    articles.forEach(article => {
      try {
        article.tags = JSON.parse(article.tags);
      } catch (e) {
        article.tags = [];
      }
    });

    res.status(200).json({
      success: true,
      count: articles.length,
      articles: articles
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: err.message
    });
  }
};

// ========== LIRE UN ARTICLE PAR ID ==========
exports.getArticleById = (req, res) => {
  try {
    const { id } = req.params;

    const stmt = db.prepare('SELECT * FROM articles WHERE id = ?');
    const article = stmt.get(id);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé'
      });
    }

    try {
      article.tags = JSON.parse(article.tags);
    } catch (e) {
      article.tags = [];
    }

    res.status(200).json({
      success: true,
      article: article
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: err.message
    });
  }
};

// ========== MODIFIER UN ARTICLE ==========
exports.updateArticle = (req, res) => {
  try {
    const { id } = req.params;
    const { titre, contenu, auteur, date, categorie, tags } = req.body;

    // Vérifier que l'article existe
    const checkStmt = db.prepare('SELECT * FROM articles WHERE id = ?');
    const existing = checkStmt.get(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé'
      });
    }

    // Utiliser les valeurs existantes si non fournies
    const newTitre = titre || existing.titre;
    const newContenu = contenu || existing.contenu;
    const newAuteur = auteur || existing.auteur;
    const newDate = date || existing.date;
    const newCategorie = categorie || existing.categorie;
    const newTags = tags ? JSON.stringify(tags) : existing.tags;

    const stmt = db.prepare(`
      UPDATE articles
      SET titre = ?, contenu = ?, auteur = ?, date = ?, categorie = ?, tags = ?
      WHERE id = ?
    `);

    stmt.run(newTitre, newContenu, newAuteur, newDate, newCategorie, newTags, id);

    res.status(200).json({
      success: true,
      message: 'Article mis à jour avec succès'
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: err.message
    });
  }
};

// ========== SUPPRIMER UN ARTICLE ==========
exports.deleteArticle = (req, res) => {
  try {
    const { id } = req.params;

    // Vérifier que l'article existe
    const checkStmt = db.prepare('SELECT * FROM articles WHERE id = ?');
    const existing = checkStmt.get(id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Article non trouvé'
      });
    }

    const stmt = db.prepare('DELETE FROM articles WHERE id = ?');
    stmt.run(id);

    res.status(200).json({
      success: true,
      message: 'Article supprimé avec succès'
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: err.message
    });
  }
};

// ========== RECHERCHER DES ARTICLES ==========
exports.searchArticles = (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: 'Le paramètre de recherche "query" est requis'
      });
    }

    const searchTerm = `%${query}%`;

    const stmt = db.prepare(`
      SELECT * FROM articles
      WHERE titre LIKE ? OR contenu LIKE ?
      ORDER BY id DESC
    `);

    const articles = stmt.all(searchTerm, searchTerm);

    articles.forEach(article => {
      try {
        article.tags = JSON.parse(article.tags);
      } catch (e) {
        article.tags = [];
      }
    });

    res.status(200).json({
      success: true,
      count: articles.length,
      articles: articles
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Erreur serveur',
      error: err.message
    });
  }
};
