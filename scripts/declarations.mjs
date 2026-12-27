// Copyright 2026 XTE Industries LLC
// SPDX-License-Identifier: MIT

import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import ts from "typescript";

// The root re-exports declarations from several modules. Keep their public
// declarations in one file so a consumer never resolves a Studio import.
export async function declarations() {
  const entry = resolve("src/sdk/index.ts");
  const adapter = resolve("src/earth/wearables.ts");
  const program = ts.createProgram([entry, adapter], {
    declaration: true,
    emitDeclarationOnly: true,
    strict: true,
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    types: [],
  });
  const checker = program.getTypeChecker();
  const core = [await readFile(resolve("scripts/types/studio.d.ts"), "utf8")];
  const wearables = [
    'import type * as T from "three";',
    'import type { CrowdDress, HeadwearProp } from "./index.js";',
  ];
  const printer = ts.createPrinter({ newLine: ts.NewLineKind.LineFeed });
  const emitted = new Map();
  for (const path of [entry, adapter]) {
    const mod = checker.getSymbolAtLocation(program.getSourceFile(path));
    for (let symbol of checker.getExportsOfModule(mod)) {
      // The bundled Studio facade describes these two more narrowly.
      if (symbol.name === "Character" || symbol.name === "unpack") continue;
      if (symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
      const source = symbol.declarations[0].getSourceFile();
      if (!emitted.has(source)) {
        const items = new Map();
        const result = program.emit(source, (file, text) => {
          const declarations = ts.createSourceFile(file, text, ts.ScriptTarget.Latest);
          for (const node of declarations.statements) {
            const name = ts.isVariableStatement(node)
              ? node.declarationList.declarations[0].name
              : node.name;
            if (name) items.set(name.text, printer.printNode(ts.EmitHint.Unspecified, node, declarations));
          }
        });
        if (result.emitSkipped) throw Error("Cannot emit " + source.fileName);
        emitted.set(source, items);
      }
      const declaration = emitted.get(source).get(symbol.name);
      if (!declaration) throw Error("Missing SDK declaration for " + symbol.name);
      (path === entry ? core : wearables).push(declaration);
    }
  }
  return { core: core.join("\n") + "\n", wearables: wearables.join("\n") + "\n" };
}
