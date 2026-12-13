/*
 * Copyright (c) Mike Lischke. All rights reserved.
 * Licensed under the MIT License. See License.txt in the project root for license information.
 */

/** Thrown when a symbol with the same name is added to a scope that does not allow duplicates. */
export class DuplicateSymbolError extends Error {
    public constructor(message?: string) {
        super(message);
        this.name = "DuplicateSymbolError";
    }
}
