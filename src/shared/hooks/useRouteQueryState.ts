import { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import type { QueryHistoryMode, QueryParamConfig } from '../lib/queryParams.ts';

type QueryStateRecord = object;

type UpdateOptions = {
  history?: QueryHistoryMode;
  resetPages?: boolean;
};

type PatchArg<TState extends QueryStateRecord> =
  | Partial<TState>
  | ((prevState: TState) => Partial<TState>);

type UseRouteQueryStateOptions<TState extends QueryStateRecord> = {
  defaults: TState;
  schema: { [TKey in keyof TState]: QueryParamConfig<TState[TKey]> };
  historyByKey?: Partial<Record<keyof TState, QueryHistoryMode>>;
  pageResetKeys?: Array<keyof TState>;
  pageKeys?: Array<keyof TState>;
  enabled?: boolean;
};

const getDefaultPageKeys = <TState extends QueryStateRecord>(defaults: TState) => {
  if (Object.prototype.hasOwnProperty.call(defaults, 'page')) {
    return ['page'] as Array<keyof TState>;
  }

  return [];
};

const areValuesEqual = <TValue>(config: QueryParamConfig<TValue>, left: TValue, right: TValue) => {
  if (typeof config.equals === 'function') {
    return config.equals(left, right);
  }

  return Object.is(left, right);
};

const buildStateFromSearchParams = <TState extends QueryStateRecord>(
  searchParams: URLSearchParams,
  defaults: TState,
  schema: UseRouteQueryStateOptions<TState>['schema'],
) => {
  const nextState = { ...defaults } as TState;

  (Object.keys(schema) as Array<keyof TState>).forEach((key) => {
    const config = schema[key];
    const paramName = config.param ?? String(key);
    const parsed = config.parse(searchParams.get(paramName));

    nextState[key] = parsed === undefined ? defaults[key] : parsed;
  });

  return nextState;
};

const useRouteQueryState = <TState extends QueryStateRecord>({
  defaults,
  schema,
  historyByKey,
  pageResetKeys = [],
  pageKeys,
  enabled = true,
}: UseRouteQueryStateOptions<TState>) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { key: locationKey, pathname, hash } = useLocation();
  const pendingParams = useRef<{ locationKey: string; params: URLSearchParams }>(undefined);
  useLayoutEffect(() => {
    if (pendingParams.current?.locationKey !== locationKey) pendingParams.current = undefined;
  }, [locationKey]);

  const resolvedPageKeys = useMemo(
    () => pageKeys ?? getDefaultPageKeys(defaults),
    [defaults, pageKeys],
  );

  const state = useMemo(
    () =>
      enabled
        ? buildStateFromSearchParams(searchParams, defaults, schema)
        : ({ ...defaults } as TState),
    [defaults, enabled, schema, searchParams],
  );

  const patchState = useCallback(
    (patchArg: PatchArg<TState>, options?: UpdateOptions) => {
      if (!enabled) {
        return;
      }

      // React Router may render several filter updates together. Merge them against
      // the last URL submitted from this location until navigation commits.
      const pending = pendingParams.current;
      const currentParams = pending?.locationKey === locationKey ? pending.params : searchParams;
      const currentState =
        currentParams === searchParams
          ? state
          : buildStateFromSearchParams(currentParams, defaults, schema);
      const patch = typeof patchArg === 'function' ? patchArg(currentState) : patchArg;
      const nextState = { ...currentState, ...patch } as TState;
      const changedKeys = (Object.keys(schema) as Array<keyof TState>).filter((key) => {
        const config = schema[key];
        return !areValuesEqual(config, currentState[key], nextState[key]);
      });

      if (!changedKeys.length) {
        return;
      }

      if (options?.resetPages !== false) {
        const shouldResetPages = pageResetKeys.some((key) => changedKeys.includes(key));

        if (shouldResetPages) {
          resolvedPageKeys.forEach((pageKey) => {
            if (changedKeys.includes(pageKey)) {
              return;
            }

            nextState[pageKey] = defaults[pageKey];
          });
        }
      }

      const finalChangedKeys = (Object.keys(schema) as Array<keyof TState>).filter((key) => {
        const config = schema[key];
        return !areValuesEqual(config, currentState[key], nextState[key]);
      });

      if (!finalChangedKeys.length) {
        return;
      }

      const nextSearchParams = new URLSearchParams(currentParams);

      (Object.keys(schema) as Array<keyof TState>).forEach((key) => {
        const config = schema[key];
        const paramName = config.param ?? String(key);
        const value = nextState[key];

        if (areValuesEqual(config, value, defaults[key])) {
          nextSearchParams.delete(paramName);
          return;
        }

        const serialized = config.serialize(value);
        if (serialized === null || serialized === '') {
          nextSearchParams.delete(paramName);
          return;
        }

        nextSearchParams.set(paramName, serialized);
      });

      const shouldReplace =
        options?.history === 'replace' ||
        (options?.history !== 'push' &&
          finalChangedKeys.every((key) => historyByKey?.[key] !== 'push'));

      pendingParams.current = { locationKey, params: nextSearchParams };
      void navigate(
        { pathname, search: nextSearchParams.toString(), hash },
        { replace: shouldReplace },
      );
    },
    [
      defaults,
      enabled,
      historyByKey,
      locationKey,
      pageResetKeys,
      resolvedPageKeys,
      pathname,
      hash,
      schema,
      searchParams,
      navigate,
      state,
    ],
  );

  const setField = useCallback(
    <TKey extends keyof TState>(key: TKey, value: TState[TKey], options?: UpdateOptions) => {
      patchState({ [key]: value } as unknown as Partial<TState>, options);
    },
    [patchState],
  );

  const resetState = useCallback(
    (keys?: Array<keyof TState>, options?: UpdateOptions) => {
      if (!keys?.length) {
        patchState({ ...defaults }, options);
        return;
      }

      patchState(
        keys.reduce((acc, key) => {
          acc[key] = defaults[key];
          return acc;
        }, {} as Partial<TState>),
        options,
      );
    },
    [defaults, patchState],
  );

  return {
    state,
    setField,
    patchState,
    resetState,
  };
};

export default useRouteQueryState;
