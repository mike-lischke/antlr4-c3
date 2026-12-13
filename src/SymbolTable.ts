/*
 * Copyright (c) Mike Lischke. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { type ParseTree } from "antlr4ng";

import { type ISymbolTableOptions } from "./types.js";

import { type SymbolConstructor, BaseSymbol } from "./BaseSymbol.js";
import { DuplicateSymbolError } from "./DuplicateSymbolError.js";
import { type IScopedSymbol, ScopedSymbol } from "./ScopedSymbol.js";
import { NamespaceSymbol } from "./NamespaceSymbol.js";

export interface ISymbolTable extends IScopedSymbol {
    options: ISymbolTableOptions;

    /**
     * @returns instance information, mostly relevant for unit testing.
     */
    info: { dependencyCount: number, symbolCount: number; };

    clear(): void;
    addDependencies(...tables: SymbolTable[]): void;
    removeDependency(table: SymbolTable): void;
    addNewSymbolOfType<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        parent: ScopedSymbol | undefined, ...args: Args): T;

    /**
     * Asynchronously adds a new namespace to the symbol table or the given parent. The path parameter specifies a
     * single namespace name or a chain of namespaces (which can be e.g. "outer.intermittent.inner.final").
     * If any of the parent namespaces is missing they are created implicitly. The final part must not exist however
     * or you'll get a duplicate symbol error.
     *
     * @param parent The parent to add the namespace to.
     * @param path The namespace path.
     * @param delimiter The delimiter used in the path.
     *
     * @returns The new symbol.
     */
    addNewNamespaceFromPath(parent: ScopedSymbol | undefined, path: string,
        delimiter?: string): Promise<NamespaceSymbol>;

    /**
     * Synchronously adds a new namespace to the symbol table or the given parent. The path parameter specifies a
     * single namespace name or a chain of namespaces (which can be e.g. "outer.intermittent.inner.final").
     * If any of the parent namespaces is missing they are created implicitly. The final part must not exist however
     * or you'll get a duplicate symbol error.
     *
     * @param parent The parent to add the namespace to.
     * @param path The namespace path.
     * @param delimiter The delimiter used in the path.
     *
     * @returns The new symbol.
     */
    addNewNamespaceFromPathSync(parent: ScopedSymbol | undefined, path: string,
        delimiter?: string): NamespaceSymbol;

    /**
     * Asynchronously returns all symbols from this scope (and optionally those from dependencies) of a specific type.
     *
     * @param t The type of the symbols to return.
     * @param localOnly If true do not search dependencies.
     *
     * @returns A promise which resolves when all symbols are collected.
     */
    getAllSymbols<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly: boolean): Promise<T[]>;

    /**
     * Synchronously returns all symbols from this scope (and optionally those from dependencies) of a specific type.
     *
     * @param t The type of the symbols to return.
     * @param localOnly If true do not search dependencies.
     *
     * @returns A list with all symbols.
     */
    getAllSymbolsSync<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly: boolean): T[];

    /**
     * Asynchronously looks for a symbol which is connected with a given parse tree context.
     *
     * @param context The context to search for.
     *
     * @returns A promise resolving to the found symbol or undefined.
     */
    symbolWithContext(context: ParseTree): Promise<BaseSymbol | undefined>;

    /**
     * Synchronously looks for a symbol which is connected with a given parse tree context.
     *
     * @param context The context to search for.
     *
     * @returns The found symbol or undefined.
     */
    symbolWithContextSync(context: ParseTree): BaseSymbol | undefined;

    /**
     * Asynchronously resolves a name to a symbol.
     *
     * @param name The name of the symbol to find.
     * @param localOnly A flag indicating if only this symbol table should be used or also its dependencies.
     *
     * @returns A promise resolving to the found symbol or undefined.
     */
    resolve(name: string, localOnly: boolean): Promise<BaseSymbol | undefined>;

    /**
     * Synchronously resolves a name to a symbol.
     *
     * @param name The name of the symbol to find.
     * @param localOnly A flag indicating if only this symbol table should be used or also its dependencies.
     *
     * @returns The found symbol or undefined.
     */
    resolveSync(name: string, localOnly: boolean): BaseSymbol | undefined;
}

