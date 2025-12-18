"use client"

import { useEffect, useRef } from "react"

interface CodeEditorProps {
  value: string
  onChange?: (value: string) => void
  language?: string
  readOnly?: boolean
  className?: string
}

export function CodeEditor({ value, onChange, language = "javascript", readOnly = false, className = "" }: CodeEditorProps) {
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const highlightRef = useRef<HTMLPreElement>(null)

  useEffect(() => {
    if (!editorRef.current || !highlightRef.current) return

    const editor = editorRef.current
    const highlight = highlightRef.current

    const updateHighlight = () => {
      const lines = editor.value.split('\n')
      const highlighted = lines.map((line, index) => {
        const lineNumber = (index + 1).toString().padStart(3, ' ')
        let highlightedLine = line
        
        if (language === "javascript" || language === "json") {
          highlightedLine = line
            .replace(/(\/\/.*)/g, '<span class="text-green-600">$1</span>')
            .replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-green-600">$1</span>')
            .replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '<span class="text-orange-500">$&</span>')
            .replace(/\b(function|const|let|var|if|else|for|while|return|async|await|try|catch|finally|throw|new|class|extends|import|export|from|default)\b/g, '<span class="text-blue-600 font-semibold">$1</span>')
            .replace(/\b(true|false|null|undefined)\b/g, '<span class="text-purple-600">$1</span>')
            .replace(/\b(\d+\.?\d*)\b/g, '<span class="text-blue-500">$1</span>')
        } else if (language === "json") {
          highlightedLine = line
            .replace(/(["'])(?:(?=(\\?))\2.)*?\1/g, '<span class="text-orange-500">$&</span>')
            .replace(/\b(true|false|null)\b/g, '<span class="text-purple-600">$1</span>')
            .replace(/\b(\d+\.?\d*)\b/g, '<span class="text-blue-500">$1</span>')
        }

        return `<span class="text-gray-400 mr-4 select-none">${lineNumber}</span>${highlightedLine || ' '}`
      }).join('\n')

      highlight.innerHTML = highlighted
    }

    const handleScroll = () => {
      if (highlightRef.current) {
        highlightRef.current.scrollTop = editor.scrollTop
        highlightRef.current.scrollLeft = editor.scrollLeft
      }
    }

    const handleInput = () => {
      updateHighlight()
      if (onChange) {
        onChange(editor.value)
      }
    }

    editor.addEventListener('input', handleInput)
    editor.addEventListener('scroll', handleScroll)
    updateHighlight()

    return () => {
      editor.removeEventListener('input', handleInput)
      editor.removeEventListener('scroll', handleScroll)
    }
  }, [value, language, onChange])

  return (
    <div className={`relative ${className}`}>
      <pre
        ref={highlightRef}
        className="absolute top-0 left-0 w-full h-full p-3 font-mono text-sm leading-6 pointer-events-none overflow-auto whitespace-pre-wrap break-words"
        style={{ 
          color: 'transparent',
          zIndex: 1,
          margin: 0,
          border: 'none',
          background: 'transparent'
        }}
      />
      <textarea
        ref={editorRef}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        readOnly={readOnly}
        className="relative w-full h-full p-3 font-mono text-sm leading-6 bg-transparent text-gray-900 resize-none outline-none overflow-auto whitespace-pre-wrap break-words"
        style={{ 
          caretColor: '#111827',
          zIndex: 2,
          tabSize: 2
        }}
        spellCheck={false}
      />
    </div>
  )
}

