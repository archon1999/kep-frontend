import {
  Dispatch,
  PropsWithChildren,
  SetStateAction,
  createContext,
  use,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useLocation } from 'react-router';
import { Breakpoint, ToolbarOwnProps, useTheme } from '@mui/material';
import { useBreakpoints } from 'app/providers/BreakpointsProvider';
import { useSettingsContext } from 'app/providers/SettingsProvider';
import { MenuItem, clientMenu } from 'app/routes/sitemap';

interface NavContextInterface {
  openItems: string[];
  setOpenItems: Dispatch<SetStateAction<string[]>>;
  isNestedItemOpen: (items?: MenuItem[]) => boolean;
  sidenavAppbarVariant: ToolbarOwnProps['variant'];
  topbarHeight: Partial<Record<Breakpoint, number>>;
  sidenavCollapsed: boolean;
  menuItems: MenuItem[];
  navLabel?: string;
}

const NavContext = createContext({} as NavContextInterface);

interface NavProviderProps {
  menuItems?: MenuItem[];
  navLabel?: string;
  topbarHeightOverride?: Partial<Record<Breakpoint, number>>;
}

const NavProvider = ({
  children,
  menuItems = clientMenu,
  navLabel,
  topbarHeightOverride,
}: PropsWithChildren<NavProviderProps>) => {
  const [openItems, setOpenItems] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const { pathname } = useLocation();

  const { currentBreakpoint, down } = useBreakpoints();

  const theme = useTheme();
  const downMd = down('md');

  const {
    config: { sidenavCollapsed, navigationMenuType, topnavType, sidenavType },
    setConfig,
    setResponsiveSidenavCollapsed,
  } = useSettingsContext();

  const isNestedItemOpen = (items: MenuItem[] = []) => {
    const checkLink = (children: MenuItem) => {
      if (
        `${children.path}` === pathname ||
        (children.selectionPrefix && pathname!.startsWith(children.selectionPrefix))
      ) {
        return true;
      }
      return children.items && children.items.some(checkLink);
    };
    return items.some(checkLink);
  };

  const sidenavAppbarVariant: ToolbarOwnProps['variant'] = useMemo(() => {
    if (navigationMenuType === 'sidenav') {
      return 'appbar';
    }

    switch (topnavType) {
      case 'default': {
        return 'appbar';
      }
      case 'slim': {
        return 'appbarSlim';
      }
      case 'stacked': {
        return downMd ? 'appbar' : 'appbarStacked';
      }
    }
  }, [navigationMenuType, topnavType, downMd]);

  const topbarHeight = useMemo(() => {
    if (topbarHeightOverride) return topbarHeightOverride;
    if (navigationMenuType === 'sidenav') {
      return theme.mixins.topbar.default;
    } else {
      return theme.mixins.topbar[topnavType];
    }
  }, [navigationMenuType, topnavType, topbarHeightOverride]);

  useEffect(() => {
    let responsiveCollapse: boolean | undefined;
    if (navigationMenuType === 'sidenav' && sidenavType === 'default') {
      if (downMd) responsiveCollapse = false;
      else if (currentBreakpoint === 'md') responsiveCollapse = true;
    }
    setResponsiveSidenavCollapsed(responsiveCollapse);
    if (navigationMenuType === 'sidenav' && currentBreakpoint === 'md') {
      setConfig({ openNavbarDrawer: false });
    }
    setLoaded(true);
  }, [currentBreakpoint, navigationMenuType, sidenavType, downMd]);

  return (
    <NavContext
      value={{
        openItems,
        setOpenItems,
        isNestedItemOpen,
        sidenavAppbarVariant,
        topbarHeight,
        sidenavCollapsed,
        menuItems,
        navLabel,
      }}
    >
      {loaded && children}
    </NavContext>
  );
};

export const useNavContext = () => use(NavContext);

export default NavProvider;
