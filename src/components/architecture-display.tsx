
'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Folder, FileText, ChevronDown, ChevronRight } from 'lucide-react'

interface TreeNode {
  name: string
  children?: TreeNode[]
}

const parseJsonArchitecture = (jsonString: string): TreeNode[] => {
  try {
    const data = JSON.parse(jsonString);
    const buildTree = (obj: any): TreeNode[] => {
      return Object.entries(obj).map(([key, value]) => {
        if (typeof value === 'string') {
          return { name: value ? `${key}: ${value}`: key };
        }
        if (Array.isArray(value)) {
           return { name: key, children: value.map(item => ({name: item})) };
        }
        if (typeof value === 'object' && value !== null) {
          return {
            name: key,
            children: buildTree(value),
          };
        }
        return { name: key };
      });
    };
    return buildTree(data);
  } catch (error) {
    console.error("Failed to parse JSON architecture:", error);
    return [];
  }
};

const parsePlainTextArchitecture = (architecture: string): TreeNode[] => {
  const lines = architecture.trim().split('\n');
  if (lines.length === 0) return [];

  const getIndentLevel = (line: string): number => {
    // A more reliable way to determine indent level from tree prefixes
    const prefixMatch = line.match(/^[│├└\s─]*/);
    if (!prefixMatch) return 0;
    const prefix = prefixMatch[0];
    // Count the number of vertical bars or segment connectors which indicates depth.
    // Each '├──' or '└──' is preceded by '│   ' for each level of depth.
    return (prefix.split('├──').length - 1) + (prefix.split('└──').length - 1) + (prefix.split('│').length - 1);
  };
  
  const getCleanName = (line: string): string => {
    return line.replace(/^[│├└\s─]*/, '').trim();
  }

  const firstLine = lines.shift()?.trim();
  if (!firstLine) return [];

  const rootNode: TreeNode = { name: firstLine };
  const stack: { node: TreeNode; level: number }[] = [{ node: rootNode, level: -1 }];

  lines.forEach(line => {
    if (!line.trim()) return;

    const level = getIndentLevel(line);
    const name = getCleanName(line);
    const node: TreeNode = { name };

    while (stack.length > 0 && stack[stack.length - 1].level >= level) {
      stack.pop();
    }

    const parent = stack[stack.length - 1].node;
    if (parent) {
        if (!parent.children) {
            parent.children = [];
        }
        parent.children.push(node);
    }
    
    stack.push({ node, level });
  });

  return [rootNode];
};

const parseArchitecture = (architecture: string): TreeNode[] => {
  const trimmedArch = architecture.trim();
  if (trimmedArch.startsWith('{') && trimmedArch.endsWith('}')) {
    try {
      // It might be JSON, let's try parsing it.
      JSON.parse(trimmedArch);
      return parseJsonArchitecture(trimmedArch);
    } catch (e) {
      // Fallback to plain text if JSON parsing fails
      return parsePlainTextArchitecture(architecture);
    }
  }
  return parsePlainTextArchitecture(architecture);
};

// Recursive component to render the tree
const Tree = ({ nodes, path = 'root' }: { nodes: TreeNode[]; path?: string }) => {
  const [openNodes, setOpenNodes] = useState<Record<string, boolean>>({});

  const toggleNode = (nodePath: string) => {
    setOpenNodes(prev => ({...prev, [nodePath]: !prev[nodePath]}));
  }

  // Open all nodes by default when the component mounts or nodes change
  useEffect(() => {
    const defaultOpenState: Record<string, boolean> = {};
    const setOpenRecursively = (nodes: TreeNode[], currentPath: string) => {
      nodes.forEach((node, index) => {
        if (node.children && node.children.length > 0) {
          const nodePath = `${currentPath}-${node.name}-${index}`;
          defaultOpenState[nodePath] = true;
          setOpenRecursively(node.children, nodePath);
        }
      });
    };
    setOpenRecursively(nodes, path);
    setOpenNodes(defaultOpenState);
  }, [nodes, path]);


  const renderNode = (node: TreeNode, index: number, currentPath: string) => {
    const isFolder = node.children && node.children.length > 0;
    const nodePath = `${currentPath}-${node.name}-${index}`;
    const isOpen = openNodes[nodePath];

    return (
      <div key={nodePath}>
        <div 
          className="flex items-center gap-2 cursor-pointer py-1 hover:bg-muted/50 rounded-md" 
          onClick={() => isFolder && toggleNode(nodePath)}
        >
          {isFolder ? (
            isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />
          ) : (
            <div className="w-4"></div> // Placeholder for alignment
          )}

          {isFolder ? (
            <Folder className="h-4 w-4 text-blue-500" />
          ) : (
            <FileText className="h-4 w-4 text-muted-foreground" />
          )}
          <span className="font-mono text-sm">{node.name}</span>
        </div>
        {isFolder && isOpen && (
          <div className="pl-6 border-l border-dashed border-border ml-4">
            <Tree nodes={node.children!} path={nodePath} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {nodes.map((node, index) => renderNode(node, index, path))}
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
          {tree.length > 0 ? <Tree nodes={tree} /> : <p className="text-muted-foreground">Could not parse the generated structure.</p>}
        </div>
      </CardContent>
    </Card>
  )
}
