"use client"

import { useActionState } from "react" // Alterado de "react-dom" para "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { submitChapa } from "@/app/actions" // Import the server action

export function HomeFormClient() {
  // useActionState to handle the server action's state and errors
  const [state, formAction, isPending] = useActionState(submitChapa, null)

  return (
    <Card className="w-full max-w-md shadow-lg hover:shadow-xl transition-shadow duration-300 animate-fade-in">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-extrabold text-blue-700">Colaborador +</CardTitle>
        <CardDescription className="text-gray-600">Acesse suas consultas de colaborador.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={formAction} className="space-y-6">
          <div className="grid w-full items-center gap-2">
            <Label htmlFor="chapa" className="text-lg font-medium text-gray-700">
              Número da Chapa
            </Label>
            <Input
              id="chapa"
              name="chapa"
              placeholder="Ex: 220001234"
              required
              className="h-12 text-base border-gray-300 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200"
              disabled={isPending} // Disable input while submitting
            />
          </div>
          {state?.error && (
            <p className="text-red-500 text-center text-sm" role="alert">
              {state.error}
            </p>
          )}
          <Button
            type="submit"
            className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700 transition-colors duration-200 shadow-md hover:shadow-lg"
            disabled={isPending} // Disable button while submitting
          >
            {isPending ? "Consultando..." : "Consultar"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
