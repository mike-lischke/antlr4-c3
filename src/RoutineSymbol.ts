/*
 * Copyright (c) Mike Lischke. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

import { ParameterSymbol } from "./ParameterSymbol.js";
import { ScopedSymbol } from "./ScopedSymbol.js";
import { VariableSymbol } from "./VariableSymbol.js";
import { IType } from "./types.js";

/** A standalone function/procedure/rule. */
export class RoutineSymbol extends ScopedSymbol {
    public returnType?: IType; // Can be null if result is void.

    public constructor(name: string, returnType?: IType) {
        super(name);
        this.returnType = returnType;
    }

    /**
     * @param localOnly If true only variables directly in this routine are returned, otherwise also variables
     *                  accessible from the enclosing scopes.
     *
     * @returns the variables of this routine.
     */
    public getVariables(localOnly = true): Promise<VariableSymbol[]> {
        return localOnly ? this.getSymbolsOfType(VariableSymbol) : this.getAllSymbols(VariableSymbol);
    }

    /**
     * @param localOnly If true only parameters directly in this routine are returned, otherwise also parameters
     *                  accessible from the enclosing scopes.
     *
     * @returns the parameters of this routine.
     */
    public getParameters(localOnly = true): Promise<ParameterSymbol[]> {
        return localOnly ? this.getSymbolsOfType(ParameterSymbol) : this.getAllSymbols(ParameterSymbol);
    }
}
