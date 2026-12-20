const pkg = require("./package.json");
const path = require("node:path");
const libraryName = pkg.name;
const umd = {
  // Keep the published bundle ES5, as it was with the previous toolchain
  target: ["web", "es5"],
  entry: path.join(__dirname, "./src/index.tsx"),
  output: {
    path: path.join(__dirname, "./"),
    filename: "index.js",
    library: libraryName,
    libraryTarget: "umd",
    publicPath: "/dist/",
    umdNamedDefine: true,
    globalObject: "typeof self !== 'undefined' ? self : this"
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx|js|jsx)$/,
        use: ["babel-loader"],
        include: path.resolve(__dirname, "src"),
        exclude: /node_modules/
      }
    ]
  },
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
    alias: {
      react: path.resolve(__dirname, "./node_modules/react"),
      "react-dom": path.resolve(__dirname, "./node_modules/react-dom")
    }
  },
  externals: {
    // Don't bundle react or react-dom
    react: {
      commonjs: "react",
      commonjs2: "react",
      amd: "React",
      root: "React"
    },
    "react-dom": {
      commonjs: "react-dom",
      commonjs2: "react-dom",
      amd: "ReactDOM",
      root: "ReactDOM"
    }
  }
};

// The same build as an ES module, index.mjs, for `import`. React stays
// external. It is imported as a namespace and its default export is used,
// because React before 16.13 is CommonJS only and Node's ES module loader
// cannot find named exports such as useRef in it. environment.module lets
// webpack write import and export statements while the target stays ES5.
const esm = {
  target: umd.target,
  entry: umd.entry,
  module: umd.module,
  resolve: umd.resolve,
  experiments: { outputModule: true },
  output: {
    path: umd.output.path,
    filename: "index.mjs",
    module: true,
    environment: { module: true },
    library: { type: "module" }
  },
  externalsType: "module",
  externals: {
    react: ["react", "default"]
  }
};

module.exports = [umd, esm];
