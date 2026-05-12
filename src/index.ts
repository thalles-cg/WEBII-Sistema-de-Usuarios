import dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import './database/database'
import routes from './routes/index';
import session from 'express-session';
import { logActions } from './middlewares/logMiddleware';
import { updateLastAccessMiddleware } from './middlewares/updateLastAccessMiddleware';
import { injectUser } from './middlewares/contextMiddleware';
import { errorHandler } from './middlewares/errorHandler';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET as string,
  resave: false,
  saveUninitialized: false
}));

app.use(injectUser);
app.use(logActions);
app.use(updateLastAccessMiddleware);
app.use('/', routes);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Servidor rodando em http://localhost:${port}`)
})
