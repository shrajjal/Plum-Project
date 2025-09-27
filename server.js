const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();
const cors = require("cors");

const genAI = new GoogleGenerativeAI(process.env.API_KEY);
const model= genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
const express=require('express');
const bodyParser=require('body-parser');
const app=express();
app.use(express.json());
app.use(bodyParser.json());
app.use(cors());


app.get('/',(req,res)=>{
    res.send("Hello Plum");
})

app.get('/generate/:topic',async (req,res)=>{
    
    try {
        const topic = req.params.topic;
        const prompt = `Generate quiz data in the following JSON format: 
    [{ question: 'Question text?', option1: 'Option A', option2: 'Option B', option3: 'Option C', option4: 'Option D', ans: correct_option_number (1–4) }]. 
    Generate 5 questions. Each should have exactly 4 options. 'ans' should be the number of the correct option (not the text). 
    Keep the questions short and clear. Topic: ${topic}`;

    
        const data=await generate(prompt);
        const cleanedData = data
            .replace(/\n/g, '')   // remove newlines
            .replace(/\\"/g, '"') // fix escaped quotes
            .trim();
        const quizArray = JSON.parse(cleanedData.match(/\[.*\]/s)[0]);
        console.log(typeof(quizArray))
        console.log(typeof(data))

        
        res.send({
            "result":data,
            "array":quizArray
        });
    } catch (error) {
        console.log(error);
        res.status(500).send({ error: "Something went wrong" });
    }
    
})




const generate = async(prompt) =>{
    try {
        result = await model.generateContent(prompt);
        console.log(result);
        
        console.log( result.response.text());
        const quizArray = JSON.parse(result.response.text().match(/\[.*\]/s)[0]);
        console.log( quizArray);
        return (result.response.text());
    } catch (error) {
        console.log(error);
    }
}

// generate();
// console.log(result.response.text());/

app.listen(3000,()=>{
    console.log("Server running on port 3000")
})