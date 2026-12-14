import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, Loader2, Store } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Navigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'

import { TextField } from '@/components/forms/TextField'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FieldGroup } from '@/components/ui/field'
import { useAuth } from '@/hooks/useAuth'
import { loginSchema } from '@/schemas/loginSchema'

/** Only allow redirects to paths inside this app (no "//evil.com" open redirects). */
function safeRedirect(value) {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const [searchParams] = useSearchParams()
  const redirectTo = safeRedirect(searchParams.get('redirect'))

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: '', password: '' },
    // Validate on submit, then live while correcting. Validating on blur would insert error
    // text that moves the submit button between mouse-down and mouse-up, swallowing the click.
    mode: 'onSubmit',
  })

  const loginMutation = useMutation({
    mutationFn: login,
    onSuccess: (user) => toast.success(`Welcome, ${user.fullName}`),
    onError: (error) => {
      Object.entries(error.fieldErrors ?? {}).forEach(([field, message]) =>
        form.setError(field, { type: 'server', message }),
      )
      form.resetField('password')
    },
  })

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  const serverError = loginMutation.error
  const showServerError = serverError && Object.keys(serverError.fieldErrors ?? {}).length === 0

  return (
    <div className="flex min-h-svh items-center justify-center bg-muted/40 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="items-center text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Store className="size-6" />
          </div>
          <CardTitle className="text-xl">Demo POS</CardTitle>
          <CardDescription>Log in to start selling</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit((values) => loginMutation.mutate(values))} noValidate>
            <FieldGroup>
              {showServerError && (
                <Alert variant="destructive">
                  <AlertCircle />
                  <AlertDescription>{serverError.message}</AlertDescription>
                </Alert>
              )}
              <TextField
                control={form.control}
                name="username"
                label="Username"
                autoComplete="username"
                autoFocus
              />
              <TextField
                control={form.control}
                name="password"
                label="Password"
                type="password"
                autoComplete="current-password"
              />
              <Button type="submit" className="w-full" disabled={loginMutation.isPending}>
                {loginMutation.isPending && <Loader2 className="animate-spin" />}
                Log in
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
