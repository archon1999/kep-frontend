export const subscribeToLocalStorage = <Key extends string>(
  keys: readonly Key[],
  onChange: (key: Key | null) => void,
) => {
  const onStorage = (event: StorageEvent) => {
    if (event.storageArea !== window.localStorage) return;
    if (event.key === null) {
      onChange(null);
      return;
    }
    const key = keys.find((setting) => setting === event.key);
    if (key !== undefined) onChange(key);
  };

  window.addEventListener('storage', onStorage);
  return () => window.removeEventListener('storage', onStorage);
};
