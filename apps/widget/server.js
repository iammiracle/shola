var express = require("express");
var path = require("path");
var app = express();

// Nothing to show at the root: send visitors to the site when SITE_URL is set.
app.get("/", function (req, res) {
  if (process.env.SITE_URL) return res.redirect(301, process.env.SITE_URL);
  res.type("text/plain").send("Bargain widget server");
});

app.use(
  express.static(path.join(__dirname, "dist"), {
    // The widget is loaded cross-origin from storefronts. Allow CORS and
    // cross-origin embedding for <script crossorigin> / type="module" loaders
    // and pages that send Cross-Origin-Embedder-Policy.
    setHeaders: function (res) {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  })
);

const port = process.env.PORT || 3000;

app.listen(port, function () {
  console.log(`Bargain widget server listening on port ${port}!`);
});
