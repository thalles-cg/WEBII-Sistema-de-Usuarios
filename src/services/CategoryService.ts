import { 
  createCategory,
  getAllCategories,
  getCategoryById
} from '../models/CategoryModel';

export function createCategoryService(nome: string) {
  if (!nome) {
    throw new Error('Nome da categoria é obrigatório');
  }

  return createCategory(nome);
}

export function listCategories() {
  return getAllCategories();
}

export function getCategory(id: number) {
  const category = getCategoryById(id);

  if (!category) {
    throw new Error('Categoria não encontrada');
  }

  return category;
}