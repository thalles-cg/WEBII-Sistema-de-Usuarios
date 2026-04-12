import { 
  addToCart,
  getCartByUser,
  removeFromCart,
  updateCartItem
} from '../models/CartModel';

export function addProductToCart(userId: number, productId: number) {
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