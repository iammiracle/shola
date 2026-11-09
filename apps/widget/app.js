var express = require("express");
var path = require("path");
var app = express();

// Nothing to show at the root: send visitors to the marketing site
// (same as the old Shola widget's Vercel redirect).
app.get("/", function (req, res) {
  res.redirect(301, "https://trybargain.co");
});

app.use(
  express.static(path.join(__dirname, "public"), {
    // The widget is loaded cross-origin from storefronts. Allow CORS so it
    // also works with <script crossorigin> / type="module" loaders.
    setHeaders: function (res) {
      res.setHeader("Access-Control-Allow-Origin", "*");
    },
  })
);

const port = process.env.PORT || 3000;

app.listen(port, function () {
  console.log(`Bargain widget server listening on port ${port}!`);
});
