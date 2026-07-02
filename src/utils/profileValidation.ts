import { AppError } from "../errors/AppError";
import {
  isProductCategory,
  formatSellerCategories,
  parseSellerCategories,
  ProductCategory
} from "../constants/product-categories";

const FORMAS_PAGAMENTO = [
  "pix",
  "cartao_credito",
  "cartao_debito",
  "boleto"
] as const;

const ESTADOS_BR = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO"
];

export function validateBuyerProfile(data: {
  telefone: string;
  enderecoCompleto: string;
  cidade: string;
  estado: string;
  cep: string;
  formaPagamento: string;
}) {
  if (
    !data.telefone?.trim() ||
    !data.enderecoCompleto?.trim() ||
    !data.cidade?.trim() ||
    !data.estado?.trim() ||
    !data.cep?.trim() ||
    !data.formaPagamento?.trim()
  ) {
    throw new AppError("Todos os campos são obrigatórios", 400);
  }

  const telefone = data.telefone.replace(/\D/g, "");
  if (telefone.length < 10 || telefone.length > 11) {
    throw new AppError("Telefone inválido", 400);
  }

  const cep = data.cep.replace(/\D/g, "");
  if (cep.length !== 8) {
    throw new AppError("CEP inválido (use 8 dígitos)", 400);
  }

  const estado = data.estado.toUpperCase().trim();
  if (!ESTADOS_BR.includes(estado)) {
    throw new AppError("Estado inválido (use a sigla UF)", 400);
  }

  if (!FORMAS_PAGAMENTO.includes(data.formaPagamento as typeof FORMAS_PAGAMENTO[number])) {
    throw new AppError("Forma de pagamento inválida", 400);
  }

  return {
    telefone: data.telefone.trim(),
    enderecoCompleto: data.enderecoCompleto.trim(),
    cidade: data.cidade.trim(),
    estado,
    cep: data.cep.trim(),
    formaPagamento: data.formaPagamento.trim()
  };
}

export function validateSellerProfile(data: {
  nomeLoja: string;
  descricao: string;
  telefone: string;
  cidade: string;
  estado: string;
  categorias: string | string[];
}) {
  const categoriasInput = Array.isArray(data.categorias)
    ? data.categorias
    : data.categorias?.split(",").map((item) => item.trim()).filter(Boolean) ?? [];

  if (
    !data.nomeLoja?.trim() ||
    !data.descricao?.trim() ||
    !data.telefone?.trim() ||
    !data.cidade?.trim() ||
    !data.estado?.trim() ||
    categoriasInput.length === 0
  ) {
    throw new AppError("Todos os campos são obrigatórios", 400);
  }

  const telefone = data.telefone.replace(/\D/g, "");
  if (telefone.length < 10 || telefone.length > 11) {
    throw new AppError("Telefone inválido", 400);
  }

  const estado = data.estado.toUpperCase().trim();
  if (!ESTADOS_BR.includes(estado)) {
    throw new AppError("Estado inválido (use a sigla UF)", 400);
  }

  const categoriasValidas = categoriasInput.filter(
    (categoria): categoria is ProductCategory => isProductCategory(categoria)
  );

  if (categoriasValidas.length === 0) {
    throw new AppError("Selecione ao menos uma categoria válida", 400);
  }

  return {
    nomeLoja: data.nomeLoja.trim(),
    descricao: data.descricao.trim(),
    telefone: data.telefone.trim(),
    cidade: data.cidade.trim(),
    estado,
    categorias: formatSellerCategories(categoriasValidas)
  };
}

export function getSelectedSellerCategories(raw?: string | null): ProductCategory[] {
  if (!raw) {
    return [];
  }

  return parseSellerCategories(raw);
}

export { FORMAS_PAGAMENTO };
