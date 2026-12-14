/*
 * Copyright (c) Mike Lischke. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { SymbolConstructor, BaseSymbol } from "./BaseSymbol.js";
import { DuplicateSymbolError } from "./DuplicateSymbolError.js";
import { type INamespaceSymbol } from "./NamespaceSymbol.js";

/** Defines the  */
export interface IScopedSymbol extends BaseSymbol {
    /**
     * @returns A promise resolving to all direct child symbols with a scope (e.g. classes in a module).
     */
    directScopes: Promise<ScopedSymbol[]>;

    children: BaseSymbol[];
    firstChild: BaseSymbol | undefined;
    lastChild: BaseSymbol | undefined;

    clear(): void;

    /**
     * Adds the given symbol to this scope. If it belongs already to a different scope
     * it is removed from that before adding it here.
     *
     * @param symbol The symbol to add as a child.
     */
    addSymbol(symbol: BaseSymbol): void;

    /** Removes the given symbol from this scope, if it exists. */
    removeSymbol(symbol: BaseSymbol): void;

    /**
     * Asynchronously retrieves child symbols of a given type from this symbol.
     *
     * @param t The type of of the objects to return.
     *
     * @returns A promise resolving to all (nested) children of the given type.
     */
    getNestedSymbolsOfType<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>): Promise<T[]>;

    /**
     * Synchronously retrieves child symbols of a given type from this symbol.
     *
     * @param t The type of of the objects to return.
     *
     * @returns A list of all (nested) children of the given type.
     */
    getNestedSymbolsOfTypeSync<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>): T[];

    /**
     * @param name If given only returns symbols with that name.
     *
     * @returns A promise resolving to symbols from this and all nested scopes in the order they were defined.
     */
    getAllNestedSymbols(name?: string): Promise<BaseSymbol[]>;

    /**
     * @param name If given only returns symbols with that name.
     *
     * @returns A list of all symbols from this and all nested scopes in the order they were defined.
     */
    getAllNestedSymbolsSync(name?: string): BaseSymbol[];

    /**
     * @param t The type of of the objects to return.
     *
     * @returns A promise resolving to direct children of a given type.
     */
    getSymbolsOfType<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>): Promise<T[]>;

    /**
     * TODO: add optional position dependency (only symbols defined before a given caret pos are viable).
     *
     * @param t The type of the objects to return.
     * @param localOnly If true only child symbols are returned, otherwise also symbols from the parent of this symbol
     *                  (recursively).
     *
     * @returns A promise resolving to all symbols of the the given type, accessible from this scope (if localOnly is
     *          false), within the owning symbol table.
     */
    getAllSymbols<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly?: boolean): Promise<T[]>;

    /**
     * TODO: add optional position dependency (only symbols defined before a given caret pos are viable).
     *
     * @param t The type of the objects to return.
     * @param localOnly If true only child symbols are returned, otherwise also symbols from the parent of this symbol
     *                  (recursively).
     *
     * @returns A list with all symbols of the the given type, accessible from this scope (if localOnly is
     *          false), within the owning symbol table.
     */
    getAllSymbolsSync<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly?: boolean): T[];

    /**
     * @param name The name of the symbol to resolve.
     * @param localOnly If true only child symbols are returned, otherwise also symbols from the parent of this symbol
     *                  (recursively).
     *
     * @returns A promise resolving to the first symbol with a given name, in the order of appearance in this scope
     *          or any of the parent scopes (conditionally).
     */
    resolve(name: string, localOnly?: boolean): Promise<BaseSymbol | undefined>;

    /**
     * @param name The name of the symbol to resolve.
     * @param localOnly If true only child symbols are returned, otherwise also symbols from the parent of this symbol
     *                  (recursively).
     *
     * @returns the first symbol with a given name, in the order of appearance in this scope
     *          or any of the parent scopes (conditionally).
     */
    resolveSync(name: string, localOnly?: boolean): BaseSymbol | undefined;

    /**
     * @param path The path consisting of symbol names separator by `separator`.
     * @param separator The character to separate path segments.
     *
     * @returns the symbol located at the given path through the symbol hierarchy.
     */
    symbolFromPath(path: string, separator: string): BaseSymbol | undefined;

    /**
     * @param child The child to search for.
     *
     * @returns the index of the given child symbol in the child list or -1 if it couldn't be found.
     */
    indexOfChild(child: BaseSymbol): number;

    /**
     * @param child The reference node.
     *
     * @returns the sibling symbol after the given child symbol, if one exists.
     */
    nextSiblingOf(child: BaseSymbol): BaseSymbol | undefined;

    /**
     * @param child The reference node.
     *
     * @returns the sibling symbol before the given child symbol, if one exists.
     */
    previousSiblingOf(child: BaseSymbol): BaseSymbol | undefined;

    /**
     * @param child The reference node.
     *
     * @returns the next symbol in definition order, regardless of the scope.
     */
    nextOf(child: BaseSymbol): BaseSymbol | undefined;
}

