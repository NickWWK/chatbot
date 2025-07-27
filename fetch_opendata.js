import axios from "axios";

const url = "http://localhost:3000/getproducts";
let getProducts = await axios.get(url);

const url1 = "http://localhost:3000/getshops";
let getShops = await axios.get(url1);

const url2 = "http://localhost:3000/getquestions";
let getQuestions = await axios.get(url2);

export { getProducts }
export { getShops }
export { getQuestions }