/** The main class managing all the symbols for a top level entity like a file, library or similar. */
export class SymbolTable extends ScopedSymbol implements ISymbolTable {
    /**  Other symbol information available to this instance. */
    protected dependencies: Set<SymbolTable> = new Set();

    public constructor(name: string, public readonly options: ISymbolTableOptions) {
        super(name);
    }

    public get info(): { dependencyCount: number, symbolCount: number; } {
        return {
            dependencyCount: this.dependencies.size,
            symbolCount: this.children.length,
        };
    }

    public override clear(): void {
        super.clear();
        this.dependencies.clear();
    }

    public addDependencies(...tables: SymbolTable[]): void {
        tables.forEach((value) => {
            this.dependencies.add(value);
        });
    }

    public removeDependency(table: SymbolTable): void {
        if (this.dependencies.has(table)) {
            this.dependencies.delete(table);
        }
    }

    public addNewSymbolOfType<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        parent: ScopedSymbol | undefined, ...args: Args): T {

        const result = new t(...args);
        if (!parent || parent === this) {
            this.addSymbol(result);
        } else {
            parent.addSymbol(result);
        }

        return result;
    }

    public async addNewNamespaceFromPath(parent: ScopedSymbol | undefined, path: string,
        delimiter = "."): Promise<NamespaceSymbol> {
        const parts = path.split(delimiter);
        let i = 0;
        let currentParent = parent ?? this;
        while (i < parts.length - 1) {
            const existing = await currentParent.resolve(parts[i], true);
            if (existing === undefined) {
                currentParent = this.addNewSymbolOfType(NamespaceSymbol, currentParent, parts[i]);
            } else if (existing instanceof NamespaceSymbol) {
                currentParent = existing;
            } else {
                throw new DuplicateSymbolError("Symbol '" + parts[i] + "' exists but is not a namespace.");
            }

            ++i;
        }

        return this.addNewSymbolOfType(NamespaceSymbol, currentParent, parts[parts.length - 1]);
    }

    public addNewNamespaceFromPathSync(parent: ScopedSymbol | undefined, path: string,
        delimiter = "."): NamespaceSymbol {
        const parts = path.split(delimiter);
        let i = 0;
        let currentParent = parent ?? this;

        while (i < parts.length - 1) {
            const existing = currentParent.resolveSync(parts[i], true);
            if (existing === undefined) {
                currentParent = this.addNewSymbolOfType(NamespaceSymbol, currentParent, parts[i]);
            } else if (existing instanceof NamespaceSymbol) {
                currentParent = existing;
            } else {
                throw new DuplicateSymbolError("Symbol '" + parts[i] + "' exists but is not a namespace.");
            }

            ++i;
        }

        return this.addNewSymbolOfType(NamespaceSymbol, currentParent, parts[parts.length - 1]);
    }

    public override async getAllSymbols<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly = false): Promise<T[]> {
        return this.collectSymbols(t, localOnly, new Set());
    }

    public override getAllSymbolsSync<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly = false): T[] {
        return this.collectSymbolsSync(t, localOnly, new Set());
    }

    public async symbolWithContext(context: ParseTree): Promise<BaseSymbol | undefined> {
        /**
         * Local function to find a symbol recursively.
         *
         * @param symbol The symbol to search through.
         *
         * @returns The symbol with the given context, if found.
         */
        const findRecursive = (symbol: BaseSymbol): BaseSymbol | undefined => {
            if (symbol.context === context) {
                return symbol;
            }

            if (symbol instanceof ScopedSymbol) {
                for (const child of symbol.children) {
                    const result = findRecursive(child);
                    if (result) {
                        return result;
                    }
                }
            }

            return undefined;
        };

        const symbols = await this.getAllSymbols(BaseSymbol);
        for (const symbol of symbols) {
            const result = findRecursive(symbol);
            if (result) {
                return result;
            }
        }

        return undefined;
    }

    public symbolWithContextSync(context: ParseTree): BaseSymbol | undefined {
        /**
         * Local function to find a symbol recursively.
         *
         * @param symbol The symbol to search through.
         *
         * @returns The symbol with the given context, if found.
         */
        const findRecursive = (symbol: BaseSymbol): BaseSymbol | undefined => {
            if (symbol.context === context) {
                return symbol;
            }

            if (symbol instanceof ScopedSymbol) {
                for (const child of symbol.children) {
                    const result = findRecursive(child);
                    if (result) {
                        return result;
                    }
                }
            }

            return undefined;
        };

        const symbols = this.getAllSymbolsSync(BaseSymbol);
        for (const symbol of symbols) {
            const result = findRecursive(symbol);
            if (result) {
                return result;
            }
        }

        return undefined;
    }

    public override async resolve(name: string, localOnly = false): Promise<BaseSymbol | undefined> {
        return this.resolveInternal(name, localOnly, new Set());
    }

    public override resolveSync(name: string, localOnly = false): BaseSymbol | undefined {
        return this.resolveInternalSync(name, localOnly, new Set());
    }

    /**
     * Resolves a name in this table and its dependencies. The visited set stops the search when dependencies form
     * a cycle (A depends on B, B on A).
     *
     * @param name The name of the symbol to resolve.
     * @param localOnly If true only this table is searched, not its dependencies.
     * @param visited The tables already visited by this lookup.
     *
     * @returns the found symbol or undefined.
     */
    private async resolveInternal(name: string, localOnly: boolean,
        visited: Set<SymbolTable>): Promise<BaseSymbol | undefined> {
        if (visited.has(this)) {
            return undefined;
        }
        visited.add(this);

        const result = await super.resolve(name, localOnly);
        if (!result && !localOnly) {
            for (const dependency of this.dependencies) {
                const dependencyResult = await dependency.resolveInternal(name, false, visited);
                if (dependencyResult) {
                    return dependencyResult;
                }
            }
        }

        return result;
    }

    private resolveInternalSync(name: string, localOnly: boolean,
        visited: Set<SymbolTable>): BaseSymbol | undefined {
        if (visited.has(this)) {
            return undefined;
        }
        visited.add(this);

        const result = super.resolveSync(name, localOnly);
        if (!result && !localOnly) {
            for (const dependency of this.dependencies) {
                const dependencyResult = dependency.resolveInternalSync(name, false, visited);
                if (dependencyResult) {
                    return dependencyResult;
                }
            }
        }

        return result;
    }

    /**
     * Collects the symbols of a given type from this table and, unless localOnly is set, from its dependencies.
     * The visited set stops the search when dependencies form a cycle (A depends on B, B on A).
     *
     * @param t The type of the symbols to collect.
     * @param localOnly If true only this table is searched, not its dependencies.
     * @param visited The tables already visited by this collection.
     *
     * @returns the collected symbols.
     */
    private async collectSymbols<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly: boolean, visited: Set<SymbolTable>): Promise<T[]> {
        if (visited.has(this)) {
            return [];
        }
        visited.add(this);

        const result: T[] = await super.getAllSymbols(t, localOnly);
        if (!localOnly) {
            for (const dependency of this.dependencies) {
                const dependencySymbols = await dependency.collectSymbols(t, false, visited);
                result.push(...dependencySymbols);
            }
        }

        return result;
    }

    private collectSymbolsSync<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly: boolean, visited: Set<SymbolTable>): T[] {
        if (visited.has(this)) {
            return [];
        }
        visited.add(this);

        const result: T[] = super.getAllSymbolsSync(t, localOnly);
        if (!localOnly) {
            for (const dependency of this.dependencies) {
                result.push(...dependency.collectSymbolsSync(t, false, visited));
            }
        }

        return result;
    }
}
