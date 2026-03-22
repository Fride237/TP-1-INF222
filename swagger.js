const swaggerUi = require('swagger-ui-express');
const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API Blog - INF222',
      version: '1.0.0',
      description: 'API backend pour la gestion des articles d\'un blog simple. Développée dans le cadre du TAF1 de l\'UE INF222.',
      contact: {
        name: 'Etudiant INF222'
      }
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Serveur local'
      }
    ]
  },
  apis: ['./routes/*.js']
};

const specs = swaggerJSDoc(options);

module.exports = { swaggerUi, specs };
