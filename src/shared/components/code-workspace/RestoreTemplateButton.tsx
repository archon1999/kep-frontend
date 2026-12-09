import { useTranslation } from 'react-i18next';
import { IconButton, Tooltip } from '@mui/material';
import type { editor as Monaco } from 'monaco-editor';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import { useConfirmationDialog } from 'shared/hooks/useConfirmationDialog';
import { restoreTemplate } from './restoreTemplate';

interface Props {
  editor: Monaco.IStandaloneCodeEditor | null;
  template?: string | null;
  language: string;
  disabled?: boolean;
}

export function RestoreTemplateButton({ editor, template, language, disabled }: Props) {
  const { t } = useTranslation();
  const { confirm, confirmationDialog } = useConfirmationDialog();
  if (!template?.trim()) return null;

  const label = t('common.restoreTemplate.label');
  return (
    <>
      <Tooltip title={label}>
        <span>
          <IconButton
            size="small"
            aria-label={label}
            disabled={disabled || !editor}
            onClick={() => {
              if (editor) {
                void restoreTemplate(editor, template, () =>
                  confirm(t('common.restoreTemplate.confirm', { language })),
                );
              }
            }}
            sx={{ width: 34, height: 34 }}
          >
            <IconifyIcon icon="mdi:reload" width={20} />
          </IconButton>
        </span>
      </Tooltip>
      {confirmationDialog}
    </>
  );
}
