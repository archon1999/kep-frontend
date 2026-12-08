import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, FormControl, InputLabel, MenuItem, Select } from '@mui/material';
import {
  gridPageCountSelector,
  gridPaginationModelSelector,
  useGridApiContext,
  useGridRootProps,
  useGridSelector,
} from '@mui/x-data-grid';
import {
  ListPagination,
  RouteListPagination,
} from 'shared/components/sections/common/FramedListPage';
import { apiPageSizeLimit } from 'shared/lib/pagination';

type GridPaginationProps = { routePagination?: boolean; pageKey?: string };

declare module '@mui/x-data-grid' {
  interface PaginationPropsOverrides {
    pageKey?: string;
  }
}

/** Adapt DataGrid's zero-based model while retaining its configured size options. */
const DataGridListPagination = ({ routePagination = false, pageKey }: GridPaginationProps) => {
  const apiRef = useGridApiContext();
  const rootProps = useGridRootProps();
  const { page, pageSize } = useGridSelector(apiRef, gridPaginationModelSelector);
  const count = useGridSelector(apiRef, gridPageCountSelector);
  const { t } = useTranslation();
  const labelId = useId();
  const sizes = rootProps.pageSizeOptions
    .map((option) =>
      typeof option === 'number' ? { value: option, label: String(option) } : option,
    )
    .filter(({ value }) => rootProps.paginationMode !== 'server' || value <= apiPageSizeLimit);
  const options = sizes.some(({ value }) => value === pageSize)
    ? sizes
    : [{ value: pageSize, label: String(pageSize) }, ...sizes];
  const paginationProps = {
    page: page + 1,
    count,
    disabled: rootProps.loading,
    onChange: (value: number) => apiRef.current.setPage(value - 1),
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        alignItems: 'center',
        width: '100%',
        containerType: 'inline-size',
      }}
    >
      <Box sx={{ gridArea: '1 / 1', minWidth: 0 }}>
        {routePagination ? (
          <RouteListPagination {...paginationProps} pageKey={pageKey} />
        ) : (
          <ListPagination {...paginationProps} />
        )}
      </Box>
      {sizes.length > 1 && (
        <FormControl
          size="small"
          sx={{
            gridArea: '1 / 1',
            justifySelf: 'end',
            minWidth: 132,
            mx: 2,
            my: 1,
            display: 'none',
            '@container (min-width: 768px)': { display: 'inline-flex' },
          }}
        >
          <InputLabel id={labelId}>{t('common.pagination.pageSize')}</InputLabel>
          <Select
            labelId={labelId}
            label={t('common.pagination.pageSize')}
            value={pageSize}
            disabled={rootProps.loading}
            onChange={(event) =>
              apiRef.current.setPaginationModel({ page: 0, pageSize: Number(event.target.value) })
            }
          >
            {options.map(({ value, label }) => (
              <MenuItem key={value} value={value}>
                {label}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      )}
    </Box>
  );
};

export const RouteDataGridListPagination = ({ pageKey }: Pick<GridPaginationProps, 'pageKey'>) => (
  <DataGridListPagination routePagination pageKey={pageKey} />
);

export default DataGridListPagination;
