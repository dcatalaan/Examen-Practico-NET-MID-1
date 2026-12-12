import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ErrorAlert } from '@/components/ErrorAlert'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { api } from '../api'
import { useAuth } from '../token'

const currency = new Intl.NumberFormat('es-SV', { style: 'currency', currency: 'USD' })

function DeleteButton({ product, onConfirm }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" size="icon-sm" aria-label={`Eliminar ${product.name}`}>
          <Trash2 />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
          <AlertDialogDescription>Se eliminará "{product.name}". Esta acción no se puede deshacer.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => onConfirm(product)}>Eliminar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default function Products() {
  const { isAdmin } = useAuth()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/api/products')
      .then(setProducts)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const remove = async (product) => {
    try {
      await api(`/api/products/${product.id}`, { method: 'DELETE' })
      setProducts((list) => list.filter((p) => p.id !== product.id))
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Productos</CardTitle>
        {isAdmin && (
          <CardAction>
            <Button asChild>
              <Link to="/products/new">
                <Plus />
                Nuevo producto
              </Link>
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="grid gap-4">
        <ErrorAlert message={error} />
        {loading ? (
          <p className="text-sm text-muted-foreground">Cargando...</p>
        ) : products.length === 0 ? (
          <p className="text-sm text-muted-foreground">No hay productos registrados.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Descripción</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Precio</TableHead>
                <TableHead className="text-right">Stock</TableHead>
                {isAdmin && <TableHead className="w-24" />}
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.id}>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell className="max-w-xs truncate text-muted-foreground">{p.description}</TableCell>
                  <TableCell><Badge variant="outline">{p.productTypeName}</Badge></TableCell>
                  <TableCell className="text-right">{currency.format(p.price)}</TableCell>
                  <TableCell className="text-right">{p.stock}</TableCell>
                  {isAdmin && (
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="icon-sm" asChild>
                          <Link to={`/products/${p.id}/edit`} aria-label={`Editar ${p.name}`}><Pencil /></Link>
                        </Button>
                        <DeleteButton product={p} onConfirm={remove} />
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
