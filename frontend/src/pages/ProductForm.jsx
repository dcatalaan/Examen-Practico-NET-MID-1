import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ErrorAlert } from '@/components/ErrorAlert'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { api } from '../api'
import { validateProduct } from '../validation'

const empty = { name: '', description: '', price: '', stock: '', productTypeId: '' }

export default function ProductForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [types, setTypes] = useState([])
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api('/api/product-types').then(setTypes).catch((err) => setError(err.message))
    if (!id) return
    api(`/api/products/${id}`)
      .then((p) => setForm({
        name: p.name,
        description: p.description,
        price: String(p.price),
        stock: String(p.stock),
        productTypeId: String(p.productTypeId),
      }))
      .catch((err) => setError(err.message))
  }, [id])

  const set = (name, value) => setForm((f) => ({ ...f, [name]: value }))
  const change = (e) => set(e.target.name, e.target.value)

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const validation = validateProduct(form)
    setErrors(validation)
    if (Object.keys(validation).length) return
    setSaving(true)
    try {
      await api(id ? `/api/products/${id}` : '/api/products', {
        method: id ? 'PUT' : 'POST',
        body: {
          name: form.name.trim(),
          description: form.description.trim(),
          price: Number(form.price),
          stock: Number(form.stock),
          productTypeId: Number(form.productTypeId),
        },
      })
      navigate('/products')
    } catch (err) {
      setError(err.message)
      setSaving(false)
    }
  }

  return (
    <Card className="mx-auto max-w-2xl">
      <CardHeader>
        <CardTitle className="text-xl">{id ? 'Editar producto' : 'Nuevo producto'}</CardTitle>
      </CardHeader>
      <form onSubmit={submit} noValidate className="grid gap-6">
        <CardContent className="grid gap-4">
          <ErrorAlert message={error} />
          <FormField id="name" label="Nombre" error={errors.name}>
            <Input id="name" name="name" maxLength={150} aria-invalid={!!errors.name} value={form.name} onChange={change} />
          </FormField>
          <FormField id="description" label="Descripción" error={errors.description}>
            <Textarea id="description" name="description" maxLength={1000} rows={3} aria-invalid={!!errors.description} value={form.description} onChange={change} />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="price" label="Precio" error={errors.price}>
              <Input id="price" name="price" inputMode="decimal" aria-invalid={!!errors.price} value={form.price} onChange={change} />
            </FormField>
            <FormField id="stock" label="Stock" error={errors.stock}>
              <Input id="stock" name="stock" inputMode="numeric" aria-invalid={!!errors.stock} value={form.stock} onChange={change} />
            </FormField>
          </div>
          <FormField id="productTypeId" label="Tipo de producto" error={errors.productTypeId}>
            <Select value={form.productTypeId} onValueChange={(v) => set('productTypeId', v)}>
              <SelectTrigger id="productTypeId" className="w-full" aria-invalid={!!errors.productTypeId}>
                <SelectValue placeholder="Seleccione..." />
              </SelectTrigger>
              <SelectContent>
                {types.map((t) => <SelectItem key={t.id} value={String(t.id)}>{t.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </FormField>
        </CardContent>
        <CardFooter className="justify-end gap-2">
          <Button variant="outline" asChild>
            <Link to="/products">Cancelar</Link>
          </Button>
          <Button type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</Button>
        </CardFooter>
      </form>
    </Card>
  )
}
