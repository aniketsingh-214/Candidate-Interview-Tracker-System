import dotenv from "dotenv";
import app from "./app.js";
import "./src/config/db.js"; 

dotenv.config();

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
