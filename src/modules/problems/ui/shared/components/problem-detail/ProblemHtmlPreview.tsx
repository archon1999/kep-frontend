import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Editor from '@monaco-editor/react';
import { Box, Stack, Typography } from '@mui/material';
import type { ProblemDetail } from 'modules/problems/domain/entities/problem.entity';
import { useMonacoTheme } from 'shared/hooks/useMonacoTheme';

interface Props {
  problem: ProblemDetail;
  htmlSource?: string;
  width: number;
  height: number;
  background?: string;
}

export const ProblemHtmlPreview = ({
  problem,
  htmlSource,
  width,
  height,
  background = '#fff',
}: Props) => {
  const { t } = useTranslation();
  const theme = useMonacoTheme();
  const storageKey =
    problem.id <= 1736
      ? `problem-${problem.id}code-editor-codehtml`
      : `template-code-problem-${problem.id}-html`;
  const template = problem.availableLanguages?.find((item) => item.lang === 'html')?.codeTemplate;
  const [guestCode, setGuestCode] = useState(() => {
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  });
  const code = htmlSource ?? guestCode ?? template ?? '';
  const [preview, setPreview] = useState(code);
  const [split, setSplit] = useState(100);
  useEffect(() => {
    const timer = window.setTimeout(() => setPreview(code), 180);
    return () => window.clearTimeout(timer);
  }, [code]);

  // Use the judge's zero margins, box model and image restrictions.
  const document = `<html style="background:${background} !important">
    <head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; base-uri 'none'; form-action 'none'">
    <style>html,body{margin:0 !important}*{box-sizing:border-box}</style></head>
    <body style="overflow:hidden">${preview}</body></html>`;

  const target = problem.image ? (
    <Box
      component="img"
      src={problem.image}
      alt={t('problems.detail.targetLabel')}
      sx={{ display: 'block', width, height, maxWidth: 'none' }}
    />
  ) : null;

  return (
    <Stack direction="column" spacing={2} sx={{ minWidth: 0 }}>
      {htmlSource === undefined && (
        <Editor
          height="400px"
          defaultLanguage="html"
          theme={theme.theme}
          beforeMount={theme.beforeMount}
          value={code}
          onChange={(value) => {
            setGuestCode(value ?? '');
            try {
              localStorage.setItem(storageKey, value ?? '');
            } catch {
              // The local editor still works without storage.
            }
          }}
          options={{ minimap: { enabled: false }, fontSize: 14, tabSize: 2, automaticLayout: true }}
        />
      )}
      <Stack direction="row" flexWrap="wrap" gap={2} sx={{ minWidth: 0 }}>
        <Box sx={{ maxWidth: '100%' }}>
          <Typography variant="subtitle1" fontWeight={600} mb={1}>
            {t('problems.detail.yourOutput')} · {width} × {height}
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Box
              onPointerMove={(event) => {
                if (!target) return;
                const bounds = event.currentTarget.getBoundingClientRect();
                setSplit(
                  Math.max(0, Math.min(100, ((event.clientX - bounds.left) / bounds.width) * 100)),
                );
              }}
              onPointerLeave={() => setSplit(100)}
              onPointerCancel={() => setSplit(100)}
              sx={{ width, height, position: 'relative', cursor: 'col-resize', overflow: 'hidden' }}
            >
              {target}
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  width: `${split}%`,
                  pointerEvents: 'none',
                  overflow: 'hidden',
                  boxShadow: split < 100 ? '1px 0 red' : undefined,
                }}
              >
                <Box
                  component="iframe"
                  title={t('problems.detail.previewLabel')}
                  srcDoc={document}
                  sandbox=""
                  referrerPolicy="no-referrer"
                  sx={{ border: 0, width, height, maxWidth: 'none', display: 'block' }}
                />
              </Box>
            </Box>
          </Box>
        </Box>
        <Box sx={{ maxWidth: '100%' }}>
          <Typography variant="subtitle1" fontWeight={600} mb={1}>
            {t('problems.detail.targetLabel')}
          </Typography>
          <Box sx={{ overflowX: 'auto' }}>
            {target ?? <Typography>{t('problems.detail.targetImageMissing')}</Typography>}
          </Box>
        </Box>
      </Stack>
    </Stack>
  );
};
