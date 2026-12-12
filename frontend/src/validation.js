const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PRICE = /^\d+(\.\d{1,2})?$/
const INTEGER = /^\d+$/

export function validateLogin({ email, password }) {
  const errors = {}
  if (!email.trim()) errors.email = 'El email es obligatorio'
  else if (!EMAIL.test(email.trim())) errors.email = 'Email inválido'
  if (!password) errors.password = 'La contraseña es obligatoria'
  return errors
}

export function validateProduct({ name, description, price, stock, productTypeId }) {
  const errors = {}
  if (!name.trim()) errors.name = 'El nombre es obligatorio'
  else if (name.trim().length > 150) errors.name = 'Máximo 150 caracteres'

  if (!description.trim()) errors.description = 'La descripción es obligatoria'
  else if (description.trim().length > 1000) errors.description = 'Máximo 1000 caracteres'

  if (price === '') errors.price = 'El precio es obligatorio'
  else if (!PRICE.test(price)) errors.price = 'Precio inválido, use máximo 2 decimales'
  else if (Number(price) <= 0) errors.price = 'El precio debe ser mayor a 0'

  if (stock === '') errors.stock = 'El stock es obligatorio'
  else if (!INTEGER.test(stock) || Number(stock) > 2147483647) errors.stock = 'El stock debe ser un entero mayor o igual a 0'

  if (!productTypeId) errors.productTypeId = 'Seleccione un tipo de producto'
  return errors
}
