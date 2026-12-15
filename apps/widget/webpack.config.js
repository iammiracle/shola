const path = require("path");
const webpack = require("webpack");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const bundleOutputDir = "./dist";

module.exports = (env) => {
  const isDevBuild = !(env && env.prod);

  // Build-time default API origin; pages can still override it at runtime
  // (Bargain.init({ apiUrl }), window.BargainConfig.apiUrl, data-api-url).
  const define = new webpack.DefinePlugin({
    __BARGAIN_API_URL__: JSON.stringify(process.env.BARGAIN_API_URL || ""),
  });

  return [
    {
      entry: "./src/index.ts",
      output: {
        filename: "bargain-widget.js",
        path: path.resolve(bundleOutputDir),
      },
      devServer: {
        static: { directory: path.resolve(bundleOutputDir) },
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Cross-Origin-Resource-Policy": "cross-origin",
        },
      },
      plugins: isDevBuild
        ? [
            define,
            new webpack.SourceMapDevToolPlugin(),
            new CopyWebpackPlugin({ patterns: [{ from: "dev/" }] }),
          ]
        : [define],
      optimization: {
        minimize: !isDevBuild,
      },
      mode: isDevBuild ? "development" : "production",
      module: {
        rules: [
          // packs SVG's discovered in url() into bundle
          { test: /\.svg/, use: "svg-url-loader" },
          {
            test: /\.css$/i,
            // PostCSS plugins (tailwind, .my-widget scoping, autoprefixer)
            // live in postcss.config.cjs
            // sourceMap: false keeps the old (css-loader 3) behaviour; newer
            // loaders inline a CSS source map whenever webpack `devtool` is set
            use: [
              "style-loader",
              { loader: "css-loader", options: { sourceMap: false } },
              { loader: "postcss-loader", options: { sourceMap: false } },
            ],
          },
          // use babel-loader for TS and JS modeles,
          // starting v7 Babel babel-loader can transpile TS into JS,
          // so no need for ts-loader
          // note, that in dev we still use tsc for type checking
          {
            test: /\.(js|ts|tsx|jsx)$/,
            exclude: /node_modules/,
            use: [
              {
                loader: "babel-loader",
                options: {
                  presets: [
                    [
                      "@babel/preset-env",
                      {
                        targets: {
                          browsers: ["last 2 versions", "not dead"],
                        },
                      },
                    ],
                    [
                      // enable transpiling ts => js
                      "@babel/preset-typescript",
                      // tell babel to compile JSX using into Preact.
                      // Babel 8 defaults onlyRemoveTypeImports to true; keep
                      // Babel 7 behaviour of eliding type-only `import { X }`
                      { jsxPragma: "h", onlyRemoveTypeImports: false },
                    ],
                  ],
                  plugins: [
                    // Babel 8 removed preset-env's `useBuiltIns`; this injects
                    // core-js@3 polyfills on usage (replaces @babel/polyfill)
                    [
                      "babel-plugin-polyfill-corejs3",
                      {
                        method: "usage-global",
                        version: require("core-js/package.json").version,
                      },
                    ],
                    // transpile JSX/TSX to JS
                    [
                      "@babel/plugin-transform-react-jsx",
                      {
                        // Babel 8 defaults to the automatic runtime; keep classic `h()` calls
                        runtime: "classic",
                        // we use Preact, which has `Preact.h` instead of `React.createElement`
                        pragma: "h",
                        pragmaFrag: "Fragment",
                      },
                    ],
                  ],
                },
              },
            ],
          },
        ],
      },
      resolve: {
        extensions: [".js", ".ts", ".tsx"],
      },
    },
  ];
};
