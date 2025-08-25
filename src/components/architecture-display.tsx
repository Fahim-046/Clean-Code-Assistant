'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Folder, FileText } from 'lucide-react'

const renderTree = (lines: string[]) => {
  return lines.map((line, index) => {
    // Determine indentation level
    const indentationMatch = line.match(/^\s*([├│└─\s]*)/)
    const indentation = indentationMatch ? indentationMatch[1].length : 0
    const paddingLeft = indentation * 10

    // Clean the line for display
    const cleanLine = line.replace(/^\s*[├│└─\s]*/, '')

    // Determine if it's a folder or file
    const isFolder = cleanLine.endsWith('/') || !cleanLine.includes('.')
    const Icon = isFolder ? Folder : FileText
    const iconColor = isFolder ? 'text-blue-500' : 'text-muted-foreground'

    return (
      <div key={index} style={{ paddingLeft: `${paddingLeft}px` }} className="flex items-center gap-2">
        <Icon className={`h-4 w-4 shrink-0 ${iconColor}`} />
        <span className="font-mono text-sm">{cleanLine}</span>
      </div>
    )
  })
}

export function ArchitectureDisplay({ architecture }: { architecture: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(architecture)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  // Sanitize and split the architecture string
  const lines = architecture
    .split('\n')
    .map(line => line.trimEnd())
    .filter(line => line.trim() !== '')

  return (
    <Card className="mt-6 bg-secondary/50 animate-in fade-in-50 duration-500">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-headline">Suggested Architecture</CardTitle>
        <Button variant="ghost" size="icon" onClick={handleCopy} aria-label="Copy to clipboard">
          {copied ? (
            <Check className="h-4 w-4 text-green-500" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 rounded-md bg-background p-4 text-sm overflow-x-auto">
          {renderTree(lines)}
        </div>
      </CardContent>
    </Card>
  )
}
