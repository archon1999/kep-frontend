type MathJaxRuntime = {
  typesetPromise: (elements?: Element[]) => Promise<void>;
  typesetClear?: (elements?: Element[]) => void;
};

declare global {
  interface Window {
    MathJax?: Partial<MathJaxRuntime> & {
      startup?: { promise?: Promise<void>; typeset?: boolean };
      tex?: Record<string, unknown>;
      svg?: Record<string, unknown>;
    };
  }
}

export const MATHJAX_URL = 'https://cdn.jsdelivr.net/npm/mathjax@3/es5/tex-svg.js';
const loaders = new WeakMap<Window, Promise<MathJaxRuntime>>();

/** Match the delimiters supported by the platform, including saved rich-text formulas. */
export const hasMathMarkup = (html?: string | null) =>
  Boolean(
    html && /\\\(|\\\[|\$\$|\\(?:begin|eqref|ref)\{|<math\b|math\/tex|ql-mathjax/i.test(html),
  );

/** Formula pages share one engine; plain pages never download or scan with MathJax. */
export const loadMathJax = (document = window.document): Promise<MathJaxRuntime> => {
  const owner = document.defaultView;
  if (!owner) return Promise.reject(new Error('MathJax requires a browser document.'));
  const existing = loaders.get(owner);
  if (existing) return existing;
  if (owner.MathJax?.typesetPromise) {
    return Promise.resolve(owner.MathJax.startup?.promise).then(
      () => owner.MathJax as MathJaxRuntime,
    );
  }

  const promise = new Promise<MathJaxRuntime>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>('script#mathjax-script');
    const script = existingScript ?? document.createElement('script');
    if (!existingScript) {
      script.id = 'mathjax-script';
      script.async = true;
      script.src = MATHJAX_URL;
      owner.MathJax = {
        startup: { typeset: false },
        tex: {
          inlineMath: [['\\(', '\\)']],
          displayMath: [
            ['\\[', '\\]'],
            ['$$', '$$'],
          ],
          processEscapes: true,
          tags: 'ams',
        },
        svg: {
          scale: 1,
          minScale: 0.5,
          mtextInheritFont: true,
          merrorInheritFont: true,
          fontCache: 'local',
        },
      };
    }
    const cleanup = () => {
      owner.clearTimeout(timeout);
      script.onload = null;
      script.onerror = null;
    };
    const fail = () => {
      cleanup();
      script.remove();
      loaders.delete(owner);
      reject(new Error('Unable to load the formula renderer.'));
    };
    const timeout = owner.setTimeout(fail, 30_000);
    script.onerror = fail;
    script.onload = () => {
      void Promise.resolve(owner.MathJax?.startup?.promise).then(() => {
        if (!owner.MathJax?.typesetPromise) return fail();
        cleanup();
        resolve(owner.MathJax as MathJaxRuntime);
      }, fail);
    };
    if (!existingScript) document.head.append(script);
  });
  loaders.set(owner, promise);
  return promise;
};

// MathJax 3 requires asynchronous typesetting calls to run in sequence.
let typesetting = Promise.resolve();
export const typesetMath = (element: Element, isCurrent: () => boolean) => {
  const next = typesetting.then(async () => {
    if (!isCurrent()) return;
    const renderer = await loadMathJax(element.ownerDocument);
    if (!isCurrent()) return;
    try {
      await renderer.typesetPromise([element]);
    } finally {
      if (!isCurrent()) renderer.typesetClear?.([element]);
    }
  });
  typesetting = next.catch(() => {});
  return next;
};

export const clearMath = (element: Element) => {
  const next = typesetting.then(() => {
    element.ownerDocument.defaultView?.MathJax?.typesetClear?.([element]);
  });
  typesetting = next.catch(() => {});
  return next;
};
