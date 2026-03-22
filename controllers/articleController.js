const db = require("../models/articleModel");

// ─── POST /api/articles — creqtion un article ───────────────────────────
exports.createArticle = (req, res) => {
  const { titre, contenu, auteur, categorie, tags } = req.body;

  if (!titre || titre.trim() === "") {
    return res.status(400).json({ error: "Le titre est obligatoire." });
  }
  if (!auteur || auteur.trim() === "") {
    return res.status(400).json({ error: "L'auteur est obligatoire. meme s'il est un fantoma" });
  }
  if (!contenu || contenu.trim() === "") {
    return res.status(400).json({ error: "un article sans contenu n'est que ruine dwe l'ame" });
  }

  db.run(
    "INSERT INTO articles (titre, contenu, auteur, categorie, tags) VALUES (?, ?, ?, ?, ?)",
    [titre.trim(), contenu.trim(), auteur.trim(), categorie || null, tags || null],
    function (err) {
      if (err) return res.status(500).json({ error: "Erreur serveur. ou dans le code ou dans le code " });
      res.status(201).json({ message: "Article créé sans accros.", id: this.lastID });
    }
  );
};

// ─── GET /api/articles pour lire tous les articles  en les filtrant
exports.getAllArticles = (req, res) => {
  const { categorie, auteur, date } = req.query;

  let query = "SELECT * FROM articles WHERE 1=1";
  const params = [];

  if (categorie) {
    query += " AND LOWER(categorie) = LOWER(?)";
    params.push(categorie);
  }
  if (auteur) {
    query += " AND LOWER(auteur) = LOWER(?)";
    params.push(auteur);
  }
  if (date) {
    query += " AND date = ?";
    params.push(date);
  }

  query += " ORDER BY id DESC";

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: "Erreur serveur. ou dans le code" });
    res.status(200).json({ articles: rows });
  });
};

// ─── GET /api/articles/search?query=texte — Rechercher ───────────────
exports.searchArticles = (req, res) => {
  const { query } = req.query;

  if (!query || query.trim() === "") {
    return res.status(400).json({ error: "Le paramètre 'query' est obligatoire. on fait pas magie ici" });
  }

  const term = `%${query.trim()}%`;

  db.all(
    "SELECT * FROM articles WHERE LOWER(titre) LIKE LOWER(?) OR LOWER(contenu) LIKE LOWER(?)",
    [term, term],
    (err, rows) => {
      if (err) return res.status(500).json({ error: "Erreur serveur. ou dans le code" });
      res.status(200).json({ articles: rows, total: rows.length });
    }
  );
};

// ─── GET /api/articles/:id — Lire un article unique ──────────────────
exports.getArticleById = (req, res) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return res.status(400).json({ error: "ID doit être un nombre entier. arrete de me douiller arrete de me douiller" });
  }

  db.get("SELECT * FROM articles WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({ error: "Erreur serveur. ou dans le code" });
    if (!row) return res.status(404).json({ error: `Article ID ${id} introuvable.` });
    res.status(200).json(row);
  });
};

// ─── PUT /api/articles/:id — Modifier un article ─────────────────────
exports.updateArticle = (req, res) => {
  const { id } = req.params;
  const { titre, contenu, categorie, tags } = req.body;

  if (isNaN(id)) {
    return res.status(400).json({ error: "ID doit être un nombre entier. arrete de me douiller" });
  }

  if (titre !== undefined && titre.trim() === "") {
    return res.status(400).json({ error: "Le titre ne peut pas être vide. c'est un artichopping no name" });
  }

  // Vérifier que l'article existe
  db.get("SELECT * FROM articles WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({ error: "Erreur serveur. ou dans le code" });
    if (!row) return res.status(404).json({ error: `Article ID ${id} introuvable. l'as tu vraiment cree?` });

    // Mettre à jour uniquement les champs fournis
    db.run(
      `UPDATE articles SET
        titre     = COALESCE(?, titre),
        contenu   = COALESCE(?, contenu),
        categorie = COALESCE(?, categorie),
        tags      = COALESCE(?, tags)
       WHERE id = ?`,
      [
        titre ? titre.trim() : null,
        contenu !== undefined ? contenu : null,
        categorie !== undefined ? categorie : null,
        tags !== undefined ? tags : null,
        id,
      ],
      (err2) => {
        if (err2) return res.status(500).json({ error: "Erreur serveur. ou dans le code" });

        // Retourner l'article mis à jour
        db.get("SELECT * FROM articles WHERE id = ?", [id], (err3, updated) => {
          if (err3) return res.status(500).json({ error: "Erreur serveur. ou dans le code" });
          res.status(200).json({ message: "Article mis à jour avec succès.", article: updated });
        });
      }
    );
  });
};

// ─── DELETE /api/articles/:id — Supprimer un article ─────────────────
exports.deleteArticle = (req, res) => {
  const { id } = req.params;

  if (isNaN(id)) {
    return res.status(400).json({ error: "ID doit être un nombre entier. arrete de me douiller" });
  }

  db.get("SELECT * FROM articles WHERE id = ?", [id], (err, row) => {
    if (err) return res.status(500).json({ error: "Erreur serveur. ou dans le code" });
    if (!row) return res.status(404).json({ error: `Article ID ${id} introuvable.` });

    db.run("DELETE FROM articles WHERE id = ?", [id], (err2) => {
      if (err2) return res.status(500).json({ error: "Erreur serveur. ou dans le code" });
      res.status(200).json({ message: `Article ID ${id} supprimé avec succès.` });
    });
  });
};