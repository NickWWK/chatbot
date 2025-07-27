import express from "express";
import { promises as fs } from "fs";
import { authenticate, authorize } from "./user-login.js";
import jwt from "jsonwebtoken";
import axios from "axios";


let app = express();
app.use(express.json());
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ error: "Invalid JSON input" });
    }
    next(err);
});


function haversineDistance(coords1, coords2, isMiles = false) {
    const toRad = (x) => x*Math.PI/180;

    const lat1 = coords1.latitude;
    const lon1 = coords1.longitude;

    const lat2 = coords2.latitude;
    const lon2 = coords2.longitude;

    const R = 6371;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat/2)* Math.sin(dLat/2) + 
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    let distance = R * c;

    if (isMiles) {
        distance /= 1.60934;
    }
    return distance;
}

// <---------------------Read & Write-------------------------->
async function readJSONfile1() {
    return await fs.readFile("./products.json", "utf8");
}

async function writeJSONfile1(data) {
    return await fs.writeFile("./products.json", data);
}

async function readLocationJSONfile() {
    return await fs.readFile("./shoplocations.json", "utf8");
}

async function writeLocationJSONfile(data) {
    return await fs.writeFile("./shoplocations.json", data);
}

async function readQuestionJSONfile() {
    return await fs.readFile("./questions.json", "utf8");
}

async function writeQuestionJSONfile(data) {
    return await fs.writeFile("./questions.json", data);
}



// < ---------------GET Products----------------- >
app.get("/getproducts", async (req, res) => {
    try {
        let readfile = await readJSONfile1();
        res.end(readfile);
        console.log(readfile);
    } catch (err) {
        res.status(400).json({ "Error": "Get products fail." });
        console.log("Error catched: Get products fail.")
        console.log(err);
    }
});


app.get("/products/:productid", async (req, res) => {
    try {
        let readfile = await readJSONfile1();
        let jsonOBJ = JSON.parse(readfile).filter((products) => products.productid == req.params.productid);
        if (jsonOBJ.length == 0) {
            res.end(`Cannot found product ID: ${req.params.productid}.`);
            throw new Error(`Cannot found product ID: ${req.params.productid}.`);
        } else {
            res.end(JSON.stringify(jsonOBJ));
            console.log(JSON.stringify(jsonOBJ));
        }

    } catch (err) {
        res.status(400).json({ "Error": "Get product fail." });
        console.log("Error catched: Get product fail.")
        console.log(err);
    }
});


app.get("/product/:barcode", async (req, res) => {
    try {
        let readfile = await readJSONfile1();
        let jsonOBJ = JSON.parse(readfile).filter((products) => products.barcode == req.params.barcode);
        if (jsonOBJ.length == 0) {
            res.end(`Cannot found barcode: ${req.params.barcode}.`);
            throw new Error(`Cannot found barcode: ${req.params.barcode}.`);
        } else {
            res.end(JSON.stringify(jsonOBJ));
            console.log(JSON.stringify(jsonOBJ));
        }

    } catch (err) {
        res.status(400).json({ "Error": "Get product's information fail." });
        console.log("Error catched: Get product's information fail.")
        console.log(err);
    }
});


app.get("/products/search/:productname", async (req, res) => {
    try {
        let readfile = await readJSONfile1();
        let jsonOBJ = JSON.parse(readfile).filter((products) => 
            products.productname.toUpperCase().includes(req.params.productname.toUpperCase()));
    
        if (jsonOBJ.length == 0) {
            res.end(`Cannot found keyword: ${req.params.productname}.`);
            throw new Error(`Cannot found keyword: ${req.params.productname}.`);
        } else {
            res.end(JSON.stringify(jsonOBJ));
            console.log(JSON.stringify(jsonOBJ));
        }

    } catch (err) {
        res.status(400).json({ "Error": "Error catched: Get product failed." });
        console.log("Error catched: Get product fail.")
        console.log(err);
    }
});


