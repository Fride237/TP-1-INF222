const express = require('express');
const cors = require('cors');
const articleRoutes = require('./routes/articleRoutes');
const { swaggerUi, specs } = require('./swagger/swagger');

const app = express();
const PORT = 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes de l'API
app.use('/api/articles', articleRoutes);

// Documentation Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));

// Route d'accueil
app.get('/', (req, res) => {
  res.json({
    message: 'Bienvenue sur l\'API Blog - INF222',
    documentation: 'http://localhost:3000/api-docs',
    endpoints: {
      'GET /api/articles': 'Liste de tous les articles',
      'GET /api/articles/:id': 'Détails d\'un article',
      'POST /api/articles': 'Créer un article',
      'PUT /api/articles/:id': 'Modifier un article',
      'DELETE /api/articles/:id': 'Supprimer un article',
      'GET /api/articles/search?query=texte': 'Rechercher des articles'
    }
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log('===========================================');
  console.log('   API Blog - INF222 démarrée avec succès');
  console.log('===========================================');
  console.log(`Serveur      : http://localhost:${PORT}`);
  console.log(`Swagger UI   : http://localhost:${PORT}/api-docs`);
  console.log(`Articles API : http://localhost:${PORT}/api/articles`);
  console.log('===========================================');
});
