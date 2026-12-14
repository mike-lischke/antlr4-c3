/*
 * This file is released under the MIT license.
 * Copyright (c) 2016, 2023 Mike Lischke
 *
 * See LICENSE file for more info.
 */

import { CommonToken, TerminalNode } from "antlr4ng";
import { assert, describe, expect, it } from "vitest";

import { BaseSymbol } from "../src/BaseSymbol";
import { BlockSymbol } from "../src/BlockSymbol";
import { ClassSymbol } from "../src/ClassSymbol";
import { DuplicateSymbolError } from "../src/DuplicateSymbolError";
import { FieldSymbol } from "../src/FieldSymbol";
import { FundamentalType } from "../src/FundamentalType";
import { InterfaceSymbol } from "../src/InterfaceSymbol";
import { LiteralSymbol } from "../src/LiteralSymbol";
import { MethodSymbol } from "../src/MethodSymbol";
import { NamespaceSymbol } from "../src/NamespaceSymbol";
import { RoutineSymbol } from "../src/RoutineSymbol";
import { ScopedSymbol } from "../src/ScopedSymbol";
import { SymbolTable } from "../src/SymbolTable";
import { TypeAlias } from "../src/TypeAlias";
import { VariableSymbol } from "../src/VariableSymbol";

const dummyNode = new TerminalNode(CommonToken.fromSource([null, null], 0, 0, 10, 20));

/**
 * Creates a single symbol table setup with a simple base structure:
 *   - [0] classes and interfaces, with [1] methods and [2] fields
 *   - two blocks in each method and 1 variable in each block.
 * In addition to that some global symbols are added ([3] variables, [4] literals).
 * If namespaces are given then the classes are distributed among them in a round-robin fashion.
 *
 * @param name The name of the new symbol table.
 * @param counts An array containing the numbers for the objects to create.
 * @param namespaces A list of namespace names to create.
 * @returns A promise resolving to the created symbol table.
 */
const createClassSymbolTable = async (name: string, counts: number[],
    namespaces?: string[]): Promise<SymbolTable> => {
    const symbolTable = new SymbolTable(name, { allowDuplicateSymbols: false });

    const nsSymbols: Array<NamespaceSymbol | undefined> = [undefined];
    let nsIndex = 0;
    let nsCount = 1;

    if (namespaces && namespaces.length > 0) {
        nsCount = namespaces.length;
        for (let i = 0; i < nsCount; ++i) {
            nsSymbols[i] = await symbolTable.addNewNamespaceFromPath(undefined, namespaces[i]);
        }
    }

    for (let i = 0; i < counts[0]; ++i) {
        const classSymbol = symbolTable.addNewSymbolOfType(ClassSymbol, nsSymbols[nsIndex], `class${i}`, [], []);
        const interfaceSymbol = symbolTable.addNewSymbolOfType(InterfaceSymbol, undefined, `interface${i}`, []);

        for (let j = 0; j < counts[2]; ++j) {
            symbolTable.addNewSymbolOfType(FieldSymbol, classSymbol, `field${j}`, undefined);
            symbolTable.addNewSymbolOfType(FieldSymbol, interfaceSymbol, `field${j}`, undefined);
        }

        for (let j = 0; j < counts[1]; ++j) {
            const method = symbolTable.addNewSymbolOfType(MethodSymbol, classSymbol, `method${j}`);
            symbolTable.addNewSymbolOfType(MethodSymbol, interfaceSymbol, `method${j}`);

            // Blocks are created and added in an alternative way (only for classes).
            const block1 = symbolTable.addNewSymbolOfType(BlockSymbol, undefined, "block1"); // Block at top level.
            symbolTable.addNewSymbolOfType(VariableSymbol, block1, "var1", 17, FundamentalType.integerType);
            const block2 = symbolTable.addNewSymbolOfType(BlockSymbol, undefined, "block2");
            const symbol = symbolTable.addNewSymbolOfType(VariableSymbol, block2, "var1", 3.142,
                FundamentalType.floatType);
            if (j === counts[1] - 1) {
                symbol.context = dummyNode;
            }

            // Now move the blocks from global level to the method.
            method.addSymbol(block1);
            method.addSymbol(block2);
        }

        ++nsIndex;
        if (nsIndex === nsCount) {
            nsIndex = 0;
        }
    }

    for (let i = 0; i < counts[3]; ++i) {
        symbolTable.addNewSymbolOfType(VariableSymbol, undefined, `globalVar${i}`, 42,
            FundamentalType.integerType);
    }

    for (let i = 0; i < counts[4]; ++i) {
        symbolTable.addNewSymbolOfType(LiteralSymbol, undefined, `globalConst${i}`, "string constant",
            FundamentalType.stringType);
    }

    return symbolTable;
};

