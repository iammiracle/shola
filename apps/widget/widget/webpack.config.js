const path = require("path");
const webpack = require("webpack");
var copyWebpackPlugin = require("copy-webpack-plugin");
const bundleOutputDir = "./dist";

module.exports = (env) => {
  const isDevBuild = !(env && env.prod);

  return [
    {
      entry: "./src/index.ts",
      output: {
        filename: "bargain-widget.js",
        path: path.resolve(bundleOutputDir),
      },
      devServer: {
        contentBase: bundleOutputDir,
      },
      plugins: isDevBuild
        ? [
            new webpack.SourceMapDevToolPlugin(),
            new copyWebpackPlugin([{ from: "dev/" }]),
          ]
        : [],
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
            use: [
              "style-loader",
              "css-loader",
              "postcss-loader",
              {
                loader: require.resolve("postcss-loader"),
                options: {
                  postcssOptions: {
                    plugins: {
                      "postcss-prefix-selector": {
                        prefix: ".my-widget",
                        transform(
                          prefix,
                          selector,
                          prefixedSelector,
                          filePath,
                          rule
                        ) {
                          if (selector.match(/^(html|body)/)) {
                            return selector.replace(
                              /^([^\s]*)/,
                              `$1 ${prefix}`
                            );
                          }

                          if (filePath.match(/node_modules/)) {
                            return selector; // Do not prefix styles imported from node_modules
                          }

                          const annotation = rule.prev();
                          if (
                            annotation?.type === "comment" &&
                            annotation.text.trim() === "no-prefix"
                          ) {
                            return selector; // Do not prefix style rules that are preceded by: /* no-prefix */
                          }

                          return prefixedSelector;
                        },
                      },
                      autoprefixer: {
                        browsers: ["last 4 versions"],
                      },
                    },
                  },
                },
              },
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
                          browsers: ["IE 11, last 2 versions"],
                        },
                        // makes usage of @babel/polyfill because of IE11
                        // there is at least async functions and for..of
                        useBuiltIns: "usage",
                      },
                    ],
                    [
                      // enable transpiling ts => js
                      "@babel/typescript",
                      // tell babel to compile JSX using into Preact
                      { jsxPragma: "h" },
                    ],
                  ],
                  plugins: [
                    // syntax sugar found in React components
                    "@babel/proposal-class-properties",
                    "@babel/proposal-object-rest-spread",
                    "@babel/plugin-proposal-unicode-sets-regex",
                    "@babel/plugin-transform-unicode-regex",
                    // transpile JSX/TSX to JS
                    [
                      "@babel/plugin-transform-react-jsx",
                      {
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
        extensions: ["*", ".js", ".ts", ".tsx"],
      },
    },
  ];
};