/** A symbol with a scope (so it can have child symbols). */
export class ScopedSymbol extends BaseSymbol implements IScopedSymbol {

    /** All child symbols in definition order. */
    #children: BaseSymbol[] = [];

    // All used child names. Used to detect name collisions.
    #names = new Map<string, number>();

    public constructor(name = "") {
        super(name);
    }

    /**
     * @returns A promise resolving to all direct child symbols with a scope (e.g. classes in a module).
     */
    public get directScopes(): Promise<ScopedSymbol[]> {
        return this.getSymbolsOfType(ScopedSymbol);
    }

    public get children(): BaseSymbol[] {
        return this.#children;
    }

    public get firstChild(): BaseSymbol | undefined {
        if (this.#children.length > 0) {
            return this.#children[0];
        }

        return undefined;
    }

    public get lastChild(): BaseSymbol | undefined {
        if (this.#children.length > 0) {
            return this.#children[this.#children.length - 1];
        }

        return undefined;
    }

    public clear(): void {
        for (const child of this.#children) {
            child.setParent(undefined);
        }

        this.#children = [];
        this.#names.clear();
    }

    /**
     * Adds the given symbol to this scope. If it belongs already to a different scope
     * it is removed from that before adding it here.
     *
     * @param symbol The symbol to add as a child.
     */
    public addSymbol(symbol: BaseSymbol): void {
        const symbolTable = this.symbolTable;
        const allowDuplicates = symbolTable?.options.allowDuplicateSymbols === true;
        const count = this.#names.get(symbol.name);
        const isOwnChild = this.#children.includes(symbol);

        // Check for duplicates before anything is changed, so a rejected symbol stays in its previous scope.
        if (!allowDuplicates && count !== undefined && !isOwnChild) {
            throw new DuplicateSymbolError("Attempt to add duplicate symbol '" + symbol.name + "'");
        }

        symbol.removeFromParent();

        if (allowDuplicates) {
            this.#names.set(symbol.name, (this.#names.get(symbol.name) ?? 0) + 1);
        } else {
            this.#names.set(symbol.name, 1);
        }

        this.#children.push(symbol);
        symbol.setParent(this);
    }

    public removeSymbol(symbol: BaseSymbol): void {
        const index = this.#children.indexOf(symbol);
        if (index > -1) {
            this.#children.splice(index, 1);
            symbol.setParent(undefined);

            const count = this.#names.get(symbol.name);
            if (count !== undefined) {
                if (count === 1) {
                    this.#names.delete(symbol.name);
                } else {
                    this.#names.set(symbol.name, count - 1);
                }
            }
        }
    }

    /**
     * Asynchronously retrieves child symbols of a given type from this symbol.
     *
     * @param t The type of of the objects to return.
     *
     * @returns A promise resolving to all (nested) children of the given type.
     */
    public async getNestedSymbolsOfType<T extends BaseSymbol, Args extends unknown[]>(
        t: SymbolConstructor<T, Args>): Promise<T[]> {
        const result: T[] = [];

        // Walk depth first so the result matches the synchronous twin and the definition order.
        for (const child of this.#children) {
            if (child instanceof t) {
                result.push(child);
            }

            if (child instanceof ScopedSymbol) {
                result.push(...await child.getNestedSymbolsOfType(t));
            }
        }

        return result;
    }