// Begin of the tests.
describe("Symbol Table Tests", () => {
    it("Single table base tests", async () => {
        const symbolTable = await createClassSymbolTable("main", [3, 3, 4, 5, 5]);
        const info = symbolTable.info;
        expect(info.dependencyCount).toEqual(0);
        expect(info.symbolCount).toEqual(16); // 5 + 5 top level symbols + 3 classes + 3 interfaces.

        try {
            symbolTable.addNewSymbolOfType(VariableSymbol, undefined, "globalVar3", undefined);
            assert.fail();
        } catch (e) {
            if (e instanceof DuplicateSymbolError) {
                expect(e.message).toEqual("Attempt to add duplicate symbol 'globalVar3'");
                expect(e.name).toEqual("DuplicateSymbolError");
            } else {
                assert.fail();
            }
        }

        const class1 = await symbolTable.resolve("class1");
        expect(class1).toBeInstanceOf(ClassSymbol);
        expect(class1).toBeInstanceOf(ClassSymbol);
        const method2 = await (class1 as ClassSymbol).resolve("method2");
        expect(method2).toBeInstanceOf(MethodSymbol);
        const scopes = await (method2 as MethodSymbol).directScopes;
        expect(scopes.length).toEqual(2); // 2 anonymous blocks.
        expect(scopes[0]).toBeInstanceOf(ScopedSymbol);

        const block1 = scopes[0];

        const duplicateMethod = symbolTable.addNewSymbolOfType(MethodSymbol, undefined, "method2");
        try {
            (class1 as ClassSymbol).addSymbol(duplicateMethod); // Must throw.
            assert.fail();
        } catch (e) {
            if (e instanceof DuplicateSymbolError) {
                expect(e.message).toEqual("Attempt to add duplicate symbol 'method2'");

                // A rejected add must not detach the symbol from its previous scope.
                expect(duplicateMethod.parent).toBe(symbolTable);
            } else {
                assert.fail();
            }
        }
        duplicateMethod.removeFromParent();

        let variable = await scopes[0].resolve("globalVar3"); // Resolves to the global var 3.
        expect(variable).toBeInstanceOf(VariableSymbol);
        expect(variable!.root).toEqual(symbolTable);

        variable = await scopes[0].resolve("globalVar3", true); // Try only local vars.
        expect(variable).toEqual(undefined);

        variable = await scopes[0].resolve("var1"); // Now resolves to local var.
        expect(variable!.root).toEqual(class1);
        expect(variable!.getParentOfType(MethodSymbol)).toEqual(method2);

        const methods = await (class1 as ClassSymbol).getSymbolsOfType(MethodSymbol);
        expect(methods.length).toEqual(3);
        const symbols = await (method2 as MethodSymbol).getSymbolsOfType(ScopedSymbol);
        expect(symbols.length).toEqual(2);
        expect(await block1.resolve("class1", false)).toEqual(class1);

        const symbolPaths = variable!.symbolPath;
        expect(symbolPaths.length).toEqual(5);
        expect(symbolPaths[0].name).toEqual("var1");
        expect(symbolPaths[1].name).toEqual("block1");
        expect(symbolPaths[2].name).toEqual("method2");
        expect(symbolPaths[3].name).toEqual("class1");
        expect(symbolPaths[4].name).toEqual("main");

        expect(method2!.qualifiedName()).toEqual("class1.method2");
        expect(method2!.qualifiedName("-", true)).toEqual("main-class1-method2");
        expect(variable!.qualifiedName()).toEqual("block1.var1");
        expect(variable!.qualifiedName("#")).toEqual("block1#var1");
        expect(variable!.qualifiedName(".", false, true)).toEqual("block1.var1");
        expect(variable!.qualifiedName(".", true, false)).toEqual("main.class1.method2.block1.var1");
        expect(variable!.qualifiedName(".", true, true)).toEqual("main.class1.method2.block1.var1");

        const allSymbols = await symbolTable.getAllNestedSymbols();
        expect(allSymbols.length).toEqual(94);

        const blockVariable = allSymbols.find((symbol) => {
            return symbol.qualifiedName(".", true) === "main.class1.method2.block1.var1";
        });
        expect(blockVariable).toBeDefined();

        const foundSymbol = symbolTable.symbolFromPath("main.class2.method0.block2.var1");
        expect(foundSymbol).toBeDefined();
        expect(allSymbols).toContain(foundSymbol);

        expect(symbolTable).toEqual(symbolTable.symbolTable);
    });

    it("Single table type checks", async () => {
        // Create a symbol table with all the symbols we have in the lib and query it for some collections.
        // Start with a standard table containing a class with a single method, a global var and a global
        // literal symbol. Hierarchy is not really important here.
        const symbolTable = await createClassSymbolTable("main", [1, 1, 1, 1, 1]);

        // Now add all the other symbols.
        symbolTable.addNewSymbolOfType(TypeAlias, undefined, "newBool", FundamentalType.boolType);
        symbolTable.addNewSymbolOfType(RoutineSymbol, undefined, "routine1", FundamentalType.integerType);
        symbolTable.addNewSymbolOfType(FieldSymbol, undefined, "field1", FundamentalType.floatType);

        // TODO: finish this test.
    });

    it("Single table stress test", async () => {
        const symbolTable = await createClassSymbolTable("table", [300, 30, 20, 1000, 1000]);

        let symbols = await symbolTable.getAllNestedSymbols();
        expect(symbols.length).toEqual(68600);
        symbols = await symbolTable.getNestedSymbolsOfType(ClassSymbol);
        expect(symbols.length).toEqual(300);
        symbols = await symbolTable.getNestedSymbolsOfType(MethodSymbol);
        expect(symbols.length).toEqual(18000);
        symbols = await symbolTable.getNestedSymbolsOfType(ScopedSymbol);
        expect(symbols.length).toEqual(36600);

        // Includes class fields.
        symbols = await symbolTable.getNestedSymbolsOfType(VariableSymbol);
        expect(symbols.length).toEqual(31000);
        symbols = await symbolTable.getNestedSymbolsOfType(FieldSymbol);
        expect(symbols.length).toEqual(12000);
        symbols = await symbolTable.getNestedSymbolsOfType(LiteralSymbol);
        expect(symbols.length).toEqual(1000);
    });

    it("Single table namespace tests", async () => {
        const symbolTable = await createClassSymbolTable("main", [30, 10, 10, 100, 100], ["ns1", "ns2",
            "ns1.ns3.ns5", "ns1.ns4.ns6.ns8"]);

        const namespaces = await symbolTable.getNestedSymbolsOfType(NamespaceSymbol);
        expect(namespaces.length).toEqual(7);

        // This call does a depth-first search, so all the deeper nested namespaces appear at the lower indexes
        // and the less nested ones at the end of the list.
        const methods = await symbolTable.getNestedSymbolsOfType(MethodSymbol);
        expect(methods.length).toEqual(600);
        expect(methods[2].qualifiedName(".", true)).toEqual("main.ns1.ns3.ns5.class2.method2");
        expect(methods[299].qualifiedName(".", true)).toEqual("main.ns2.class29.method9");
    });

    it("Multi table tests", async () => {
        // Interactions between linked symbol tables. We use 5 tables here:
        // - the main table as in the single table tests.
        // - a system functions table
        // - a table with variables, which has 2 other dependencies (functions in same namespace as system
        //   functions and one in a different namespace)
        const main = await createClassSymbolTable("main", [30, 10, 10, 100, 100]);
        const systemFunctions = new SymbolTable("system functions", { allowDuplicateSymbols: false });
        const namespace1 = systemFunctions.addNewSymbolOfType(NamespaceSymbol, undefined, "ns1");
        for (let i = 0; i < 333; ++i) {
            systemFunctions.addNewSymbolOfType(RoutineSymbol, namespace1, `func${i}`);
        }
        main.addDependencies(systemFunctions);

        const libFunctions = new SymbolTable("library functions", { allowDuplicateSymbols: false });
        const namespace2 = libFunctions.addNewSymbolOfType(NamespaceSymbol, undefined, "ns2");
        for (let i = 0; i < 444; ++i) {
            // Same names as in the system functions but different namespace.
            libFunctions.addNewSymbolOfType(RoutineSymbol, namespace2, `func${i}`);
        }

        const libVariables = new SymbolTable("library variables", { allowDuplicateSymbols: false });

        // Like for the system functions.
        const namespace3 = libVariables.addNewSymbolOfType(NamespaceSymbol, undefined, "ns1");
        for (let i = 0; i < 555; ++i) {
            libVariables.addNewSymbolOfType(VariableSymbol, namespace3, `var${i}`, undefined);
        }

        const libFunctions2 = new SymbolTable("library functions 2", { allowDuplicateSymbols: false });
        const namespace4 = libFunctions2.addNewSymbolOfType(NamespaceSymbol, undefined, "ns1");
        for (let i = 0; i < 666; ++i) {
            // Same names as in the system functions but different namespace.
            libFunctions2.addNewSymbolOfType(RoutineSymbol, namespace4, `func${i}`);
        }

        libVariables.addDependencies(libFunctions, libFunctions2);
        main.addDependencies(systemFunctions, libVariables);

        // Note: namespaces are handled in the context of their parent.
        // Symbols in a namespace/module/library are accessible from their parent.
        let allSymbols = await main.getAllSymbols(BaseSymbol);
        expect(allSymbols.length).toEqual(2262);

        allSymbols = await main.getAllSymbols(RoutineSymbol);
        expect(allSymbols.length).toEqual(1443);

        // System functions alone + the namespace.
        expect((await systemFunctions.getAllSymbols(BaseSymbol)).length).toEqual(334);

        // Lib functions alone + the namespace.
        expect((await libFunctions.getAllSymbols(BaseSymbol)).length).toEqual(445);

        // Lib variables + lib functions + namespaces.
        expect((await libVariables.getAllSymbols(BaseSymbol)).length).toEqual(1668);

        // Lib functions in "ns1" only + the namespace.
        expect((await libFunctions2.getAllSymbols(RoutineSymbol)).length).toEqual(666);
    });

    it("Collects symbols from enclosing scopes exactly once", async () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        const classSymbol = symbolTable.addNewSymbolOfType(ClassSymbol, undefined, "class0", [], []);
        const field = symbolTable.addNewSymbolOfType(VariableSymbol, classSymbol, "field", 1);
        const global = symbolTable.addNewSymbolOfType(VariableSymbol, undefined, "global", 2);
        const namespace = symbolTable.addNewSymbolOfType(NamespaceSymbol, undefined, "ns");
        const namespaced = symbolTable.addNewSymbolOfType(VariableSymbol, namespace, "namespaced", 3);

        const syncSymbols = classSymbol.getAllSymbolsSync(VariableSymbol);
        expect(syncSymbols).toHaveLength(3);
        expect(syncSymbols[0]).toBe(field);
        expect(syncSymbols[1]).toBe(global);
        expect(syncSymbols[2]).toBe(namespaced);

        const asyncSymbols = await classSymbol.getAllSymbols(VariableSymbol);
        expect(asyncSymbols).toHaveLength(3);
        expect(asyncSymbols[0]).toBe(field);
        expect(asyncSymbols[1]).toBe(global);
        expect(asyncSymbols[2]).toBe(namespaced);

        // A local-only lookup must not ascend to the parent scope.
        expect(classSymbol.getAllSymbolsSync(VariableSymbol, true)).toHaveLength(1);
        expect(await classSymbol.getAllSymbols(VariableSymbol, true)).toHaveLength(1);
    });

    it("Collects namespace symbols from enclosing scopes exactly once", async () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        const secondLevel = symbolTable.addNewSymbolOfType(NamespaceSymbol, undefined, "secondLevel");
        const secondLevelA = symbolTable.addNewSymbolOfType(VariableSymbol, secondLevel, "secondLevel_A", 1);
        const thirdLevel = symbolTable.addNewSymbolOfType(NamespaceSymbol, secondLevel, "thirdLevel");
        const thirdLevelA = symbolTable.addNewSymbolOfType(VariableSymbol, thirdLevel, "thirdLevel_A", 2);
        const thirdLevelB = symbolTable.addNewSymbolOfType(VariableSymbol, thirdLevel, "thirdLevel_B", 3);
        const thirdLevelC = symbolTable.addNewSymbolOfType(VariableSymbol, thirdLevel, "thirdLevel_C", 4);

        const secondLevelExpected = [secondLevelA, thirdLevelA, thirdLevelB, thirdLevelC];
        expect(secondLevel.getAllSymbolsSync(VariableSymbol)).toEqual(secondLevelExpected);
        expect(await secondLevel.getAllSymbols(VariableSymbol)).toEqual(secondLevelExpected);

        const thirdLevelExpected = [thirdLevelA, thirdLevelB, thirdLevelC, secondLevelA];
        expect(thirdLevel.getAllSymbolsSync(VariableSymbol)).toEqual(thirdLevelExpected);
        expect(await thirdLevel.getAllSymbols(VariableSymbol)).toEqual(thirdLevelExpected);

        const inner = symbolTable.addNewSymbolOfType(ClassSymbol, thirdLevel, "inner", [], []);
        const innerVariable = symbolTable.addNewSymbolOfType(VariableSymbol, inner, "innerVariable", 5);

        const innerExpected = [innerVariable, thirdLevelA, thirdLevelB, thirdLevelC, secondLevelA];
        expect(inner.getAllSymbolsSync(VariableSymbol)).toEqual(innerExpected);
        expect(await inner.getAllSymbols(VariableSymbol)).toEqual(innerExpected);
    });

    it("Navigates in definition order across scope boundaries", () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        const class1 = symbolTable.addNewSymbolOfType(ClassSymbol, undefined, "class1", [], []);
        const member = symbolTable.addNewSymbolOfType(VariableSymbol, class1, "member", 1);
        const class2 = symbolTable.addNewSymbolOfType(ClassSymbol, undefined, "class2", [], []);
        const member2 = symbolTable.addNewSymbolOfType(VariableSymbol, class2, "member2", 2);

        // A scope is entered before its first child.
        expect(class1.next).toBe(member);

        // Leaving a scope continues with the next sibling of the enclosing scope, not with its own first child.
        expect(member.next).toBe(class2);
        expect(class2.previousSibling).toBe(class1);

        // The end of the table has no successor and must not throw.
        expect(member2.next).toBeUndefined();
    });

    it("Namespace paths reject non-namespace elements", async () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        const outer = symbolTable.addNewSymbolOfType(ClassSymbol, undefined, "outer", [], []);

        await expect(symbolTable.addNewNamespaceFromPath(undefined, "outer.inner")).rejects.toThrow(
            DuplicateSymbolError);
        expect(() => {
            return symbolTable.addNewNamespaceFromPathSync(undefined, "outer.inner");
        }).toThrow(DuplicateSymbolError);
        expect(outer.children).toHaveLength(0);

        const namespace = symbolTable.addNewNamespaceFromPathSync(undefined, "a.b");
        expect(namespace).toBeInstanceOf(NamespaceSymbol);
        expect(namespace.qualifiedName(".", true)).toEqual("main.a.b");
    });

    it("Terminates on cyclic table dependencies", async () => {
        const tableA = new SymbolTable("a", { allowDuplicateSymbols: false });
        const tableB = new SymbolTable("b", { allowDuplicateSymbols: false });
        const fromA = tableA.addNewSymbolOfType(VariableSymbol, undefined, "fromA", 1);
        const fromB = tableB.addNewSymbolOfType(VariableSymbol, undefined, "fromB", 2);

        tableA.addDependencies(tableB);
        tableB.addDependencies(tableA);

        expect(tableA.getAllSymbolsSync(VariableSymbol)).toEqual([fromA, fromB]);
        expect(await tableA.getAllSymbols(VariableSymbol)).toEqual([fromA, fromB]);

        expect(tableA.resolveSync("fromB")).toBe(fromB);
        expect(await tableA.resolve("fromB")).toBe(fromB);
    });

    it("Detaches children when a scope is cleared", () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        const variable = symbolTable.addNewSymbolOfType(VariableSymbol, undefined, "v", 1);

        symbolTable.clear();

        expect(symbolTable.children).toHaveLength(0);
        expect(variable.parent).toBeUndefined();
    });

    it("Returns nested symbols in definition order for both API variants", async () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        const classSymbol = symbolTable.addNewSymbolOfType(ClassSymbol, undefined, "class0", [], []);
        const block = symbolTable.addNewSymbolOfType(BlockSymbol, classSymbol, "block");
        const inner = symbolTable.addNewSymbolOfType(VariableSymbol, block, "inner", 1);
        const direct = symbolTable.addNewSymbolOfType(VariableSymbol, classSymbol, "direct", 2);

        // A block is entered before the member that follows it.
        expect(symbolTable.getNestedSymbolsOfTypeSync(VariableSymbol)).toEqual([inner, direct]);
        expect(await symbolTable.getNestedSymbolsOfType(VariableSymbol)).toEqual([inner, direct]);

        const syncNested = symbolTable.getAllNestedSymbolsSync();
        expect(await symbolTable.getAllNestedSymbols()).toEqual(syncNested);
    });

    it("Honours localOnly in routine variable lookups", async () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        symbolTable.addNewSymbolOfType(VariableSymbol, undefined, "globalVar", 1);
        const method = symbolTable.addNewSymbolOfType(MethodSymbol, undefined, "method");
        const localVar = symbolTable.addNewSymbolOfType(VariableSymbol, method, "localVar", 2);

        expect(await method.getVariables()).toEqual([localVar]);

        const allVariables = await method.getVariables(false);
        expect(allVariables).toHaveLength(2);
        expect(allVariables[0]).toBe(localVar);
        expect(allVariables[1].name).toEqual("globalVar");
    });

    it("Symbol navigation", async () => {
        const symbolTable = await createClassSymbolTable("main", [10, 10, 10, 20, 34], []);

        const namespaces = await symbolTable.getNestedSymbolsOfType(NamespaceSymbol);
        expect(namespaces.length).toEqual(0);

        // Does not include constant values (which are literals). Still such variables may appear in
        // below navigation methods and are compared by name, instead of reference.
        const variables = await symbolTable.getNestedSymbolsOfType(VariableSymbol);
        expect(variables.length).toEqual(420);

        // A member of an interface: field1 sits between field0 and field2 and is followed by the methods.
        const interfaceSymbol = await symbolTable.resolve("interface0");
        expect(interfaceSymbol).toBeInstanceOf(InterfaceSymbol);

        const parent7 = interfaceSymbol as InterfaceSymbol;
        const field7 = parent7.children[1];
        expect(field7).toBeInstanceOf(FieldSymbol);
        expect(field7.firstSibling).toBe(parent7.children[0]);
        expect(field7.previousSibling).toBe(parent7.children[0]);
        expect(field7.nextSibling).toBe(parent7.children[2]);
        expect(field7.lastSibling!.name).toEqual("method9");

        expect(field7.firstSibling!.firstSibling!.firstSibling!.firstSibling).toBe(field7.firstSibling);
        expect(field7.lastSibling!.lastSibling!.lastSibling!.lastSibling).toBe(field7.lastSibling);
        expect(field7.firstSibling!.lastSibling!.firstSibling!.firstSibling).toBe(field7.firstSibling);
        expect(field7.lastSibling!.firstSibling!.firstSibling!.lastSibling).toBe(field7.lastSibling);

        expect(parent7.indexOfChild(field7)).toEqual(1);
        expect(parent7.firstChild).toBe(field7.firstSibling);
        expect(parent7.lastChild).toBe(field7.lastSibling);

        // A local variable (a single one in a block).
        const blocks = await symbolTable.getNestedSymbolsOfType(BlockSymbol);
        const block1 = blocks[0];
        expect(block1.children).toHaveLength(1);

        const var1 = block1.children[0];
        expect(var1).toBeInstanceOf(VariableSymbol);
        expect(var1.firstSibling).toBe(var1);
        expect(var1.lastSibling).toBe(var1);
        expect(var1.previousSibling).toBeUndefined();
        expect(var1.nextSibling).toBeUndefined();

        expect(var1.firstSibling!.firstSibling!.firstSibling!.firstSibling).toBe(var1.firstSibling);
        expect(var1.lastSibling!.lastSibling!.lastSibling!.lastSibling).toBe(var1.lastSibling);
        expect(var1.firstSibling!.lastSibling!.firstSibling!.firstSibling).toBe(var1.firstSibling);
        expect(var1.lastSibling!.firstSibling!.firstSibling!.lastSibling).toBe(var1.lastSibling);

        expect(block1.indexOfChild(field7)).toEqual(-1);
        expect(block1.indexOfChild(var1)).toEqual(0);
        expect(block1.firstChild).toBe(var1.firstSibling);
        expect(block1.lastChild).toBe(var1.lastSibling);

        // A global variable, followed by the literal symbols.
        const var15 = await symbolTable.resolve("globalVar19");
        expect(var15).toBeInstanceOf(VariableSymbol);
        expect(var15!.firstSibling).toBe(symbolTable.firstChild);
        expect(var15!.lastSibling!.name).toEqual("globalConst33");
        expect(var15!.previousSibling?.name).toEqual("globalVar18");
        expect(var15!.nextSibling?.name).toEqual("globalConst0");
        expect(var15!.parent).toBe(symbolTable);

        const st1 = var15!.parent as ScopedSymbol;
        expect(st1.indexOfChild(var15!)).toEqual(39);
        expect(st1.firstChild).toBe(var15!.firstSibling);
        expect(st1.lastChild).toBe(var15!.lastSibling);

        // The last symbol of block1 is followed by block2, the next sibling of the enclosing block scope.
        const lastLocal = symbolTable.symbolFromPath("main.class6.method7.block1.var1");
        expect(lastLocal).toBeDefined();
        expect(lastLocal!.next?.qualifiedName(".", true)).toEqual("main.class6.method7.block2");

        const symbol = await symbolTable.symbolWithContext(dummyNode);
        expect(symbol).toBeDefined();
        expect(symbol!.qualifiedName(".", true)).toEqual("main.class0.method9.block2.var1");
    });

    it("Search context in large single field list", { timeout: 15000 }, async () => {
        const symbolTable = await createClassSymbolTable("main", [1, 1, 100000], []);

        const symbol = symbolTable.symbolWithContextSync(dummyNode);
        expect(symbol).toBeDefined();
        expect(symbol!.qualifiedName(".", true)).toEqual("main.class0.method0.block2.var1");
    });

    it("Finds context in deeply nested symbols without recursion", async () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        const leaf = new VariableSymbol("leaf", 1);
        leaf.context = dummyNode;

        let scope = new BlockSymbol("block0");
        scope.addSymbol(leaf);
        for (let i = 1; i < 20000; ++i) {
            const parent = new BlockSymbol(`block${i}`);
            parent.addSymbol(scope);
            scope = parent;
        }
        symbolTable.addSymbol(scope);

        expect(symbolTable.symbolWithContextSync(dummyNode)).toBe(leaf);
        expect(await symbolTable.symbolWithContext(dummyNode)).toBe(leaf);
    });

    it("Searches context only in local symbols", async () => {
        const symbolTable = new SymbolTable("main", { allowDuplicateSymbols: false });
        const dependency = new SymbolTable("dependency", { allowDuplicateSymbols: false });
        const dependencySymbol = dependency.addNewSymbolOfType(VariableSymbol, undefined, "dependencyVariable", 1);
        dependencySymbol.context = dummyNode;
        symbolTable.addDependencies(dependency);

        expect(symbolTable.symbolWithContextSync(dummyNode)).toBeUndefined();
        expect(await symbolTable.symbolWithContext(dummyNode)).toBeUndefined();
    });
});
