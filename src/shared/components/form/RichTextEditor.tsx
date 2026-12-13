import { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  LinearProgress,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { overlayPaperStyles } from 'app/theme/styles/overlays';
import * as katex from 'katex';
import 'katex/dist/katex.min.css';
import type Quill from 'quill';
import 'quill/dist/quill.snow.css';
import DialogHeader from 'shared/components/common/DialogHeader';
import { sanitizeRichHtml } from 'shared/lib/safeHtml';

declare global {
  interface Window {
    katex?: typeof katex;
  }
}

interface RichTextEditorProps {
  ariaLabel?: string;
  ariaInvalid?: boolean;
  value: string;
  onChange: (value: string) => void;
  onDocumentChange?: (value: { html: string; delta: string }) => void;
  loadErrorText?: string;
  hintText?: string;
  placeholder?: string;
  minHeight?: number;
  compact?: boolean;
  enableMathJax?: boolean;
  mathJaxPromptText?: string;
}

const QUILL_TOOLBAR = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  ['blockquote', 'code-block'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['link'],
  ['clean'],
];
const QUILL_MATHJAX_TOOLBAR = [
  [{ header: [1, 2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  ['blockquote', 'code-block'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['link', 'mathjax'],
  ['clean'],
];
const QUILL_FORMATS = [
  'header',
  'bold',
  'italic',
  'underline',
  'strike',
  'blockquote',
  'code-block',
  'list',
  'code',
  'script',
  'link',
  'formula',
];

const normalizeEditorHtml = (html?: string | null) => {
  const normalized = (html ?? '').trim();

  if (!normalized || normalized === '<p><br></p>') {
    return '';
  }

  return normalized;
};

function importDocument(editor: Quill, html: string) {
  const content = editor.clipboard.convert({ html: sanitizeRichHtml(normalizeEditorHtml(html)) });
  editor.setContents(content, 'silent');
}

// Quill 2 uses editor-only elements for code and lists. Store portable HTML
// so problem statements, blogs and course previews work without editor CSS.
function exportDocument(root: HTMLElement) {
  root.querySelectorAll('.ql-ui, .ql-cursor').forEach((node) => node.remove());
  root.querySelectorAll('.ql-code-block-container').forEach((block) => {
    const pre = document.createElement('pre');
    pre.className = 'ql-syntax';
    pre.textContent = Array.from(block.children, (line) => line.textContent).join('\n');
    block.replaceWith(pre);
  });
  root.querySelectorAll('ol').forEach((original) => {
    let list: HTMLElement | undefined;
    for (const item of Array.from(original.children)) {
      const tag = item.getAttribute('data-list') === 'bullet' ? 'ul' : 'ol';
      if (list?.localName !== tag) {
        list = document.createElement(tag);
        original.before(list);
      }
      item.removeAttribute('data-list');
      list.append(item);
    }
    original.remove();
  });
  return normalizeEditorHtml(sanitizeRichHtml(root.innerHTML));
}

function configureClipboard(editor: Quill) {
  // Keep copy and cut off Quill's semantic HTML exporter (GHSA-v3m3-f69x-jf25).
  // Clone only the current editor selection and apply the same policy as saving.
  editor.clipboard.onCopy = ({ index, length }) => {
    const text = editor.getText(index, length);
    const selection = editor.root.ownerDocument.getSelection();
    if (!selection?.rangeCount) return { text, html: '' };
    const range = selection.getRangeAt(0);
    if (!editor.root.contains(range.commonAncestorContainer)) return { text, html: '' };
    const copy = document.createElement('div');
    copy.append(range.cloneContents());
    return { text, html: exportDocument(copy) };
  };
  const paste = editor.clipboard.onPaste.bind(editor.clipboard);
  editor.clipboard.onPaste = (range, { html, text }) =>
    paste(range, { html: html ? sanitizeRichHtml(html) : undefined, text });
}

const RichTextEditor = ({
  ariaLabel,
  ariaInvalid,
  value,
  onChange,
  onDocumentChange,
  loadErrorText = 'Editor failed to load.',
  hintText,
  placeholder,
  minHeight = 360,
  compact = false,
  enableMathJax = false,
  mathJaxPromptText = 'MathJax formula',
}: RichTextEditorProps) => {
  const { t } = useTranslation();
  const formulaId = useId();
  const hostRef = useRef<HTMLDivElement | null>(null);
  const quillRef = useRef<Quill | null>(null);
  const valueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const onDocumentChangeRef = useRef(onDocumentChange);
  const [isLoading, setIsLoading] = useState(true);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [formulaIndex, setFormulaIndex] = useState<number | null>(null);
  const [expression, setExpression] = useState('');
  const [formulaError, setFormulaError] = useState(false);

  const insertFormula = () => {
    const quill = quillRef.current;
    const formula = expression.trim();
    if (!quill || formulaIndex === null || !formula) return;

    try {
      katex.renderToString(formula, { throwOnError: true });
    } catch {
      setFormulaError(true);
      return;
    }

    quill.insertEmbed(formulaIndex, 'formula', formula, 'user');
    quill.insertText(formulaIndex + 1, ' ', 'user');
    quill.setSelection(formulaIndex + 2, 0, 'user');
    setFormulaIndex(null);
  };

  useEffect(() => {
    onChangeRef.current = onChange;
    onDocumentChangeRef.current = onDocumentChange;
  }, [onChange, onDocumentChange]);

  useEffect(() => {
    const quill = quillRef.current;
    if (isLoading || !quill) return;
    quill.root.setAttribute('role', 'textbox');
    quill.root.setAttribute('aria-multiline', 'true');
    quill.root.setAttribute('aria-label', ariaLabel || t('common.editorTools.content'));
    quill.root.setAttribute('aria-invalid', String(Boolean(ariaInvalid)));
    const toolbar = hostRef.current?.querySelector('.ql-toolbar');
    const controls: Record<string, string> = {
      bold: 'bold',
      italic: 'italic',
      underline: 'underline',
      strike: 'strike',
      blockquote: 'quote',
      'code-block': 'code',
      link: 'link',
      clean: 'clear',
      mathjax: 'formula',
    };
    toolbar?.querySelectorAll('button').forEach((button) => {
      const tool = Object.keys(controls).find((name) => button.classList.contains('ql-' + name));
      const label = tool
        ? t(`common.editorTools.${controls[tool]}`)
        : button.classList.contains('ql-list')
          ? t(`common.editorTools.${button.value === 'ordered' ? 'numbered' : 'bulleted'}`)
          : '';
      if (label) {
        button.setAttribute('aria-label', label);
        button.title = label;
      }
    });
  }, [ariaLabel, ariaInvalid, isLoading, t]);

  useEffect(() => {
    let isMounted = true;
    let handler: (() => void) | null = null;

    window.katex = katex;
    const host = hostRef.current;
    import('quill')
      .then(({ default: Quill }) => {
        if (!isMounted || !host || quillRef.current) {
          return;
        }

        const quillHolder: { current: Quill | null } = { current: null };
        const toolbar = enableMathJax
          ? {
              container: QUILL_MATHJAX_TOOLBAR,
              handlers: {
                mathjax: () => {
                  const quill = quillHolder.current;

                  if (!quill) {
                    return;
                  }

                  // Capture the cursor before focus moves to the dialog.
                  const selection = quill.getSelection(true);
                  const index = selection?.index ?? Math.max(quill.getLength() - 1, 0);
                  setExpression('');
                  setFormulaError(false);
                  setFormulaIndex(index);
                },
              },
            }
          : QUILL_TOOLBAR;

        const container = document.createElement('div');
        host.replaceChildren(container);
        const quill = new Quill(container, {
          theme: 'snow',
          modules: {
            toolbar,
          },
          formats: QUILL_FORMATS,
          placeholder,
        });
        quillHolder.current = quill;
        configureClipboard(quill);

        // Importing content must not focus each editor and scroll a multi-editor form.
        importDocument(quill, valueRef.current);
        handler = () => {
          const nextValue = exportDocument(quill.root.cloneNode(true) as HTMLElement);
          valueRef.current = nextValue;
          onChangeRef.current(nextValue);
          onDocumentChangeRef.current?.({
            html: nextValue,
            delta: JSON.stringify(quill.getContents()),
          });
        };
        quill.on('text-change', handler);
        quillRef.current = quill;
        setIsLoading(false);
      })
      .catch(() => {
        if (!isMounted) {
          return;
        }

        setHasLoadError(true);
        setIsLoading(false);
      });

    return () => {
      isMounted = false;

      if (quillRef.current && handler && typeof quillRef.current.off === 'function') {
        quillRef.current.off('text-change', handler);
      }

      quillRef.current = null;
      host?.replaceChildren();
    };
  }, [enableMathJax, mathJaxPromptText]);

  useEffect(() => {
    if (value === valueRef.current) return;
    valueRef.current = value;
    if (quillRef.current) importDocument(quillRef.current, value);
  }, [value]);

  return (
    <Stack direction="column" spacing={1.25}>
      {isLoading ? <LinearProgress color="primary" /> : null}
      {hasLoadError ? (
        <Alert severity="error">{loadErrorText}</Alert>
      ) : (
        <Box
          sx={{
            border: (theme) => `1px solid ${theme.vars.palette.divider}`,
            borderRadius: (theme) => (theme.preset === 'default' ? 0 : 1),
            bgcolor: 'background.paper',
            '&:focus-within': { borderColor: 'primary.main' },
            '& .ql-snow': { fontFamily: 'inherit', color: 'text.primary' },
            '& .ql-toolbar.ql-snow': {
              border: 0,
              borderBottom: (theme) => `1px solid ${theme.vars.palette.divider}`,
              px: compact ? 1.25 : 2,
              py: compact ? 1 : 1.5,
              bgcolor: 'background.paper',
            },
            '& .ql-toolbar .ql-stroke': { stroke: (theme) => theme.vars.palette.text.secondary },
            '& .ql-toolbar .ql-fill': { fill: (theme) => theme.vars.palette.text.secondary },
            '& .ql-toolbar .ql-picker, & .ql-toolbar button': { color: 'text.secondary' },
            '& .ql-toolbar button:focus-visible, & .ql-picker-label:focus-visible': {
              outline: (theme) => `2px solid ${theme.vars.palette.primary.main}`,
              outlineOffset: 2,
            },
            '& .ql-picker-label:hover, & .ql-picker-item:hover, & .ql-picker-item.ql-selected': {
              color: 'primary.main',
            },
            '& .ql-picker.ql-expanded .ql-picker-label': {
              color: 'text.primary',
              borderColor: 'divider',
            },
            '& .ql-picker-options, & .ql-tooltip': (theme) => ({
              bgcolor: 'background.paper',
              color: 'text.primary',
              borderColor: 'divider',
              boxShadow: theme.shadows[8],
              ...(theme.preset === 'default' ? overlayPaperStyles(theme) : {}),
            }),
            '& .ql-tooltip input[type="text"]': {
              bgcolor: 'background.default',
              color: 'text.primary',
              borderColor: 'divider',
            },
            '& .ql-container.ql-snow': {
              border: 0,
              minHeight,
              fontFamily: 'inherit',
            },
            '& .ql-editor': {
              minHeight,
              fontFamily: 'inherit',
              fontSize: compact ? 14 : 16,
              lineHeight: compact ? 1.65 : 1.75,
              p: compact ? 2 : 3,
            },
            '& .ql-editor.ql-blank::before': {
              left: compact ? 16 : 24,
              right: compact ? 16 : 24,
              color: 'text.secondary',
              fontStyle: 'normal',
              opacity: 0.72,
            },
            '& .ql-toolbar button.ql-mathjax::after': {
              content: '"fx"',
              fontSize: 12,
              fontWeight: 800,
              lineHeight: '24px',
            },
            '& .ql-editor .ql-formula': {
              cursor: 'text',
            },
            '& .ql-toolbar button:hover .ql-stroke, & .ql-toolbar button.ql-active .ql-stroke': {
              stroke: (theme) => theme.vars.palette.primary.main,
            },
            '& .ql-toolbar button:hover .ql-fill, & .ql-toolbar button.ql-active .ql-fill': {
              fill: (theme) => theme.vars.palette.primary.main,
            },
          }}
        >
          <Box ref={hostRef} />
        </Box>
      )}
      {hintText ? (
        <Typography variant="caption" color="text.secondary">
          {hintText}
        </Typography>
      ) : null}
      <Dialog
        open={formulaIndex !== null}
        onClose={() => setFormulaIndex(null)}
        maxWidth="sm"
        fullWidth
        aria-labelledby={`${formulaId}-title`}
      >
        <DialogHeader
          id={`${formulaId}-title`}
          title={mathJaxPromptText}
          onClose={() => setFormulaIndex(null)}
        />
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            multiline
            minRows={3}
            label={mathJaxPromptText}
            value={expression}
            onChange={(event) => {
              setExpression(event.target.value);
              setFormulaError(false);
            }}
            error={formulaError}
            helperText={formulaError ? t('common.invalidFormula') : undefined}
          />
        </DialogContent>
        <DialogActions>
          <Button type="button" onClick={() => setFormulaIndex(null)}>
            {t('common.cancel')}
          </Button>
          <Button
            type="button"
            variant="contained"
            disabled={!expression.trim()}
            onClick={insertFormula}
          >
            {t('common.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default RichTextEditor;
