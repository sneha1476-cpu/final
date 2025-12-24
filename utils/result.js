exports.createResult = (err, data) => {
  if (err) return { success: false, error: err };
  return { success: true, data };
};
