import { mongoose } from "mongoose";

//<---------------Questions---------------------->
const questionsSchema = new mongoose.Schema ({
    qid: { type: String, required: true },
    question: { type: String, required: true }, 
    answer:{ type: String, required: true },
});

const QnA = mongoose.model("QnA", questionsSchema);

//<-----------------Products------------------------->
const productSchema = new mongoose.Schema({
    productid: { type: String, required: true },
    category: { type: String, required: true },
    productname: { type: String, required: true },
    price: { type: Number, required: true },
    description: { type: String },
    barcode: { type: String, required: true,},
});

const Product_model = mongoose.model("Product_model", productSchema);

//<---------------ShopLocation----------------------------->
const shoplocationSchema = new mongoose.Schema({
    shopid: { type: Number, match: /.^\d{4}$/, required: true },
    storename: { type: String, required: true },
    address: { type: String, required: true },
    latlnt: { type: String, match: /\b-?\d*\.\d+\b/, required: true },
    operationtime: { type: String, required: true },
    phone: { type: String, length: 8, required: true }
 });
 
 const Shoplocations = mongoose.model("Shoplocations", shoplocationSchema) ;
 

export { QnA, Product_model, Shoplocations }