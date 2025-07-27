import { Shoplocations } from "../mongodb_model/allSchema.js";
import express from"express";
import { authorize } from "../user-login.js";
import axios from "axios";


const shoprouter = express.Router();

//<---------------------------SHOP-------------------------------------->

shoprouter.get("/getshops", async (req, res) => {
    try {
        const shoplocations = await Shoplocations.find();
        res.status(200).send(shoplocations);
    } catch (err) {
        res.status(400).send(err);
    }
});

shoprouter.get("/shop/:id", async (req, res) => {
    try {
        const shoplocations = await Shoplocations.findById(req.params.id);
        if (!shoplocations) {
            return res.status(400).send("Shop does not exist.");
        }
        res.send(shoplocations);
    } catch (err) {
        res.status(400).send(err);
    }
});

shoprouter.post("/addshop", authorize, async (req, res) => {
    try {
        let shoplocations = new Shoplocations(req.body);
        await shoplocations.save();
        res.status(201).send(shoplocations);
    } catch (err) {
        res.status(400).send("Add Shop Failed");
        res.status(400).send(err);
    }
});

shoprouter.put("/editshop/:id", authorize, async (req, res) => {
    try {
        const shoplocations = await Shoplocations.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!shoplocations) {
            return res.status(400).send("Shop not found");
        }
        res.status(201).send("Edit Shop Successfully");
    } catch (err) {
        return res.status(400).send(err);
    }
});

shoprouter.delete("/delshop/:id", authorize, async (req, res) => {
    try {
        const shoplocations = await Shoplocations.findByIdAndDelete(req.params.id);
        if (!shoplocations) {
            return res.status(400).send("Shop not found");
        }
        res.status(201).send("Delete Shop Successfully");
    } catch (err) {
        res.status(400).send(err);
    }
});


// <---------------GEt Latitude & Longtitude----------------------->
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

shoprouter.get("/getshoplocation/:latitude/:longitude", async(req,res) =>{
    try{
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
       res.send(result);
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});

export default shoprouter;