    /**
     * Synchronously retrieves child symbols of a given type from this symbol.
     *
     * @param t The type of of the objects to return.
     *
     * @returns A list of all (nested) children of the given type.
     */
    public getNestedSymbolsOfTypeSync<T extends BaseSymbol, Args extends unknown[]>(
        t: SymbolConstructor<T, Args>): T[] {
        const result: T[] = [];

        this.#children.forEach((child) => {
            if (child instanceof t) {
                result.push(child);
            }

            if (child instanceof ScopedSymbol) {
                result.push(...child.getNestedSymbolsOfTypeSync(t));
            }
        });

        return result;
    }

    /**
     * @param name If given only returns symbols with that name.
     *
     * @returns A promise resolving to symbols from this and all nested scopes in the order they were defined.
     */
    public async getAllNestedSymbols(name?: string): Promise<BaseSymbol[]> {
        const result: BaseSymbol[] = [];

        for (const child of this.#children) {
            if (!name || child.name === name) {
                result.push(child);
            }

            if (child instanceof ScopedSymbol) {
                result.push(...await child.getAllNestedSymbols(name));
            }
        }

        return result;
    }

    /**
     * @param name If given only returns symbols with that name.
     *
     * @returns A list of all symbols from this and all nested scopes in the order they were defined.
     */
    public getAllNestedSymbolsSync(name?: string): BaseSymbol[] {
        const result: BaseSymbol[] = [];

        this.#children.forEach((child) => {
            if (!name || child.name === name) {
                result.push(child);
            }

            if (child instanceof ScopedSymbol) {
                result.push(...child.getAllNestedSymbolsSync(name));
            }
        });

        return result;
    }

    /**
     * @param t The type of of the objects to return.
     *
     * @returns A promise resolving to direct children of a given type.
     */
    public getSymbolsOfType<T extends BaseSymbol, Args extends unknown[]>(
        t: SymbolConstructor<T, Args>): Promise<T[]> {
        const result: T[] = [];

        for (const child of this.#children) {
            if (child instanceof t) {
                result.push(child);
            }
        }

        return Promise.resolve(result);
    }

    /**
     * TODO: add optional position dependency (only symbols defined before a given caret pos are viable).
     *
     * @param t The type of the objects to return.
     * @param localOnly If true only child symbols are returned, otherwise also symbols from the parent of this symbol
     *                  (recursively).
     *
     * @returns A promise resolving to all symbols of the the given type, accessible from this scope (if localOnly is
     *          false), within the owning symbol table.
     */
    public async getAllSymbols<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly = false): Promise<T[]> {
        const result: T[] = [];
        const seen = new Set<T>();

        // Special handling for namespaces, which act like grouping symbols in this scope,
        // so we show them as available in this scope.
        for (const child of this.#children) {
            if (child instanceof t && !seen.has(child)) {
                seen.add(child);
                result.push(child);
            }

            if (this.isNamespace(child)) {
                const childSymbols = await child.getAllSymbols(t, true);
                for (const symbol of childSymbols) {
                    if (!seen.has(symbol)) {
                        seen.add(symbol);
                        result.push(symbol);
                    }
                }
            }
        }

        if (!localOnly) {
            if (this.parent) {
                const parentSymbols = await this.parent.getAllSymbols(t, localOnly);
                for (const symbol of parentSymbols) {
                    if (!seen.has(symbol)) {
                        seen.add(symbol);
                        result.push(symbol);
                    }
                }
            }
        }

        return result;
    }

    /**
     * TODO: add optional position dependency (only symbols defined before a given caret pos are viable).
     *
     * @param t The type of the objects to return.
     * @param localOnly If true only child symbols are returned, otherwise also symbols from the parent of this symbol
     *                  (recursively).
     *
     * @returns A list with all symbols of the the given type, accessible from this scope (if localOnly is
     *          false), within the owning symbol table.
     */
    public getAllSymbolsSync<T extends BaseSymbol, Args extends unknown[]>(t: SymbolConstructor<T, Args>,
        localOnly = false): T[] {
        const result: T[] = [];
        const seen = new Set<T>();

        // Special handling for namespaces, which act like grouping symbols in this scope,
        // so we show them as available in this scope.
        for (const child of this.#children) {
            if (child instanceof t && !seen.has(child)) {
                seen.add(child);
                result.push(child);
            }

            if (this.isNamespace(child)) {
                const childSymbols = child.getAllSymbolsSync(t, true);
                for (const symbol of childSymbols) {
                    if (!seen.has(symbol)) {
                        seen.add(symbol);
                        result.push(symbol);
                    }
                }
            }
        }

        if (!localOnly) {
            if (this.parent) {
                const parentSymbols = this.parent.getAllSymbolsSync(t, localOnly);
                for (const symbol of parentSymbols) {
                    if (!seen.has(symbol)) {
                        seen.add(symbol);
                        result.push(symbol);
                    }
                }
            }
        }

        return result;
    }

    /**
     * @param name The name of the symbol to resolve.
     * @param localOnly If true only child symbols are returned, otherwise also symbols from the parent of this symbol
     *                  (recursively).
     *
     * @returns A promise resolving to the first symbol with a given name, in the order of appearance in this scope
     *          or any of the parent scopes (conditionally).
     */
    public override async resolve(name: string, localOnly = false): Promise<BaseSymbol | undefined> {
        return new Promise((resolve) => {
            for (const child of this.#children) {
                if (child.name === name) {
                    resolve(child);

                    return;
                }
            }

            // Nothing found locally. Let the parent continue.
            if (!localOnly) {
                if (this.parent) {
                    resolve(this.parent.resolve(name, false));

                    return;
                }
            }

            resolve(undefined);
        });
    }

    /**
     * @param name The name of the symbol to resolve.
     * @param localOnly If true only child symbols are returned, otherwise also symbols from the parent of this symbol
     *                  (recursively).
     *
     * @returns the first symbol with a given name, in the order of appearance in this scope
     *          or any of the parent scopes (conditionally).
     */
    public override resolveSync(name: string, localOnly = false): BaseSymbol | undefined {
        for (const child of this.#children) {
            if (child.name === name) {
                return child;
            }
        }

        // Nothing found locally. Let the parent continue.
        if (!localOnly) {
            if (this.parent) {
                return this.parent.resolveSync(name, false);

            }
        }

        return undefined;
    }

    /**
     * @param path The path consisting of symbol names separator by `separator`.
     * @param separator The character to separate path segments.
     *
     * @returns the symbol located at the given path through the symbol hierarchy.
     */
    public symbolFromPath(path: string, separator = "."): BaseSymbol | undefined {
        const elements = path.split(separator);
        let index = 0;
        if (elements[0] === this.name || elements[0].length === 0) {
            ++index;
        }

        // eslint-disable-next-line @typescript-eslint/no-this-alias
        let result: BaseSymbol = this;
        while (index < elements.length) {
            if (!(result instanceof ScopedSymbol)) {
                return undefined;
            }

            // eslint-disable-next-line no-loop-func
            const child = result.children.find((candidate) => { return candidate.name === elements[index]; });
            if (!child) {
                return undefined;
            }

            result = child;
            ++index;
        }

        return result;
    }

    /**
     * @param child The child to search for.
     *
     * @returns the index of the given child symbol in the child list or -1 if it couldn't be found.
     */
    public indexOfChild(child: BaseSymbol): number {
        return this.#children.findIndex((value: BaseSymbol) => { return value === child; });
    }

    /**
     * @param child The reference node.
     *
     * @returns the sibling symbol after the given child symbol, if one exists.
     */
    public nextSiblingOf(child: BaseSymbol): BaseSymbol | undefined {
        const index = this.indexOfChild(child);
        if (index === -1 || index >= this.#children.length - 1) {
            return undefined;
        }

        return this.#children[index + 1];
    }

    /**
     * @param child The reference node.
     *
     * @returns the sibling symbol before the given child symbol, if one exists.
     */
    public previousSiblingOf(child: BaseSymbol): BaseSymbol | undefined {
        const index = this.indexOfChild(child);
        if (index < 1) {
            return undefined;
        }

        return this.#children[index - 1];
    }

    /**
     * @param child The reference node.
     *
     * @returns the next symbol in definition order, regardless of the scope.
     */
    public nextOf(child: BaseSymbol): BaseSymbol | undefined {
        if (child.parent !== this) {
            return child.parent?.nextOf(child);
        }

        // A scope is entered before its first child, so that child is the next symbol in definition order.
        if (child instanceof ScopedSymbol && child.children.length > 0) {
            return child.children[0];
        }

        // Walk up until a scope has a sibling after the current one. Returning a scope's first child here would
        // jump back into a body we are leaving.
        let current = child;
        while (current.parent) {
            const sibling = current.parent.nextSiblingOf(current);
            if (sibling) {
                return sibling;
            }
            current = current.parent;
        }

        return undefined;
    }

    private isNamespace(candidate: unknown): candidate is INamespaceSymbol {
        return (candidate as INamespaceSymbol).inline !== undefined
            && (candidate as INamespaceSymbol).attributes !== undefined;
    }
}