app.get("/products/refinesearch/:productname/:price1/:price2", async (req, res) => {
    try {
        let readfile = await readJSONfile1();
        let jsonOBJ = JSON.parse(readfile);
        let firstprice = req.params.price1;
        let secondprice = req.params.price2;
        let keyword = req.params.productname;
        let minPrice = Math.min(...jsonOBJ.map(product => product.price));
        let maxPrice = Math.max(...jsonOBJ.map(product => product.price));
        
        if (jsonOBJ.length == 0) {
            res.status(400).end("Returned array is empty.");
            throw new Error("Returned array is empty.");

        } else if (firstprice < minPrice) {
            res.status(400).end(`The lowest product price is $${minPrice}. Please enter again.`);
            throw new Error(`The lowest product price is $${minPrice}. Please enter again.`);

        } else if (secondprice > maxPrice) {
            res.status(400).end(`The highest product price is $${maxPrice}. Please enter again.`);
            throw new Error(`The highest product price is $${maxPrice}. Please enter again.`);

        } else {
            let filteredProducts = jsonOBJ.filter(product => product.price >= firstprice && product.price <= secondprice && 
                product.productname.toUpperCase().indexOf(keyword.toUpperCase())!=-1);
            res.end(JSON.stringify(filteredProducts));
            console.log(JSON.stringify(filteredProducts));
        }
    } catch (err) {
        console.log(`Error caught: Get products failed.`);
        console.log(err);
    }
});



// < ---------------------- GET shops ----------------------->

app.get("/getshops", async (req, res) => {
    try {
        let readfile = await readLocationJSONfile();
        res.end(readfile);
        console.log(readfile);
        console.log("Get shop successfully") ;
    } catch (err) {
        console.log("Error catched: Fail to get shop.")
        console.log(err);
    }
});


app.get("/shop/:shopid", async (req, res) => {
    try {
        let readfile = await readLocationJSONfile();
        let jsonOBJ = JSON.parse(readfile).filter((shop) => shop.shopid == req.params.shopid);

        if(isNaN(req.params.shopid)) {
            console.log("Shop ID must be a 4 digits number") ;
        } else if (jsonOBJ.length == 0) {
            console.log("Shop does not exist.");
        
        } else {
            res.end(JSON.stringify(jsonOBJ));
            console.log(JSON.stringify(jsonOBJ));
        }
    } catch (err) {
        console.log("Error catched: Get shop fail.")
        console.log(err);
    }
});


app.get("/getshoplocation/:latitude/:longitude", async (req, res) => {
    try {
        const coords1 = {latitude: req.params.latitude, longitude: req.params.longitude};
        let coords2 = {latitude: 22.4460925, longitude: 114.0322006};
        let locationSearchurl = `http://localhost:3000/getshops`;
        let advancedSearchResult  = await axios.get(locationSearchurl);
        let result = advancedSearchResult.data.filter((shop) => {
            let latitude = shop.latlnt.split(",")[0];
            let longitude = shop.latlnt.split(",")[1];
            coords2 = {latitude: latitude, longitude: longitude};
            console.log(haversineDistance(coords1, coords2));
            return haversineDistance(coords1, coords2) <= 2;
        });
        res.end(JSON.stringify(result));
        console.log(result);
       console.log("Locate the shops successfully") ;
    } catch (err) {
        console.log("Error catched: Fail to get the shops.")
        console.log(err);
    }
});



// < ---------------Get Questions------------------- >

app.get("/getquestions", async (req, res) => {
    try {
        let readfile = await readQuestionJSONfile();
        res.end(readfile);
        console.log(readfile);
        console.log("Get question successfully") ;
    } catch (err) {
        console.log("Error catched: Cannot get question.")
        console.log(err);
    }
});


app.get("/question/:qid", async (req, res) => {
    try {
        let readfile = await readQuestionJSONfile();
        let jsonOBJ = JSON.parse(readfile).filter((question) => question.qid == req.params.qid);

        if(isNaN(req.params.qid)) {
            console.log("Question ID must be a 4 digits number") ;
        } else if (jsonOBJ.length == 0) {
            console.log("Question does not exist.");
        } else {
            res.end(JSON.stringify(jsonOBJ));
            console.log(JSON.stringify(jsonOBJ));
        }
        
    } catch (err) {
        console.log("Error catched: Get question fail.")
        console.log(err);
    }
});


