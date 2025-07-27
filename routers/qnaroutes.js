import express from "express";
import { QnA } from "../mongodb_model/allSchema.js";
import { authorize } from "../user-login.js";

const qnarouter = express.Router();

//<-------------------------Q & A------------------------->

qnarouter.post("/addquestion", authorize, async(req, res) =>{
    try{
        const question = new QnA(req.body);
        await question.save();
        res.status(201).send(question);
    }catch(error){
        console.error(error);
        res.status(400).send(error);
    }
});

qnarouter.get("/getquestions", async(req, res) =>{
    try{
        const question = await QnA.find();
        res.send(question);
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});

qnarouter.get("/question/:id", async(req, res) =>{
    try{
        const question = await QnA.findById(req.params.id);
        if (!question){
            return res.status(404).send(`Questin with id: ${req.params.id} Not Found.`);
        }else{
            res.send(question);
        } 
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});


qnarouter.get("/questions/:keyword", async(req,res) =>{
    try{
        const keyword = req.params.keyword;
        const question = await QnA.find({
            question: { $regex: keyword, $options: "i"},
        });
        if (question.length === 0){
            return res.status(404).send(`Cannot found question with keyword: "${keyword}".`);
        }else{
            res.send(question);
        }
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});


//<------------------------------PUT & DELETE------------------------------------------>

qnarouter.put("/editquestion/:id", authorize, async(req, res) =>{
    try{
        const question = await QnA.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if( !question){
            return res.status(404).send(`Cannot edit question by id: ${req.params.id}.`);
        }else if ( question != -1 ){
            res.send(question);
        }
    }catch(error){
        console.error(error);
        res.status(400).send(error);
    }
});

qnarouter.delete("/delquestion/:id", authorize, async(req,res) =>{
    try{
        const question = await QnA.findByIdAndDelete(req.params.id);
        if( !question){
            return res.status(404).send(`Cannot delete question by id: ${req.params.id}.`);
        }else if ( question != -1 ){
        res.send(question);
        }
    }catch(error){
        console.error(error);
        res.status(500).send(error);
    }
});

export default qnarouter;