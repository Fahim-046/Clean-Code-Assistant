'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Folder, FileText } from 'lucide-react'

interface TreeNode {
  name: string
  children?: TreeNode[]
}

const parseArchitecture = (architecture: string): TreeNode[] => {
  const lines = architecture.split('\n').filter(line => line.trim() !== '')
  if (!lines.length) {
    return []
  }

  const getIndentation = (line: string): number => {
    // Matches the whitespace and tree characters at the beginning of the line.
    const match = line.match(/^[│├└─\s]*/)
    // A more reliable way to measure depth is by character count of the prefix.
    // Different prefixes might have different visual lengths but character count is more consistent.
    // We can normalize by replacing box-drawing characters with a placeholder to count them.
    return match ? match[0].length : 0
  }

  const rootNodes: TreeNode[] = []
  const nodeStack: { node: TreeNode; indentation: number }[] = []

  lines.forEach(line => {
    const indentation = getIndentation(line)
    const name = line.replace(/^[│├└─\s]*/, '').trim()
    const node: TreeNode = { name, children: [] }

    if (name === '') return;

    // Pop from stack until we find the parent of the current node.
    while (nodeStack.length > 0 && nodeStack[nodeStack.length - 1].indentation >= indentation) {
      nodeStack.pop()
    }

    const parent = nodeStack.length > 0 ? nodeStack[nodeStack.length - 1].node : null

    if (parent) {
      parent.children?.push(node)
    } else {
      // If no parent on the stack, it's a root node.
      rootNodes.push(node)
    }
    
    nodeStack.push({ node, indentation })
  })

  // Clean up empty children arrays
  const cleanTree = (nodes: TreeNode[]) => {
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        cleanTree(node.children)
      } else if (node.children?.length === 0) {
        // If a folder has no children, it's just a folder, not a parent.
        // so we don't need the children array.
        if (node.name.endsWith('/')) {
            delete node.children
        } else if (!node.name.includes('.')) { // Heuristic for folders without trailing slash
            delete node.children
        } else {
            delete node.children
        }
      }
    })
  }
  
  cleanTree(rootNodes);
  
  return rootNodes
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
