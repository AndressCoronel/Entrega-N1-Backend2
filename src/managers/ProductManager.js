const ProductModel = require('../models/products.model');

class ProductManager {
    async getProducts() {
        try {
            return await ProductModel.find().lean();
        } catch (error) {
            console.error(`Error al obtener productos: ${error.message}`);
            return [];
        }
    }

    async addProduct(product) {
        try {
            if (!product.title || !product.description || !product.price || !product.code || !product.stock || !product.category) {
                return "Todos los campos son obligatorios";
            }
            const exists = await ProductModel.findOne({ code: product.code });
            if (exists) {
                return "El código del producto ya existe";
            }

            const newProduct = await ProductModel.create({
                status: product.status !== undefined ? product.status : true,
                ...product
            });
            return newProduct.toObject();
        } catch (error) {
            return error.message;
        }
    }

    async getProductById(id) {
        try {
            return await ProductModel.findById(id).lean();
        } catch (error) {
            return null;
        }
    }

    async updateProduct(id, updates) {
        try {
            const { _id, id: _, ...restUpdates } = updates;
            return await ProductModel.findByIdAndUpdate(id, restUpdates, { new: true }).lean();
        } catch (error) {
            return null;
        }
    }

    async deleteProduct(id) {
        try {
            return await ProductModel.findByIdAndDelete(id).lean();
        } catch (error) {
            return null;
        }
    }
}

module.exports = ProductManager;
