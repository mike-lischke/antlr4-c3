/*
 * Copyright © 2017 VMware, Inc. All Rights Reserved.
 *
 * SPDX-License-Identifier: MIT
 *
 * See LICENSE file for more info.
 */
package com.vmware.antlr4c3;

import java.lang.reflect.Field;
import java.util.Collections;
import org.antlr.v4.runtime.CharStream;
import org.antlr.v4.runtime.CharStreams;
import org.antlr.v4.runtime.CommonTokenStream;
import org.antlr.v4.runtime.ParserRuleContext;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.*;

public class RecursionTest {
    @Test
    public void avoidsExponentialWalksInRecursiveLoopsTest() throws Exception {
        String input = "cpptext { " + String.join(" ", Collections.nCopies(20, "foo")) + " }";
        CharStream inputStream = CharStreams.fromString(input);
        RecursionLexer lexer = new RecursionLexer(inputStream);
        CommonTokenStream tokenStream = new CommonTokenStream(lexer);

        RecursionParser parser = new RecursionParser(tokenStream);
        lexer.removeErrorListeners();
        parser.removeErrorListeners();
        ParserRuleContext ctx = parser.cppText();

        CodeCompletionCore core = new CodeCompletionCore(parser);
        CodeCompletionCore.CandidatesCollection candidates = core.collectCandidates(21, ctx);

        assertEquals(5, candidates.tokens.size());
        assertTrue(candidates.tokens.containsKey(RecursionLexer.CPP_TEXT));
        assertTrue(candidates.tokens.containsKey(RecursionLexer.ID));
        assertTrue(candidates.tokens.containsKey(RecursionLexer.OPEN_BRACE));
        assertTrue(candidates.tokens.containsKey(RecursionLexer.CLOSE_BRACE));
        assertTrue(candidates.tokens.containsKey(RecursionLexer.WS));

        Field statesProcessedField = CodeCompletionCore.class.getDeclaredField("statesProcessed");
        statesProcessedField.setAccessible(true);
        int statesProcessed = statesProcessedField.getInt(core);
        assertTrue(statesProcessed < 1000);
    }
}
