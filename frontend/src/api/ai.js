import axios from "axios";

const ai = axios.create({
  baseURL: "http://localhost:5001",
});

export default ai;
