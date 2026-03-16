const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
const MiniCssExtractPlugin = require("mini-css-extract-plugin");

module.exports = (env, argv) => {
  const isDev = argv.mode === "development";

  return {
    entry: "./src/index.tsx",
    output: {
      path: path.resolve(__dirname, "dist"),
      filename: "[name].[contenthash].js",
      publicPath: "http://localhost:3001/",
      clean: true,
    },
    resolve: {
      extensions: [".ts", ".tsx", ".js", ".jsx"],
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: "ts-loader",
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: [
            isDev ? "style-loader" : MiniCssExtractPlugin.loader,
            "css-loader",
            "postcss-loader",
          ],
        },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name: "remoteGithub",
        filename: "remoteEntry.js",
        exposes: {
          "./GitHubExplorer": "./src/GitHubExplorer",
        },
        shared: {
          react: { singleton: true, requiredVersion: "^18.2.0", eager: false },
          "react-dom": { singleton: true, requiredVersion: "^18.2.0", eager: false },
          "lucide-react": { singleton: true, requiredVersion: "^0.344.0" },
        },
      }),
      new HtmlWebpackPlugin({
        template: "./public/index.html",
      }),
      ...(isDev ? [] : [new MiniCssExtractPlugin()]),
    ],
    devServer: {
      port: 3001,
      historyApiFallback: true,
      hot: true,
      headers: {
        "Access-Control-Allow-Origin": "*",
      },
    },
  };
};
