'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { generateArchitecture } from '@/app/actions'
import { Button } from '@/components/ui/button'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { ArchitectureDisplay } from '@/components/architecture-display'
import { Loader2, Sparkles, Terminal } from 'lucide-react'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const formSchema = z.object({
  projectName: z.string().min(3, {
    message: 'Project name must be at least 3 characters.',
  }),
  framework: z.string({
    required_error: 'Please select a framework.',
  }),
})

function LoadingSkeleton() {
  return (
    <Card className="mt-6 bg-secondary/50">
      <CardHeader className="flex flex-row items-center justify-between">
        <Skeleton className="h-6 w-1/2" />
        <Skeleton className="h-8 w-8 rounded-md" />
      </CardHeader>
      <CardContent>
        <div className="space-y-3 rounded-md bg-background p-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-3/4" />
          </div>
          <div className="flex items-center gap-2 pl-5">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <div className="flex items-center gap-2 pl-5">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="flex items-center gap-2 pl-10">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-1/3" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-4" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function ProjectForm() {
  const [result, setResult] = useState<{ architecture?: string; error?: string } | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      projectName: '',
      framework: 'nextjs',
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    setResult(null)
    const res = await generateArchitecture(values.projectName, values.framework)
    setResult(res)
    setIsLoading(false)
  }

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="projectName"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">Project Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., 'SaaS Platform with AI'" {...field} className="h-12 text-base" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="framework"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Framework</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger className="h-12 text-base">
                      <SelectValue placeholder="Select a framework" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="nextjs">Next.js</SelectItem>
                    <SelectItem value="flutter">Flutter</SelectItem>
                    <SelectItem value="android-compose">Android (Compose)</SelectItem>
                    <SelectItem value="ios-swiftui">iOS (SwiftUI)</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" disabled={isLoading} className="w-full text-lg py-6">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Forging...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Forge Architecture
              </>
            )}
          </Button>
        </form>
      </Form>

      {isLoading && <LoadingSkeleton />}

      {result?.error && (
        <Alert variant="destructive" className="animate-in fade-in-50">
          <Terminal className="h-4 w-4" />
          <AlertTitle>Generation Failed</AlertTitle>
          <AlertDescription>{result.error}</AlertDescription>
        </Alert>
      )}
      {result?.architecture && <ArchitectureDisplay architecture={result.architecture} />}
    </div>
  )
}
