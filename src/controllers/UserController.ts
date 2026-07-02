import { Request, Response, type NextFunction } from 'express';
import { 
  registerUser,
  verifyEmailCode,
  resendCode,
  loginUser,
  listUsers,
  disableUser,
  activateUserService,
  updateLastAccess,
  getBuyerProfile,
  saveBuyerProfile,
  getSellerProfile,
  saveSellerProfile,
} from '../services/UserService';
import { listAuditLogs } from '../services/LogService';
import { AppError } from '../errors/AppError';
import { PRODUCT_CATEGORY_OPTIONS } from "../constants/product-categories";
import { validateBuyerProfile, validateSellerProfile, FORMAS_PAGAMENTO, getSelectedSellerCategories } from "../utils/profileValidation";

export async function signup(req: Request, res: Response, next: NextFunction) {
  try {
    const { nome, sobrenome, email, senha, confirmarSenha, perfil } = req.body;

    const nomeCompleto = `${nome} ${sobrenome}`.trim();

    if (!nome || !sobrenome || !email || !senha || !perfil) {
      throw new AppError('Todos os campos são obrigatórios', 400);
    }
    if (senha !== confirmarSenha) {
      throw new AppError('As senhas não coincidem', 400);
    }
    if (!email.match(/^\S+@\S+\.\S+$/)) {
      throw new AppError('Email inválido', 400);
    }
    if (!['comprador', 'vendedor'].includes(perfil)) {
      throw new AppError('Perfil inválido', 400);
    }

    await registerUser({ nome: nomeCompleto, email, senha, perfil });

    return res.redirect('/login'); 
  } catch (error: any) {
    next(error);
  }
}

export async function verifyEmail(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, codigo } = req.body;

    if (!email || !codigo) {
      throw new AppError('Dados obrigatórios', 400);
    }

    const user = await verifyEmailCode(email, codigo);

    req.session.user = {
      id: user.id,
      nome: user.nome,
      perfil: user.perfil,
      email: user.email
    };

    return res.redirect('/');
  } catch (error) {
    next(error);
  }
}

export async function resendVerification(req: Request, res: Response, next: NextFunction) {
  try {
    const { email } = req.body;

    if (!email) {
      throw new AppError('Email obrigatório', 400);
    }

    await resendCode(email);

    return res.redirect(`/login?verify=true&email=${email}`);
  } catch (error) {
    next(error);
  }
}

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, senha, perfil } = req.body;

    if (!email || !senha || !perfil) {
      throw new AppError('Dados obrigatórios', 400);
    }

    const user = await loginUser(email, senha, perfil);

    await updateLastAccess(user.id);

    if (!user.email_validado) {
      return res.redirect(`/login?verify=true&email=${email}`);
    }

    req.session.user = {
      id: user.id,
      nome: user.nome,
      perfil: user.perfil,
      email: user.email
    };

    return res.redirect('/');
  } catch (error) {
    next(error);
  }
}

export function logout(req: Request, res: Response) {
  req.session.destroy(() => {
    res.redirect('/login');
  });
}

export async function adminUsers(req: Request, res: Response) {
  const { q } = req.query;

  let users = await listUsers();
  const logs = await listAuditLogs();

  if (q) {
    const query = String(q).toLowerCase();

    users = users.filter((u: any) =>
      u.nome.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.perfil.toLowerCase().includes(query)
    );
  }

  res.render('admin-dashboard', {
    users,
    logs,
    query: q || ''
  });
}

export async function deactivate(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.body;

    if (!id) {
      throw new AppError('ID obrigatório', 400);
    }

    await disableUser(Number(id));

    return res.redirect('/admin/users');
  } catch (error) {
    next(error);
  }
}

export async function activate(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.body;

    if (!id) {
      return res.status(400).send('ID obrigatório');
    }

    await activateUserService(Number(id), req.session.user!.id);

    return res.redirect('/admin/users');
  } catch (error) {
    next(error);
  }
}

export async function buyerProfilePage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = req.session.user!;
    const profile = await getBuyerProfile(user.id);

    res.render('buyer-profile', {
      profile,
      formasPagamento: FORMAS_PAGAMENTO,
      error: req.query.error,
      success: req.query.success
    });

  } catch (error) {
    next(error);
  }
}

export async function saveBuyerProfileController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = req.session.user!;
    const {
      telefone,
      enderecoCompleto,
      cidade,
      estado,
      cep,
      formaPagamento
    } = req.body;

    const validated = validateBuyerProfile({
      telefone,
      enderecoCompleto,
      cidade,
      estado,
      cep,
      formaPagamento
    });

    await saveBuyerProfile(
      user.id,
      validated
    );
    res.redirect("/profile/buyer?success=Perfil+salvo+com+sucesso");

  } catch (error) {
    if (error instanceof AppError) {
      return res.redirect(`/profile/buyer?error=${encodeURIComponent(error.message)}`);
    }
    next(error);
  }
}

export async function sellerProfilePage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = req.session.user!;
    const profile = await getSellerProfile(user.id);

    res.render("seller-profile", { 
      profile,
      categorias: PRODUCT_CATEGORY_OPTIONS,
      selectedCategories: getSelectedSellerCategories(profile?.categorias),
      error: req.query.error,
      success: req.query.success
    });

  } catch (error) {
    next(error);
  }
}

export async function saveSellerProfileController(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const user = req.session.user!;

    const {
      nomeLoja,
      descricao,
      telefone,
      cidade,
      estado,
      categorias
    } = req.body;

    const validated = validateSellerProfile({
      nomeLoja,
      descricao,
      telefone,
      cidade,
      estado,
      categorias
    });

    await saveSellerProfile(
      user.id,
      validated
    );
    res.redirect("/profile/seller?success=Perfil+salvo+com+sucesso");

  } catch (error) {
    if (error instanceof AppError) {
      return res.redirect(`/profile/seller?error=${encodeURIComponent(error.message)}`);
    }
    next(error);
  }
}