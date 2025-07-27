import express from "express";
import { Product_model } from "../mongodb_model/allSchema.js";
import { authorize } from "../user-login.js";

const productrouter = express.Router();

//<-----------------------GET Product----------------------->

productrouter.post("/addproduct", authorize, async(req, res) =>{
    try{
        const product = new Product_model(req.body);
        await product.save();
        res.status(201).send(product);
    }catch(error){
        console.error(error);
        res.status(400).send(error);
    }
});

productrouter.get("/getproducts", async(req, res) =>{
    try{
        const product = await Product_model.find();
        res.send(product);
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});

productrouter.get("/products/:id", async(req, res) =>{
    try{
        const product = await Product_model.findById(req.params.id);
        if (!product){
            return res.status(404).send(`Product ID ${req.params.id} Not Found.`);
        }else{
            res.send(product);
        } 
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});

productrouter.get("/product/:barcode", async(req,res) =>{
    try{
        const barcode = req.params.barcode;
        const product = await Product_model.findOne({barcode:barcode});
        if (!product){
            return res.status(404).send(`Cannot found product with barcode: "${barcode}".`);
        }else{
            res.send(product);
        }
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});

productrouter.get("/products/search/:keyword", async(req,res) =>{
    try{
        const keyword = req.params.keyword;
        const product = await Product_model.find({
                productname: { $regex: keyword, $options: "i"},
        });
        if (product.length === 0){
            return res.status(404).send(`Cannot found productname with keyword: "${keyword}".`);
        }else{
            res.send(product);
        }
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});

productrouter.get("/products/refinesearch/:keyword/:price1/:price2", async (req, res) => {
    try {
        const keyword = req.params.keyword;
        const firstprice = parseFloat(req.params.price1);
        const secondprice = parseFloat(req.params.price2);

        if (isNaN(firstprice) || isNaN(secondprice)) {
            return res.status(400).send("Invalid price range.");
        }

        const minPriceDoc = await Product_model.findOne().sort({ price: 1 }).select("price");
        const maxPriceDoc = await Product_model.findOne().sort({ price: -1 }).select("price");

        if (!minPriceDoc || !maxPriceDoc) {
            return res.status(500).send("Unable to determine price range.");
        }

        const minPrice = minPriceDoc.price;
        const maxPrice = maxPriceDoc.price;

        if (firstprice < minPrice || secondprice > maxPrice) {
            return res.status(400).send(`The lowest product price is $${minPrice} 
                and the highest product price is $${maxPrice}. Please enter a valid price range.`);
        }

        const products = await Product_model.find({
            productname: { $regex: keyword, $options: "i" },
            price: { $gte: firstprice, $lte: secondprice }
        });

        if (products.length === 0) {
            return res.status(404).send(`Cannot find products with name: "${keyword}" 
                in the price range $${firstprice} - $${secondprice}.`);
        }

        res.status(200).send(products);
    } catch (error) {
        console.error(error);
        res.status(500).send("Internal Server Error");
    }
});


//<------------------------------PUT & DELETE------------------------------------------>

productrouter.put("/editproduct/:id", authorize, async(req, res) =>{
    try{
        const product = await Product_model.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if( !product){
            return res.status(404).send(`Cannot edit product by id: ${req.params.id}.`);
        }else if ( product != -1 ){
            res.send(product);
        }
    }catch(error){
        console.error(error);
        res.status(400).send(error);
    }
});

productrouter.delete("/delproduct/:id", authorize, async(req,res) =>{
    try{
        const product = await Product_model.findByIdAndDelete(req.params.id);
        if( !product){
            return res.status(404).send(`Cannot delete product by id: ${req.params.id}.`);
        }else if ( product != -1 ){
        res.send(product);
        }
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});

export default productrouter;