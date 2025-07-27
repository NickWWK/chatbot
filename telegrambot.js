import TelegramBot from "node-telegram-bot-api";
import { getProducts } from "./fetch_opendata.js";
import { getShops } from "./fetch_opendata.js";
import { getQuestions } from "./fetch_opendata.js";
import axios from "axios";

console.log("Telegram Bot Server starts...");
let token = "6569728693:AAFgfA78Zf_8Dp0Mc8DD0y6R8I-Hg5y9k1s";
let bot = new TelegramBot(token, { polling: true });

function productinfo(product, bot, fromId, resp) {
    product.forEach((item) => {
        resp += `ProductID: ${item.productid}\n`;
        resp += `Category: ${item.category}\n`;
        resp += `Product Name: ${item.productname}\n`;
        resp += `Price: ${item.price}\n`;
        resp += `Description: ${item.description}\n`;
        resp += `Barcode: ${item.barcode}\n`;
        console.log(resp);
        bot.sendMessage(fromId, resp);
        resp = "";
    });
}

function shopinfo(shop, bot, fromId, resp) {
    shop.forEach((item) => {
        resp += `ShopID: ${item.shopid}\n`;
        resp += `Storename: ${item.storename}\n`;
        resp += `Address: ${item.address}\n`;
        resp += `Latitude & Longitude: ${item.latlnt}\n`;
        resp += `Operation Time: ${item.operationtime}\n`;
        resp += `Phone: ${item.phone}\n`;
        console.log(resp);
        bot.sendMessage(fromId, resp);
        resp = "";
    });
}

function QnA(question, bot, fromId, resp) {
    question.forEach((item) => {
        resp += `QuestionID: ${item.qid}\n`;
        resp += `Question: ${item.question}\n`;
        resp += `Answer: ${item.answer}\n`;
        console.log(resp);
        bot.sendMessage(fromId, resp);
        resp = "";
    });
}

function searchByProductKeyword(productkeyword, bot, fromId, resp) { 

    productkeyword.forEach((item) => {
        resp += `ProductID: ${item.productid}\n`;
        resp += `Category: ${item.category}\n`;
        resp += `Product Name: ${item.productname}\n`;
        resp += `Price: ${item.price}\n`;
        resp += `Description: ${item.description}\n`;
        resp += `Barcode: ${item.barcode}\n`;
        console.log(resp);
        bot.sendMessage(fromId, resp);
        resp = "";
    });
}

function searchByProductKeywordnPriceRange(advancedSearch, bot, fromId, resp) { 

    advancedSearch.forEach((item) => {
        resp += `ProductID: ${item.productid}\n`;
        resp += `Category: ${item.category}\n`;
        resp += `Product Name: ${item.productname}\n`;
        resp += `Price: ${item.price}\n`;
        resp += `Description: ${item.description}\n`;
        resp += `Barcode: ${item.barcode}\n`;
        console.log(resp);
        bot.sendMessage(fromId, resp);
        resp = "";
    });
}

function searchByBarcode(barcode, bot, fromId, resp) { 

    //console.log(barcode);

    // barcode.forEach((item) => {
        resp += `ProductID: ${barcode.productid}\n`;
        resp += `Category: ${barcode.category}\n`;
        resp += `Product Name: ${barcode.productname}\n`;
        resp += `Price: ${barcode.price}\n`;
        resp += `Description: ${barcode.description}\n`;
        resp += `Barcode: ${barcode.barcode}\n`;
        console.log(resp);
        bot.sendMessage(fromId, resp);
        resp = "";
    // });
}

function searchByQnAkeyword(QnAkeyword, bot, fromId, resp) { 

    QnAkeyword.forEach((item) => {
        resp += `QuestionID: ${item.qid}\n`;
        resp += `Question: ${item.question}\n`;
        resp += `Answer: ${item.answer}\n`;
        console.log(resp);
        bot.sendMessage(fromId, resp);
        resp = "";
    });
}


