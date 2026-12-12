module.exports = (api) => {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    // Inlines drizzle-kit's .sql migrations as strings, for Metro and Jest alike.
    // Babel caches by importer, so after editing a .sql file restart Metro with --clear.
    plugins: [["inline-import", { extensions: [".sql"] }]],
  };
};