app.get("/questions/:keyword", async (req, res) => {
    try {
        let readfile = await readLocationJSONfile();
        let jsonOBJ = JSON.parse(readfile).filter((question) => 
            question.question.toUpperCase().includes(req.params.keyword.toUpperCase()));
        console.log(readfile);
        if (jsonOBJ.length === 0) {
             console.log("The searched product does not exist");           
         } else {            
             res.end(JSON.stringify(jsonOBJ));
         }

    } catch (err) {
        console.log("Error caught: Fail to search the question and answer.")
        console.log(err);
    }
});



// <--------------------------------POST---------------------------------->

app.post("/addproduct",authorize, async (req, res) => {
    try {
        let readfile = await readJSONfile1();
        let jsonOBJ = JSON.parse(readfile);
        let inputData = req.body;
        jsonOBJ.push(inputData);
        console.log(jsonOBJ);
        await writeJSONfile1(JSON.stringify(jsonOBJ));
        res.status(201).send(JSON.stringify(jsonOBJ));
    } catch (err) {
        res.status(400).json({ err: "Error catched: Add products fail." });
        console.log("Error catched: Add products fail.")
        console.log(err);
    }
});


app.post("/addshop",authorize, async (req, res) => {
    try {
        let readfile = await readLocationJSONfile();
        let jsonOBJ = JSON.parse(readfile);
        let inputData = req.body;
        jsonOBJ.push(inputData);
        console.log(jsonOBJ);
        await writeLocationJSONfile(JSON.stringify(jsonOBJ));
        res.status(201).send(JSON.stringify(jsonOBJ));
    } catch (err) {
        res.status(400).json({ "Error" : "Error catched: Add shops fail." });
        console.log("Error catched: Add shops fail.")
        console.log(err);
    }
});


app.post("/addquestion",authorize, async (req, res) => {
    try {
        let readfile = await readQuestionJSONfile();
        let jsonOBJ = JSON.parse(readfile);
        let inputData = req.body;
        jsonOBJ.push(inputData);
        console.log("Add question successfully") ;
        console.log(jsonOBJ);
        await writeQuestionJSONfile(JSON.stringify(jsonOBJ));
        res.status(201).send(JSON.stringify(jsonOBJ));
    } catch (err) {
        res.status(400).json({ "Error" : "Error catched: Add questions fail." });
        console.log("Error catched: Add questions fail.")
        console.log(err);
    }
});



// <--------------------------PUT---------------------------------------->

app.put("/editproduct/:productid",authorize, async (req, res) => {
    try {
        let readfile = await readJSONfile1();
        let jsonOBJ = JSON.parse(readfile);
        let productOBJidx = jsonOBJ.findIndex((products) => products.productid == req.params.productid);
        let inputData = req.body;
        if (productOBJidx != -1) {
            jsonOBJ[productOBJidx] = inputData;
            console.log(jsonOBJ);
            await writeJSONfile1(JSON.stringify(jsonOBJ));
            res.status(201).send(JSON.stringify(jsonOBJ));
        } else {
            throw new Error("Error catched: Edit product does not exist.");
        }
    } catch (err) {
        res.status(400).json({ "Error": "Error catched: Edit product does not exist." });
        console.log("Error catched: Edit product does not exist.")
        console.log(err);
    }
});


