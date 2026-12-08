// The C++ member lists follow the service's GCC 13 headers. Keep additions
// that depend on the selected language standard in cppMembers.
const iterators = 'begin end cbegin cend size empty max_size swap';
const reverse = 'rbegin rend crbegin crend';
const sequence =
  iterators +
  ' ' +
  reverse +
  ' assign back clear emplace emplace_back erase front get_allocator insert pop_back push_back resize';
const doubleEnded = sequence + ' emplace_front pop_front push_front';
const associative =
  iterators +
  ' clear count emplace emplace_hint equal_range erase extract find get_allocator insert merge';
const ordered = associative + ' ' + reverse + ' key_comp lower_bound upper_bound value_comp';
const unordered =
  associative +
  ' bucket bucket_count bucket_size hash_function key_eq load_factor max_bucket_count max_load_factor rehash reserve';
const adapters = 'emplace empty pop push size swap';
const cppTypes: Record<string, string> = {
  vector: sequence + ' at capacity data reserve shrink_to_fit',
  deque: doubleEnded + ' at shrink_to_fit',
  list: doubleEnded + ' merge remove remove_if reverse sort splice unique',
  array: iterators + ' ' + reverse + ' at back data fill front',
  bitset: 'all any count flip none reset set size test to_string to_ullong to_ulong',
  pair: 'first second swap',
  string:
    iterators +
    ' ' +
    reverse +
    ' append assign at back c_str capacity clear compare copy data erase find find_first_not_of find_first_of find_last_not_of find_last_of front get_allocator insert length npos pop_back push_back replace reserve resize rfind shrink_to_fit substr',
  set: ordered,
  multiset: ordered,
  map: ordered + ' at insert_or_assign try_emplace',
  multimap: ordered,
  unordered_set: unordered,
  unordered_multiset: unordered,
  unordered_map: unordered + ' at insert_or_assign try_emplace',
  unordered_multimap: unordered,
  stack: adapters + ' top',
  priority_queue: adapters + ' top',
  queue: adapters + ' back front',
};

const get = (catalog: Record<string, string>, name: string) =>
  Object.prototype.hasOwnProperty.call(catalog, name) ? catalog[name] : undefined;

export function cppMembers(source: string, variable: string, playground: boolean) {
  // Only handle simple declarations. Expressions, aliases and unfamiliar
  // types need clangd. Never guess from a later declaration below the cursor.
  if (!/^[A-Za-z_]\w{0,99}$/.test(variable)) return;
  const pattern = new RegExp(
    '\\b(std::)?([A-Za-z_]\\w{0,39})(?:\\s*<[^;\\n]{1,240}>)?\\s+(?:[*&]\\s*)?' + variable + '\\b',
    'g',
  );
  const declaration = Array.from(source.matchAll(pattern))
    .reverse()
    .find((m) => !/^(?:return|throw|co_return|case|new|delete|else)$/.test(m[2]));
  if (!declaration) return;
  const [, ns, type] = declaration;
  let names = get(cppTypes, type);
  if (!names) return;
  if (playground) {
    if (/^(?:unordered_)?(?:multi)?(?:map|set)$/.test(type)) names += ' contains';
    if (type === 'string') names += ' contains starts_with ends_with resize_and_overwrite';
  }
  const start = declaration.index ?? 0;
  const leading = source.slice(source.lastIndexOf('\n', start) + 1, start);
  const ambiguous = /::\s*$|\/\/|\/\*|\b(?:const|volatile)\s*$/.test(leading);
  const standard = !ambiguous && (!!ns || /\busing\s+namespace\s+std\s*;/.test(source));
  return { names, type, standard };
}

// The worker is loaded lazily. Only use these Python 3.12 names as a fallback
// until a real result arrives or when WebAssembly is unavailable.
const pythonTypes: Record<string, string> = {
  list: 'append clear copy count extend index insert pop remove reverse sort',
  dict: 'clear copy fromkeys get items keys pop popitem setdefault update values',
  set: 'add clear copy difference difference_update discard intersection intersection_update isdisjoint issubset issuperset pop remove symmetric_difference symmetric_difference_update union update',
  deque:
    'append appendleft clear copy count extend extendleft index insert maxlen pop popleft remove reverse rotate',
  str: 'capitalize casefold center count encode endswith expandtabs find format format_map index isalnum isalpha isascii isdecimal isdigit isidentifier islower isnumeric isprintable isspace istitle isupper join ljust lower lstrip maketrans partition removeprefix removesuffix replace rfind rindex rjust rpartition rsplit rstrip split splitlines startswith strip swapcase title translate upper zfill',
  tuple: 'count index',
};
const modules: Record<string, string> = {
  math: 'acos asin atan atan2 ceil comb copysign cos degrees dist e exp fabs factorial floor fmod frexp fsum gcd hypot inf isclose isfinite isinf isnan isqrt lcm log log10 log2 nan perm pi pow prod radians remainder sin sqrt tan tau trunc',
  collections: 'ChainMap Counter OrderedDict defaultdict deque namedtuple',
  bisect: 'bisect bisect_left bisect_right insort insort_left insort_right',
  heapq: 'heapify heappop heappush heappushpop heapreplace merge nlargest nsmallest',
  itertools:
    'accumulate batched chain combinations combinations_with_replacement compress count cycle dropwhile filterfalse groupby islice pairwise permutations product repeat starmap takewhile tee zip_longest',
};

export function pythonMembers(source: string, variable: string) {
  if (!/^[A-Za-z_]\w{0,99}$/.test(variable)) return;
  const assignments = new RegExp(
    '^[ \\t]*' + variable + '[ \\t]*(?::[^=\\n]+)?=(?!=)[ \\t]*([^\\n;]*)',
    'gm',
  );
  let value: string | undefined;
  for (const assignment of source.matchAll(assignments)) value = assignment[1].trim();
  if (value === undefined) return get(modules, variable);
  if (value.startsWith('[') || /^input\(\)\.r?split\(/.test(value)) return pythonTypes.list;
  if (value.startsWith('{'))
    return value === '{}' || value.includes(':') ? pythonTypes.dict : pythonTypes.set;
  if (/^['"]/.test(value) || value === 'input()') return pythonTypes.str;
  const type = value.match(/^(?:collections\.)?([a-z]+)\s*\(/)?.[1];
  return type ? get(pythonTypes, type) : undefined;
}
