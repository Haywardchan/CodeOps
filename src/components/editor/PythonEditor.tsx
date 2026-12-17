import React, { useMemo, useRef } from 'react';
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

const TOUCH_KEYS: { label: string; insert: string; cursorOffset?: number; title?: string }[] = [
  { label: 'Tab', insert: '    ', title: 'Indent 4 spaces' },
  { label: '⇤', insert: '__DEDENT__', title: 'Unindent 4 spaces' },
  { label: ':', insert: ':' },
  { label: '=', insert: ' = ' },
  { label: '==', insert: ' == ' },
  { label: '_', insert: '_' },
  { label: '()', insert: '()', cursorOffset: 1 },
  { label: '[]', insert: '[]', cursorOffset: 1 },
  { label: '{}', insert: '{}', cursorOffset: 1 },
  { label: '""', insert: '""', cursorOffset: 1 },
  { label: '+', insert: ' + ' },
  { label: '-', insert: ' - ' },
  { label: '<', insert: ' < ' },
  { label: '>', insert: ' > ' },
  { label: 'in', insert: 'in ' },
  { label: 'return', insert: 'return ' },
];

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
  const viewRef = useRef<EditorView | null>(null);

  const extensions = useMemo(() => {
    const base = [
      python(),
      EditorView.lineWrapping,
      EditorView.contentAttributes.of({
        autocapitalize: 'off',
        autocorrect: 'off',
        spellcheck: 'false',
      }),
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

  const handleTouchKey = (key: (typeof TOUCH_KEYS)[number]) => {
    const view = viewRef.current;
    if (!view) {
      if (key.insert !== '__DEDENT__') {
        onChange?.(`${value}${key.insert}`);
      }
      return;
    }

    const sel = view.state.selection.main;
    if (key.insert === '__DEDENT__') {
      const line = view.state.doc.lineAt(sel.from);
      const leading = line.text.match(/^ {1,4}/)?.[0].length ?? 0;
      if (leading > 0) {
        view.dispatch({
          changes: { from: line.from, to: line.from + leading, insert: '' },
        });
      }
      view.focus();
      return;
    }

    const anchor =
      key.cursorOffset !== undefined ? sel.from + key.cursorOffset : sel.from + key.insert.length;
    view.dispatch({
      changes: { from: sel.from, to: sel.to, insert: key.insert },
      selection: { anchor },
    });
    view.focus();
  };

  return (
    <div className={`overflow-hidden rounded-lg border border-slate-800 bg-[#0b101b] ${className}`}>
      {!readOnly && (
        <div
          aria-label="Touch Python symbols"
          className="no-scrollbar flex items-center gap-1 overflow-x-auto border-b border-slate-800 bg-slate-900/90 px-2 py-1.5 lg:hidden"
        >
          {TOUCH_KEYS.map((k) => (
            <button
              key={k.label}
              type="button"
              title={k.title}
              onPointerDown={(e) => e.preventDefault()}
              onClick={() => handleTouchKey(k)}
              className="shrink-0 rounded border border-slate-700 bg-slate-800 px-2 py-1 font-mono text-xs font-semibold text-sky-200 active:bg-sky-500 active:text-slate-950"
            >
              {k.label}
            </button>
          ))}
        </div>
      )}
      <CodeMirror
        value={value}
        height={height}
        minHeight={minHeight}
        theme={oneDark}
        extensions={extensions}
        editable={!readOnly}
        readOnly={readOnly}
        onCreateEditor={(view) => {
          viewRef.current = view;
        }}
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
