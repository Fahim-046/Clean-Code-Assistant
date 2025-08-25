import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ProjectForm } from "@/components/project-form"
import { LayoutTemplate } from "lucide-react"

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 font-body">
      <main className="flex w-full max-w-2xl flex-col items-center">
        <Card className="w-full shadow-lg border-2 border-transparent hover:border-primary/20 transition-all duration-300">
          <CardHeader className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-4">
              <LayoutTemplate className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-3xl font-headline tracking-tight">StructureForge</CardTitle>
            <CardDescription className="text-md pt-2">
              Instantly scaffold your project with a clean architecture. Just enter a name to begin.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProjectForm />
          </CardContent>
        </Card>
        <footer className="mt-8 text-center text-sm text-muted-foreground">
          <p>Powered by Firebase Genkit</p>
        </footer>
      </main>
    </div>
  )
}
