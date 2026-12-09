import { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import type { BoxProps } from '@mui/material';
import MathJaxView from 'shared/components/base/MathJaxView';
import ClipboardButton from 'shared/components/common/ClipboardButton';
import './RichCodeContent.css';
import { type CopyableCode, formatInlineCode, prepareCodeBlocks } from './prepareCodeBlocks';

interface RichCodeContentProps extends BoxProps {
  rawHtml: string | null | undefined;
  renderMath?: boolean;
  inlineBackticks?: boolean;
}

export default function RichCodeContent({
  className = '',
  inlineBackticks = false,
  ...props
}: RichCodeContentProps) {
  const { t } = useTranslation();
  const copyLabels = { idle: t('common.copyCode'), copied: t('common.copied') };
  const [blocks, setBlocks] = useState<CopyableCode[]>([]);
  const prepare = useCallback(
    (content: HTMLDivElement) => {
      if (inlineBackticks) formatInlineCode(content);
      const result = prepareCodeBlocks(content);
      setBlocks(result.blocks);
      if (!result.highlights.length) return;
      void import('./highlightCode')
        .then(({ highlightCode }) => {
          if (!content.isConnected) return;
          result.highlights.forEach(({ element, text, language }) =>
            highlightCode(element, text, language),
          );
        })
        .catch(() => {});
    },
    [inlineBackticks],
  );

  return (
    <>
      <MathJaxView
        {...props}
        className={`rich-code-content ${className}`}
        onContentReady={prepare}
      />
      {blocks.map(({ controls, text }, index) =>
        createPortal(
          <ClipboardButton text={text} size="small" iconOnly labels={copyLabels} />,
          controls,
          String(index),
        ),
      )}
    </>
  );
}
