import { PropsWithChildren, createContext, use, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { subscribeToLocalStorage } from 'shared/lib/localStorageChanges';
import { getItemFromStore, setItemToStore } from 'shared/lib/utils';

export type VisionMode = 'normal' | 'protanopia' | 'deuteranopia' | 'tritanopia' | 'achromatopsia';

interface VisionModeContextInterface {
  mode: VisionMode;
  setMode: (mode: VisionMode) => void;
}

export const VisionModeContext = createContext<VisionModeContextInterface>({
  mode: 'normal',
  setMode: () => {},
});

const VisionFilters = () => {
  return (
    <div
      id="vision-filters"
      style={{
        position: 'absolute',
        width: 0,
        height: 0,
        overflow: 'hidden',
      }}
    >
      <svg xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="protanopia-filter">
            <feColorMatrix
              type="matrix"
              in="SourceGraphic"
              values="
        0.10889,0.89111,-0.00000,0,0
        0.10889,0.89111,0.00000,0,0
        0.00447,-0.00447,1.00000,0,0
        0,0,0,1,0"
            />
          </filter>
          <filter id="deuteranopia-filter">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0.4251 0.6934 -0.1147 0 0
                           0.3417 0.5882 0.0692 0 0
                           -0.0105 0.0234 0.9870 0 0
                           0 0 0 1 0"
            />
          </filter>
          <filter id="tritanopia-filter">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0.95, 0.05, 0, 0, 0
                       0,    0.433, 0.567, 0, 0
                       0,    0.475, 0.525, 0, 0
                       0,    0,     0,     1, 0"
            />
          </filter>
          <filter id="achromatopsia-filter">
            <feColorMatrix
              in="SourceGraphic"
              type="matrix"
              values="0.299, 0.587, 0.114, 0, 0
                       0.299, 0.587, 0.114, 0, 0
                       0.299, 0.587, 0.114, 0, 0
                       0,     0,     0,     1, 0"
            />
          </filter>
        </defs>
      </svg>
    </div>
  );
};

const visionModeKey = 'visionMode';
const readVisionMode = () => getItemFromStore(visionModeKey, 'normal') as VisionMode;

const VisionModeProvider = ({ children }: PropsWithChildren) => {
  const [mode, setModeState] = useState(readVisionMode);
  const [needsFilters, setNeedsFilters] = useState(false);

  useEffect(
    () => subscribeToLocalStorage([visionModeKey], () => setModeState(readVisionMode())),
    [],
  );

  useEffect(() => {
    if (typeof document !== 'undefined' && !document.getElementById('vision-filters')) {
      setNeedsFilters(true);
    }
  }, []);

  const setMode = (newMode: VisionMode) => {
    setModeState(newMode);
    setItemToStore(visionModeKey, JSON.stringify(newMode));
  };

  useEffect(() => {
    if (mode === 'normal') {
      document.documentElement.removeAttribute('data-vision');
    } else {
      document.documentElement.dataset.vision = mode;
    }
  }, [mode]);

  return (
    <VisionModeContext.Provider value={{ mode, setMode }}>
      {needsFilters && typeof document !== 'undefined' && document.body
        ? createPortal(<VisionFilters />, document.body)
        : null}
      {children}
    </VisionModeContext.Provider>
  );
};

export const useVisionMode = () => {
  const context = use(VisionModeContext);
  if (!context) {
    throw new Error('useVisionMode must be used within a VisionModeProvider');
  }
  return context;
};

export default VisionModeProvider;
