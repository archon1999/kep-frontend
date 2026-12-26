import ts from 'typescript';
import { individualAliasPattern, resources } from '../../src/app/routes/resources.ts';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Reuse the router's legacy paths without importing JSX or maintaining another route list. */
export const getLegacyPaths = (source) => {
  const file = ts.createSourceFile(
    'legacy-routes.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const paths = [];
  const visit = (node) => {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText(file) === 'path' &&
      ts.isStringLiteral(node.initializer)
    ) {
      paths.push(node.initializer.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return paths;
};

export const getServerRoutePatterns = (paths = []) => [
  individualAliasPattern,
  ...[
    ...new Set([...Object.values(resources), ...paths].map((route) => route.split(/[?#]/)[0])),
  ].map((route) => {
    const segments = route
      .split('/')
      .map((segment) => (segment.startsWith(':') ? '[^/]+' : escapeRegex(segment)));
    return `^${segments.join('/')}${route === '/' ? '' : '/?'}$`;
  }),
];

export const createServerRouteMap = (patterns) =>
  `# Generated from resources.ts and legacy-routes.tsx; do not maintain a separate allowlist.\nmap $uri $known_spa_route {\n    default 0;\n${patterns.map((pattern) => `    ~*${pattern} 1;`).join('\n')}\n}\n`;

const routeShape = (route) =>
  route.split(/[?#]/)[0].replace(/:[A-Za-z_][A-Za-z0-9_]*/g, ':parameter');

export const getMountedPaths = (source) => {
  const file = ts.createSourceFile(
    'router.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const paths = new Set();
  const visit = (node, parentPath = '') => {
    if (ts.isObjectLiteralExpression(node)) {
      const path = node.properties.find(
        (property) => ts.isPropertyAssignment(property) && property.name.getText(file) === 'path',
      );
      const children = node.properties.find(
        (property) =>
          ts.isPropertyAssignment(property) && property.name.getText(file) === 'children',
      );
      const value = path?.initializer;
      const route =
        value &&
        (ts.isStringLiteral(value)
          ? value.text
          : ts.isPropertyAccessExpression(value) && value.expression.getText(file) === 'resources'
            ? resources[value.name.text]
            : undefined);
      if (route?.includes('*')) return;
      const fullPath = route
        ? route.startsWith('/')
          ? route
          : `${parentPath.replace(/\/$/, '')}/${route}`
        : parentPath;
      if (route) paths.add(fullPath);
      if (children) visit(children.initializer, fullPath);
      if (path || children) return;
    }
    ts.forEachChild(node, (child) => visit(child, parentPath));
  };
  visit(file);
  return [...paths];
};

export const getLegacyRedirects = (source, routerSource) => {
  const file = ts.createSourceFile(
    'legacy-routes.tsx',
    source,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const redirects = [];
  const mounted = routerSource ? new Set(getMountedPaths(routerSource).map(routeShape)) : undefined;
  const visit = (node) => {
    if (
      ts.isPropertyAssignment(node) &&
      node.name.getText(file) === 'path' &&
      ts.isStringLiteral(node.initializer)
    ) {
      let target;
      const findTarget = (child) => {
        if (
          ts.isJsxAttribute(child) &&
          child.name.getText(file) === 'to' &&
          child.initializer &&
          ts.isJsxExpression(child.initializer)
        ) {
          const expression = child.initializer.expression;
          if (
            expression &&
            ts.isPropertyAccessExpression(expression) &&
            expression.expression.getText(file) === 'resources'
          )
            target = resources[expression.name.text];
        }
        ts.forEachChild(child, findTarget);
      };
      const element = node.parent.properties.find(
        (property) => property.name?.getText(file) === 'element',
      );
      if (element) findTarget(element);
      if (target && (!mounted || mounted.has(routeShape(target))))
        redirects.push({ from: node.initializer.text, to: target });
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return redirects;
};

const sourceParameters = (route) =>
  [...route.matchAll(/:([A-Za-z_][A-Za-z0-9_]*)/g)].map((match) => match[1]);
const substituteTarget = (redirect, parameter) => {
  const names = sourceParameters(redirect.from);
  // The historical project route renamed its single :id parameter to :slug.
  return redirect.to.replace(/:([A-Za-z_][A-Za-z0-9_]*)/g, (_, name) =>
    parameter(names.includes(name) ? names.indexOf(name) : names.length === 1 ? 0 : -1),
  );
};

export const createLegacyRedirectMap = (redirects, mountedPaths) => {
  // React ranks current routes ahead of overlapping legacy aliases (notably attempt IDs).
  const guards = getServerRoutePatterns(mountedPaths).map(
    (pattern) => `    ~*${pattern.replaceAll('[^/]+', '[^/?]+').replace(/\$$/, '(?:\\?.*)?$')} "";`,
  );
  const aliases = redirects.map((redirect, index) => {
    const names = sourceParameters(redirect.from);
    const pattern = redirect.from
      .split('/')
      .map((part) =>
        part.startsWith(':')
          ? `(?<kep_l${index}_${names.indexOf(part.slice(1))}>[^/?]+)`
          : escapeRegex(part),
      )
      .join('/');
    let target = substituteTarget(redirect, (parameterIndex) => {
      if (parameterIndex < 0) throw new Error(`Unsupported legacy parameters: ${redirect.from}`);
      return `$kep_l${index}_${parameterIndex}`;
    });
    const [pathname, hash] = target.split('#');
    target = `${pathname}${pathname.includes('?') ? '' : '$is_args$args'}${hash ? `#${hash}` : ''}`;
    return `    ~*^${pattern}/?(?:\\?.*)?$ "${target}";`;
  });
  return `# Generated permanent redirects; current app routes always take precedence.\nmap $request_uri $legacy_redirect {\n    default "";\n${[...guards, ...aliases].join('\n')}\n}\n`;
};

export const resolveLegacyRedirect = (url, redirects, mountedPaths) => {
  if (
    getServerRoutePatterns(mountedPaths).some((pattern) =>
      new RegExp(pattern, 'i').test(url.pathname),
    )
  )
    return undefined;
  for (const redirect of redirects) {
    const pattern = redirect.from
      .split('/')
      .map((part) => (part.startsWith(':') ? '([^/]+)' : escapeRegex(part)))
      .join('/');
    const match = url.pathname.match(new RegExp(`^${pattern}/?$`, 'i'));
    if (!match) continue;
    const target = substituteTarget(redirect, (index) => match[index + 1]);
    const [pathname, hash] = target.split('#');
    return `${pathname}${pathname.includes('?') ? '' : url.search}${hash ? `#${hash}` : ''}`;
  }
  return undefined;
};