bot.onText(/\/start/, function (msg) {
    let chatId = msg.chat.id;
    let resp = "Welcome to Super Junior Market's Chatbot.\nYou can access the information of our stores from the following commands.\nYou can type /getProducts to get all products' info\n or /advancedSearch productname-thelowestprice-thehighestprice to search a product by its keyword and the price range you enter. Wish you enjoy this amazing shopping experience here!";
    bot.sendMessage(chatId, resp);
});

bot.onText(/\/productkeyword (.+)/, async function (msg, match) {

    try {
        let fromId = msg.from.id;
        let resp = "";
        let searchproductkeyword = match[1];
        //console.log(searchbarcode);
        let productkeywordurl = `http://localhost:3000/products/search/${searchproductkeyword}`;
        let productkeyword = await axios.get(productkeywordurl);

        searchByProductKeyword(productkeyword.data, bot, fromId, resp);
    } catch (err) {
        console.log(err);
    }
});

bot.onText(/\/advancedSearch (.+)/, async function (msg, match) {

    try {
        let fromId = msg.from.id;
        let resp = "";
        let advancedSearch = match[1];
        let keyword = advancedSearch.split("-")[0];
        let price1 = advancedSearch.split("-")[1];
        let price2 = advancedSearch.split("-")[2];
        let advancedSearchurl = `http://localhost:3000/products/refinesearch/${keyword}/${price1}/${price2}`;
        let advancedSearchResult  = await axios.get(advancedSearchurl);

        searchByProductKeywordnPriceRange(advancedSearchResult.data, bot, fromId, resp);
    } catch (err) {
        console.log(err);
    }
});

bot.onText(/\/barcode (.+)/, async function (msg, match) {

    try {
        let fromId = msg.from.id;
        let resp = "";
        let searchbarcode = match[1];
        //console.log(searchbarcode);
        let barcodeurl = `http://localhost:3000/product/${searchbarcode}`;
        let barcode = await axios.get(barcodeurl);
  
        searchByBarcode(barcode.data, bot, fromId, resp);
    } catch (err) {
        console.log(err);
    }
});

bot.on("location", async (msg) => {
    try {
        let fromId = msg.from.id;
        let resp = "";
        
        let locationSearchurl = `http://localhost:3000/getshoplocation/${msg.location.latitude}/${msg.location.longitude}`;
        let locationSearchResult  = await axios.get(locationSearchurl)
  
        if(locationSearchResult.data.length > 0) {
            shopinfo(locationSearchResult.data, bot, fromId, resp);
        } else {
            bot.sendMessage(fromId, "Sorry! Our shops are not around.");
        }
    } catch (err) {
        console.log(err);
    }
});


bot.onText(/\/QnAkeyword (.+)/, async function (msg, match) {

    try {
        let fromId = msg.from.id;
        let resp = "";
        let searchQnAkeyword = match[1];
        let QnAkeywordurl = `http://localhost:3000/questions/${searchQnAkeyword}`;
        let QnAkeyword = await axios.get(QnAkeywordurl);

        searchByQnAkeyword(QnAkeyword.data, bot, fromId, resp);
    } catch (err) {
        console.log(err);
    }
});



bot.onText(/\/getProducts/, function (msg) {
    let fromId = msg.from.id;
    let resp = "";
    try {
        productinfo(getProducts.data, bot, fromId, resp);
    } catch (err) {
        console.log(err);
    }
});

bot.onText(/\/getShops/, function (msg) {
    let fromId = msg.from.id;
    let resp = "";
    try {
        shopinfo(getShops.data, bot, fromId, resp);
    } catch (err) {
        console.log(err);
    }
});

bot.onText(/\/getQuestions/, function (msg) {
    let fromId = msg.from.id;
    let resp = "";
    try {
        QnA(getQuestions.data, bot, fromId, resp);
    } catch (err) {
        console.log(err);
    }
});

