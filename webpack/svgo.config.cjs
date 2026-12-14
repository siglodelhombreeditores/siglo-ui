module.exports = {
  multipass: true,
  floatPrecision: 2,
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          removeHiddenElems: false,
          cleanupIds: false
        }
      }
    },
    // remove useless metadata
    "removeDimensions",
    // collapse groups where safe
    "collapseGroups",
    // reduce path complexity
    "convertPathData"
  ]
};
