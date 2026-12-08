import { useTranslation } from 'react-i18next';
import { Box, Divider, Stack, paperClasses } from '@mui/material';
import MuiAppBar from '@mui/material/AppBar';
import IconButton from '@mui/material/IconButton';
import Toolbar from '@mui/material/Toolbar';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import { useSettingsContext } from 'app/providers/SettingsProvider';
import { topnavVibrantStyle } from 'app/theme/styles/vibrantNav';
import IconifyIcon from 'shared/components/base/IconifyIcon';
import Logo from 'shared/components/common/Logo';
import VibrantBackground from 'shared/components/common/VibrantBackground';
import { defaultTopnavMinWidth } from 'shared/lib/constants';
import AppbarActionItems from '../common/AppbarActionItems';
import NavLogoLabel from '../common/NavLogoLabel';
import { SearchBoxButton } from '../common/search-box/SearchBox';
import TopnavItems from './TopnavItems';

const Topnav = () => {
  const { t } = useTranslation();
  const {
    config: { navColor },
    handleDrawerToggle,
  } = useSettingsContext();

  const { up } = useBreakpoints();
  const upSm = up('sm');
  const upMd = up('md');
  const showDesktopNav = up(defaultTopnavMinWidth);

  return (
    <MuiAppBar
      className="kep-topnav"
      position="fixed"
      sx={[
        {
          width: 1,
          [`&.${paperClasses.root}`]: {
            outline: 'none',
          },
        },
        navColor === 'vibrant' && topnavVibrantStyle,
      ]}
    >
      {navColor === 'vibrant' && <VibrantBackground position="top" />}
      <Toolbar
        className="kep-topnav-inner"
        variant="appbar"
        sx={(theme) => ({
          px: { xs: 1, sm: 3, md: 5 },
          position: 'relative',
          [theme.breakpoints.between(defaultTopnavMinWidth, 1440)]: {
            '&.kep-topnav-inner .nav-items': { marginInlineStart: '8px', gap: '2px' },
            '&.kep-topnav-inner .kep-nav-item': { paddingInline: '6px' },
            '&.kep-topnav-inner .action-items': { gap: '3px' },
          },
        })}
      >
        <Box
          sx={{
            display: { xs: 'flex' },
            alignItems: 'center',
            gap: 1,
            '@media (max-width: 439px)': { gap: 0 },
            pr: { lg: 2 },
          }}
        >
          <IconButton
            color="inherit"
            aria-label={t('homePage.landing.footer.menu')}
            edge="start"
            onClick={handleDrawerToggle}
            sx={{
              display: showDesktopNav ? 'none' : 'flex',
              '@media (max-width: 439px)': { width: 32, height: 32, p: 0 },
            }}
          >
            <IconifyIcon icon="material-symbols:menu-rounded" sx={{ fontSize: 20 }} />
          </IconButton>

          {
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Logo
                showName={upMd}
                sx={{ '@media (max-width: 439px)': { width: 24, height: 24 } }}
              />
              {upMd && <NavLogoLabel />}
            </Box>
          }
        </Box>
        <Stack
          direction="row"
          sx={{
            alignItems: 'center',
            flex: 1,
            minWidth: 0,
          }}
        >
          {showDesktopNav && <TopnavItems />}
          <AppbarActionItems
            showThemeToggler
            searchComponent={<SearchBoxButton size={upSm ? 'medium' : 'small'} />}
          />
        </Stack>
      </Toolbar>
      <Divider />
    </MuiAppBar>
  );
};

export default Topnav;
