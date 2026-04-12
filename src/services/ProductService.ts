import { 
  createProduct,
  getAllProducts,
  getProductById,
  getProductsByCategory,
  getProductsBySeller
} from '../models/ProductModel';

export function createProductService(data: any, user: any) {
  
  if (user.perfil !== 'vendedor') {
    throw new Error('Apenas vendedores podem cadastrar produtos');
  }

  if (!data.nome || !data.preco) {
    throw new Error('Nome e preço são obrigatórios');
  }

  if (data.preco <= 0) {
    throw new Error('Preço inválido');
  }

  return createProduct({
    nome: data.nome,
    descricao: data.descricao,
    preco: data.preco,
    quantidade: data.quantidade || 0,
    categoria_id: data.categoria_id,
    vendedor_id: user.id
  });
}

export function listProducts() {
  return getAllProducts();
}

export function getProductDetails(id: number) {
  const product = getProductById(id);

  if (!product) {
    throw new Error('Produto não encontrado');
  }

  return product;
}

export function listProductsByCategory(categoriaId: number) {
  return getProductsByCategory(categoriaId);
}

export function listProductsBySeller(userId: number) {
  return getProductsBySeller(userId);
}