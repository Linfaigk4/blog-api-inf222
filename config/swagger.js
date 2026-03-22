const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "TAF 1 Blog — API - INF222 by Essengue Biloa Victorien Michel",
      version: "1.0",
      description:
        "API RESTful pour la gestion complete d'un blog.",
      contact: {
        name: "Taf1-INF222: Essenggue Biloa 23u2628 ",
      },
    },
    servers: [
      {
        url: "http://localhost:4000",
        description: "Serveur local de développement et de test",
      },
    ],
  },
  apis: ["./routes/*.js"], //recuperqtion de tout les fichier javascript se trouvqnt dans ls dossier routes pour un scan d'annotations
};

const swaggerSpec = swaggerJsdoc(options);
module.exports = swaggerSpec;
