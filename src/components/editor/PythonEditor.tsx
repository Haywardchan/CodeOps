import React, { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { oneDark } from '@codemirror/theme-one-dark';
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view';
import { StateField } from '@codemirror/state';

interface PythonEditorProps {
  value: string;
  onChange?: (val: string) => void;
  readOnly?: boolean;
  activeLine?: number | null;
  height?: string;
  minHeight?: string;
  className?: string;
}

function createActiveLineExtension(activeLine: number | null | undefined) {
  return StateField.define<DecorationSet>({
    create(state) {
      if (!activeLine || activeLine < 1 || activeLine > state.doc.lines) {
        return Decoration.none;
      }
      const line = state.doc.line(activeLine);
      return Decoration.set([
        Decoration.line({ attributes: { class: 'cm-active-trace-line' } }).range(line.from),
      ]);
    },
    update(deco, tr) {
      if (!activeLine || activeLine < 1 || activeLine > tr.state.doc.lines) {
        return Decoration.none;
      }
      const line = tr.state.doc.line(activeLine);
      return Decoration.set([
        Decoration.line({ attributes: { class: 'cm-active-trace-line' } }).range(line.from),
      ]);
    },
    provide: (f) => EditorView.decorations.from(f),
  });
}

export const PythonEditor: React.FC<PythonEditorProps> = ({
  value,
  onChange,
  readOnly = false,
  activeLine = null,
  height,
  minHeight = '140px',
  className = '',
}) => {
  const extensions = useMemo(() => {
    const base = [
      python(),
      EditorView.lineWrapping,
      EditorView.theme({
        '&': {
          fontSize: '13px',
          backgroundColor: '#0b101b',
        },
        '.cm-gutters': {
          backgroundColor: '#0b101b',
          borderRight: '1px solid #1e293b',
          color: '#64748b',
        },
        '.cm-content': {
          padding: '8px 0',
        },
      }),
    ];
    if (activeLine && activeLine > 0) {
      base.push(createActiveLineExtension(activeLine));
    }
    return base;
  }, [activeLine]);

  return (
    <div className={`overflow-hidden rounded-lg border border-slate-800 bg-[#0b101b] ${className}`}>
      <CodeMirror
        value={value}
        height={height}
        minHeight={minHeight}
        theme={oneDark}
        extensions={extensions}
        editable={!readOnly}
        readOnly={readOnly}
        onChange={(val) => onChange?.(val)}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLineGutter: !readOnly,
          highlightActiveLine: !readOnly,
          foldGutter: false,
          autocompletion: true,
          indentOnInput: true,
          tabSize: 4,
        }}
      />
    </div>
  );
};
