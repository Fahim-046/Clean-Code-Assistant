'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Copy, Check, Folder, FileText, ChevronDown, ChevronRight } from 'lucide-react'

interface TreeNode {
  name: string
  children?: TreeNode[]
  level: number
}

const parseJsonArchitecture = (jsonString: string): TreeNode[] => {
  try {
    const data = JSON.parse(jsonString);
    const buildTree = (obj: any, level = 0): TreeNode[] => {
      return Object.entries(obj).map(([key, value]) => {
        if (typeof value === 'string') {
          // It's a file with a description
          const fileName = `${key}: ${value}`;
          return { name: fileName, level };
        }
        if (typeof value === 'object' && value !== null) {
          // It's a directory
          return {
            name: key,
            level: level,
            children: buildTree(value, level + 1),
          };
        }
        return { name: key, level }; // Fallback for simple key
      });
    };
    return buildTree(data);
  } catch (error) {
    console.error("Failed to parse JSON architecture:", error);
    return []; // Return empty if JSON is invalid
  }
};


const parsePlainTextArchitecture = (architecture: string): TreeNode[] => {
  const lines = architecture.split('\n').filter(line => line.trim() !== '');
  if (lines.length === 0) return [];

  const rootNodes: TreeNode[] = [];
  const nodeStack: TreeNode[] = [];

  const getIndentation = (line: string) => line.search(/\S|$/);

  lines.forEach(line => {
    const indentation = getIndentation(line);
    const name = line.trim().replace(/^[│├└─]*/, '').trim();
    if (!name) return;

    const node: TreeNode = { name, children: [], level: 0 }; // level will be determined by stack depth

    while (nodeStack.length > 0 && getIndentation(lines[nodeStack[nodeStack.length - 1].level]) >= indentation) {
      nodeStack.pop();
    }
    
    const parent = nodeStack.length > 0 ? nodeStack[nodeStack.length - 1] : null;

    if (parent) {
      parent.children!.push(node);
    } else {
      rootNodes.push(node);
    }
    
    node.level = lines.indexOf(line); // Use line index as a unique ID for the level
    nodeStack.push(node);
  });
  
  // Clean up empty children arrays from files
    const cleanTree = (nodes: TreeNode[]) => {
        nodes.forEach(node => {
            if (node.children) {
                if (node.children.length === 0) {
                    // Check if it's likely a file or an empty folder
                    if (node.name.includes('.') || !node.name.endsWith('/')) {
                        delete node.children;
                    }
                } else {
                    cleanTree(node.children);
                }
            }
        });
    };

    cleanTree(rootNodes);
    return rootNodes;
};

const parseArchitecture = (architecture: string): TreeNode[] => {
  const trimmedArch = architecture.trim();
  if (trimmedArch.startsWith('{') && trimmedArch.endsWith('}')) {
    try {
      // Attempt to parse as JSON, if it works, use the JSON parser
      JSON.parse(trimmedArch);
      return parseJsonArchitecture(trimmedArch);
    } catch (e) {
      // Not valid JSON, fall back to plain text
      return parsePlainTextArchitecture(architecture);
    }
  }
  return parsePlainTextArchitecture(architecture);
};

// Recursive component to render the tree
const Tree = ({ nodes }: { nodes: TreeNode[] }) => {
  const [openNodes, setOpenNodes] = useState<Record<string, boolean>>({});

  const toggleNode = (name: string) => {
    setOpenNodes(prev => ({...prev, [name]: !prev[name]}));
  }

  // Open all nodes by default
  React.useEffect(() => {
    const defaultOpenState: Record<string, boolean> = {};
    const setOpen = (nodes: TreeNode[]) => {
      nodes.forEach(node => {
        if (node.children && node.children.length > 0) {
          defaultOpenState[node.name] = true;
          setOpen(node.children);
        }
      });
    };
    setOpen(nodes);
    setOpenNodes(defaultOpenState);
  }, [nodes]);


  const renderNode = (node: TreeNode, index: number) => {
    const isFolder = node.children && node.children.length > 0;
    const isOpen = openNodes[node.name];

    return (
      <div key={`${node.name}-${index}`}>
        <div 
          className="flex items-center gap-2 cursor-pointer py-1 hover:bg-muted/50 rounded-md" 
          onClick={() => isFolder && toggleNode(node.name)}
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
            {node.children!.map(renderNode)}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-1">
      {nodes.map(renderNode)}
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
