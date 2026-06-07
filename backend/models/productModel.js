const productSchema = new mongoose.Schema({})

const productModel = mongoose.model("Product", productSchema);

export default productModel;