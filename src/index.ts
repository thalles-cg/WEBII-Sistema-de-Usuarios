import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import './database/database'

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {  
  res.send('Servidor rodando!')
})

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`)
})
