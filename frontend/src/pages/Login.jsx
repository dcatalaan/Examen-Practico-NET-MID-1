import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { ErrorAlert } from '@/components/ErrorAlert'
import { FormField } from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuth } from '../token'
import { validateLogin } from '../validation'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/products" replace />

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    const validation = validateLogin(form)
    setErrors(validation)
    if (Object.keys(validation).length) return
    setLoading(true)
    try {
      await login(form.email.trim(), form.password)
      navigate(location.state?.from ?? '/products', { replace: true })
    } catch (err) {
      setError(err.message)
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Iniciar sesión</CardTitle>
          <CardDescription>Ingrese su email y contraseña</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4" onSubmit={submit} noValidate>
            <ErrorAlert message={error} />
            <FormField id="email" label="Email" error={errors.email}>
              <Input id="email" name="email" type="email" autoComplete="username" aria-invalid={!!errors.email} value={form.email} onChange={change} />
            </FormField>
            <FormField id="password" label="Contraseña" error={errors.password}>
              <Input id="password" name="password" type="password" autoComplete="current-password" aria-invalid={!!errors.password} value={form.password} onChange={change} />
            </FormField>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Ingresando...' : 'Ingresar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
