import { describe, expect, it } from 'vitest'
import { validateLogin, validateProduct } from './validation'
import { parseToken } from './token'

const valid = { name: 'Teclado', description: 'Mecánico', price: '49.99', stock: '10', productTypeId: '1' }

const token = (payload) => `x.${btoa(JSON.stringify(payload)).replace(/=+$/, '')}.y`

describe('validateLogin', () => {
  it('requiere email y contraseña', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'El email es obligatorio',
      password: 'La contraseña es obligatoria',
    })
  })

  it('rechaza email inválido', () => {
    expect(validateLogin({ email: 'abc', password: 'x' }).email).toBe('Email inválido')
  })
})

describe('validateProduct', () => {
  it('acepta un producto válido', () => {
    expect(validateProduct(valid)).toEqual({})
  })

  it.each([
    [{ name: ' ' }, 'name'],
    [{ description: '' }, 'description'],
    [{ price: '' }, 'price'],
    [{ price: '0' }, 'price'],
    [{ price: '-1' }, 'price'],
    [{ price: '1.999' }, 'price'],
    [{ price: 'abc' }, 'price'],
    [{ stock: '-1' }, 'stock'],
    [{ stock: '1.5' }, 'stock'],
    [{ productTypeId: '' }, 'productTypeId'],
  ])('rechaza %o', (change, field) => {
    expect(validateProduct({ ...valid, ...change })).toHaveProperty(field)
  })
})

describe('parseToken', () => {
  it('devuelve el usuario de un token vigente', () => {
    const exp = Math.floor(Date.now() / 1000) + 60
    expect(parseToken(token({ email: 'a@b.com', role: 'Admin', exp }))).toMatchObject({ email: 'a@b.com', role: 'Admin' })
  })

  it('rechaza tokens expirados o mal formados', () => {
    expect(parseToken(token({ exp: 1 }))).toBeNull()
    expect(parseToken('basura')).toBeNull()
  })
})
