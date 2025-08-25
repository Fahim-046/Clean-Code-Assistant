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
  const lines = architecture.split('\n').filter(line => line.trim() !== '');
  if (lines.length === 0) return [];

  const root: TreeNode[] = [];
  const pathStack: { node: TreeNode; depth: number }[] = [];

  // The first line is always a root.
  const firstLine = lines[0].trim();
  const rootNode: TreeNode = { name: firstLine, children: [] };
  root.push(rootNode);
  pathStack.push({ node: rootNode, depth: 0 });

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const depthMatch = line.match(/^\s*[├│└─\s]*/);
    const prefix = depthMatch ? depthMatch[0] : '';
    
    // Calculate depth based on the visual structure of the tree string
    const depth = (prefix.replace(/[├└]/g, '│').split('│').length - 1);
    
    const name = line.replace(/^\s*[├│└─\s]*/, '').trim();
    const node: TreeNode = { name };

    while (pathStack.length > 0 && pathStack[pathStack.length - 1].depth >= depth) {
      pathStack.pop();
    }

    const parent = pathStack.length > 0 ? pathStack[pathStack.length - 1].node : rootNode;
    
    if (parent) {
       if (!parent.children) {
         parent.children = [];
       }
       parent.children.push(node);
    } 

    pathStack.push({ node, depth });
  }

  return root;
};



// Recursive component to render the tree
const Tree = ({ nodes }: { nodes: TreeNode[] }) => {
  return (
    <div className="space-y-2">
      {nodes.map((node, index) => (
        <div key={index}>
          <div className="flex items-center gap-2">
            {node.children || node.name.endsWith('/') ? (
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
