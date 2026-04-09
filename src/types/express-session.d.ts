import 'express-session';

declare module 'express-session' {
  interface SessionData {
    user?: {
      id: number;
      nome: string;
      perfil: string;
      email: string;
    };
  }
}