'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Folder, FileText } from 'lucide-react'

interface TreeNode {
  name: string
  children?: TreeNode[]
}

// Function to parse the text into a tree structure
const parseArchitecture = (architecture: string): TreeNode[] => {
  const lines = architecture.split('\n').filter(line => line.trim() !== '')
  const root: TreeNode[] = []
  const pathStack: (TreeNode | null)[] = [null] // Use null for root level

  lines.forEach(line => {
    const depthMatch = line.match(/^(\s*)/)
    const depth = depthMatch ? depthMatch[1].replace(/│/g, ' ').replace(/[├└]/g, '─').replace(/[─]/g, ' ').length / 2 : 0

    const name = line.replace(/^\s*[├│└─\s]*/, '').trim()
    const node: TreeNode = { name }

    while (depth < pathStack.length - 1) {
      pathStack.pop()
    }

    const parent = pathStack[pathStack.length - 1]
    if (parent) {
      if (!parent.children) {
        parent.children = []
      }
      parent.children.push(node)
    } else {
      root.push(node)
    }

    if (name.endsWith('/')) {
      pathStack.push(node)
    }
  })

  return root
}


// Recursive component to render the tree
const Tree = ({ nodes }: { nodes: TreeNode[] }) => {
  return (
    <div className="space-y-2">
      {nodes.map((node, index) => (
        <div key={index}>
          <div className="flex items-center gap-2">
            {node.children ? (
              <Folder className="h-4 w-4 text-blue-500" />
            ) : (
              <FileText className="h-4 w-4 text-muted-foreground" />
            )}
            <span className="font-mono text-sm">{node.name}</span>
          </div>
          {node.children && <div className="pl-6 border-l border-dashed border-border ml-2"><Tree nodes={node.children} /></div>}
        </div>
      ))}
    </div>
  )
}


export function ArchitectureDisplay({ architecture }: { architecture: string }) {
  const [copied, setCopied] = useState(false)
  const tree = parseArchitecture(architecture);

  const handleCopy = () => {
    navigator.clipboard.writeText(architecture)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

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
        <div className="rounded-md bg-background p-4 text-sm overflow-x-auto">
          <Tree nodes={tree} />
        </div>
      </CardContent>
    </Card>
  )
}
