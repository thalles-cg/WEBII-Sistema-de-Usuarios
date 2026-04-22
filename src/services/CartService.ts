import { 
  addToCart,
  getCartByUser,
  removeFromCart,
  updateCartItem
} from '../models/CartModel';
import { getAvailableStock } from './ProductService';

export function addProductToCart(userId: number, productId: number) {
  const available = getAvailableStock(productId, userId);

  if (available <= 0) {
    throw new Error('Estoque insuficiente');
  }

  return addToCart(userId, productId);
}

export function listCart(userId: number) {
  return getCartByUser(userId);
}

export function removeItem(cartId: number) {
  return removeFromCart(cartId);
}

export function updateItem(cartId: number, quantidade: number) {
  if (quantidade <= 0) {
    throw new Error('Quantidade inválida');
  }

  return updateCartItem(cartId, quantidade);
}