app.put("/editshop/:shopid",authorize, async (req, res) => {
    try {
        let foundidx;
        let readfile = await readLocationJSONfile();
        let jsonOBJ = JSON.parse(readfile);
        let shopOBJidx = jsonOBJ.findIndex((shop) => shop.shopid == req.params.shopid);
        let inputData = req.body;
        if (shopOBJidx != -1) {
            jsonOBJ[shopOBJidx] = inputData;
            console.log("Edit shop successfully") ;
            console.log(jsonOBJ);
            await writeLocationJSONfile(JSON.stringify(jsonOBJ));
            res.status(201).send(JSON.stringify(jsonOBJ));
        } else {
            throw new Error("Error catched: Edit shops fail.");
        }
    } catch (err) {
        res.status(400).json({ "Error": "Error catched: Edit shops fail." });
        console.log("Error catched: Edit shops fail.") ;
        console.log(err);
    }
});


app.put("/editquestion/:qid",authorize, async (req, res) => {
    try {
        let foundidx;
        let readfile = await readQuestionJSONfile();
        let jsonOBJ = JSON.parse(readfile);
        let questionOBJidx = jsonOBJ.findIndex((question) => question.qid == req.params.qid);
        let inputData = req.body;
        if (questionOBJidx != -1) {
            jsonOBJ[questionOBJidx] = inputData;
            console.log(jsonOBJ);
            await writeQuestionJSONfile(JSON.stringify(jsonOBJ));
            res.status(201).send(JSON.stringify(jsonOBJ));
        } else {
            throw new Error("Error catched: Edit question fail.");
        }
    } catch (err) {
        res.status(400).json({ "Error": "Error catched: question fail." });
        console.log("Error catched: Edit question fail.")
        console.log(err);
    }
});



// <------------------------------------DELETE---------------------------------------->

app.delete("/delproduct/:productid",authorize, async (req, res) => {
    try {
        let readfile = await readJSONfile1();
        let jsonOBJ = JSON.parse(readfile);
        let productIdx = jsonOBJ.findIndex((products) => products.productid == req.params.productid);

        if(productIdx != -1){
            jsonOBJ.splice(productIdx, 1);
            await writeJSONfile1(JSON.stringify(jsonOBJ));
            res.end(JSON.stringify(jsonOBJ));
            console.log(JSON.stringify(jsonOBJ));
        }else{
            throw new Error("Error catched: The deleted product does not exist.")
        }
        
    } catch (err) {
        res.status(400).json({ "Error": "Error catched: The deleted product does not exist." });
        console.log("Error catched: The deleted product does not exist.")
        console.log(err);
    }
});


app.delete("/delshop/:shopid",authorize, async (req, res) => {
    try {
        let readfile = await readLocationJSONfile();
        let jsonOBJ = JSON.parse(readfile);
        let shopIdx = jsonOBJ.findIndex((shop) => shop.shopid == req.params.shopid);
        
        if(shopIdx != -1) {
            
            jsonOBJ.splice(shopIdx, 1);
            await writeLocationJSONfile(JSON.stringify(jsonOBJ));
            res.end(JSON.stringify(jsonOBJ));
            console.log(JSON.stringify(jsonOBJ));
        } else {
            res.status(404).send("Delete shop Fail") ;
        }
        
    } catch (err) {
        console.log("Error catched: Delete shop fail.")
        console.log(err);
    }
});


app.delete("/delquestion/:qid",authorize, async (req, res) => {
    try {
        let readfile = await readQuestionJSONfile();
        let jsonOBJ = JSON.parse(readfile);
        let questionIdx = jsonOBJ.findIndex((question) => question.qid == req.params.qid);
        console.log(questionIdx) ;
        if(questionIdx != -1) {
            jsonOBJ.splice(questionIdx, 1);
        await writeQuestionJSONfile(JSON.stringify(jsonOBJ));
        res.end(JSON.stringify(jsonOBJ));
    } else {
        res.end("Question ID out of range");
    }
    } catch (err) {
        console.log("Error catched: Delete questions fail.")
        console.log(err);
    }
});



// <---------------------- Login ------------------------------------>

app.post("/login", authenticate, (req, res) => {
    const token = jwt.sign(req.user, "secret_key", { "expiresIn": "30d" });
    res.json({ token });
});



let server = app.listen(3000, () => {
    let host = server.address().address;
    let port = server.address().port;
    console.log(`Please visit the website http://${host}:${port}`);
});