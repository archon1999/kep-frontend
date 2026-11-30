import assert from 'node:assert/strict';
import test from 'node:test';
import { AttemptLangs } from '../entities/problem.entity.ts';
import { detectPastedLanguage } from './detectPastedLanguage.ts';

const languages = Object.values(AttemptLangs).map((lang) => ({ lang, langFull: lang }));

const programs: Record<Exclude<AttemptLangs, AttemptLangs.TEXT>, string> = {
  py: 'a, b = map(int, input().split())\nprint(a + b)',
  cpp: '#include <bits/stdc++.h>\nusing namespace std;\nint main() { cout << 42; }',
  c: '#include <stdio.h>\nint main(void) { printf("%d", 42); }',
  cs: 'var values = Console.ReadLine().Split();\nConsole.WriteLine(values.Length);',
  go: 'package main\nimport "fmt"\nfunc main() { fmt.Println(42) }',
  hs: 'main :: IO ()\nmain = do\n  n <- readLn\n  print (n + 1)',
  html: '<!DOCTYPE html>\n<html><body><p>42</p></body></html>',
  java: 'import java.util.Scanner;\nclass Main { public static void main(String[] args) { System.out.println(42); } }',
  js: "const fs = require('node:fs');\nconsole.log(fs.readFileSync(0, 'utf8'));",
  kep: 'son a = uqi();\nson b = uqi();\nchiqar(a + b);',
  kt: 'fun main() {\n    val n = readln().toInt()\n    println(n + 1)\n}',
  php: '<?php\n$a = (int) fgets(STDIN);\necho $a + 1;',
  r: 'values <- scan(file("stdin"), quiet = TRUE)\ncat(sum(values))',
  rs: 'use std::io;\nfn main() { let mut s = String::new(); println!("{}", s); }',
  bash: 'read a b\necho "$((a + b))"',
  sql: 'WITH nums AS (SELECT 1)\nSELECT * FROM nums;',
  ts: 'const add = (n: number): number => n + 1;\nconsole.log(add(4));',
};

for (const [lang, code] of Object.entries(programs)) {
  test('detects ' + lang + ' from a plain-text paste', () => {
    assert.equal(detectPastedLanguage(code.replace(/\n/g, '\r\n'), languages), lang);
  });
}

test('recognizes short programs and the runner-specific Deno and Node APIs', () => {
  for (const [source, lang] of [
    ['print(42)', 'py'],
    ['#include <iostream>', 'cpp'],
    ['fmt.Println(42)', 'go'],
    ['son n = uqi();', 'kep'],
    ['const input = await Deno.readTextFile("/dev/stdin");\nconsole.log(input)', 'ts'],
    ['process.stdout.write("42")', 'js'],
    ['const fs = require("fs");\nfunction readLine() { return fs.readFileSync(0); }', 'js'],
    ['func Retry(fn func() error) error { return fn() }', 'go'],
    ['public function value(int $n): void { $this->set($n); }', 'php'],
    ['#!/usr/bin/env python3\nx = 1', 'py'],
    ['#!/bin/bash\necho "$1"', 'bash'],
  ]) {
    assert.equal(detectPastedLanguage(source, languages), lang, source);
  }
});

test('uses only languages available for this problem', () => {
  const restricted = languages.filter(({ lang }) => ['py', 'js', 'text'].includes(lang));
  for (const lang of ['go', 'rs', 'java', 'ts', 'kep'] as const) {
    assert.equal(detectPastedLanguage(programs[lang], restricted, 'py'), null, lang);
  }
  assert.equal(detectPastedLanguage(programs.cpp, [], 'cpp'), null);
  assert.equal(detectPastedLanguage(programs.cpp, undefined, 'cpp'), null);
  const withoutPython = languages.filter(({ lang }) => lang !== 'py');
  assert.equal(detectPastedLanguage('print(1 // 2)', withoutPython, 'java'), null);
});

test('leaves generic fragments, prose, comments and strings unclassified', () => {
  for (const source of [
    '',
    ' \r\n\t',
    '1 2 3',
    'a + b',
    'return 0;',
    'x = 1',
    'from here to there',
    '// console.log(42)',
    '/* #include <iostream> */',
    '"fn main() { println!(42); }"',
    '# Console.WriteLine(42)',
    '"""go example:\npackage main\nfunc main() {}\n"""',
  ]) {
    assert.equal(detectPastedLanguage(source, languages, 'java'), null, source);
  }
});

test('preserves compatible choices for shared syntax and ignores contradictory signatures', () => {
  assert.equal(detectPastedLanguage('console.log(42)', languages, 'ts'), 'ts');
  assert.equal(detectPastedLanguage('print(42)', languages, 'r'), 'r');
  assert.equal(detectPastedLanguage(programs.c, languages, 'cpp'), 'cpp');
  assert.equal(detectPastedLanguage('fun main() {}\nfn main() {}', languages, 'py'), null);
  assert.equal(detectPastedLanguage('print("console.log(42)")', languages, 'cpp'), 'py');
  assert.equal(
    detectPastedLanguage(
      '#include <stdio.h>\n#include <iostream>\nint main(){ printf("x"); std::cout << 1; }',
      languages,
    ),
    'cpp',
  );
});
