const storeSchema = new mongoose.Schema({
  // ==================================================
  // STORE INFORMATION
  // Store identity and display information
  // Example: store name, description, logo
  // ==================================================

  // ==================================================
  // VENDOR ASSOCIATION
  // Reference to the vendor who owns this store
  // One vendor can own one store
  // ==================================================

  // ==================================================
  // CONTACT INFORMATION
  // Store email, phone and communication details
  // ==================================================

  // ==================================================
  // ADDRESS INFORMATION
  // Physical/business address of the store
  // ==================================================

  // ==================================================
  // STORE SETTINGS & CONFIGURATIONS
  // Store preferences and operational settings
  // Example: currency, language, notifications,
  // tax settings, shipping settings
  // ==================================================

  // ==================================================
  // STORE STATUS
  // Active, inactive, suspended, etc.
  // ==================================================
});
const storeModel = mongoose.model("Store", storeSchema);

export default storeModel;
