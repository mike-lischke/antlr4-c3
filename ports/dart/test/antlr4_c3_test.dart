/*
 * Copyright © 2024 VMware, Inc & dudu.ltd. All Rights Reserved.
 *
 * SPDX-License-Identifier: MIT
 *
 * See LICENSE file for more info.
 */

import 'package:antlr4/antlr4.dart';
import 'package:antlr4_c3/antlr4_c3.dart';
import 'package:test/test.dart';

import '../example/gen/ExprLexer.dart';
import '../example/gen/ExprParser.dart';
import 'gen/NullableLexer.dart';
import 'gen/NullableParser.dart';
import 'gen/PredicateLexer.dart';
import 'gen/PredicateParser.dart';
import 'gen/RecursionLexer.dart';
import 'gen/RecursionParser.dart';
import 'gen/PreferredLexer.dart' as preferred_lexer;
import 'gen/PreferredParser.dart' as preferred_parser;

class CountingErrorListener extends BaseErrorListener {
  int errorCount = 0;

  @override
  void syntaxError(
    Recognizer<ATNSimulator> recognizer,
    Object? offendingSymbol,
    int? line,
    int charPositionInLine,
    String msg,
    RecognitionException? e,
  ) {
    super.syntaxError(
        recognizer, offendingSymbol, line, charPositionInLine, msg, e);
    errorCount++;
  }
}

void main() {
  test('simpleExpressionTest', () {
    print('\nsimpleExpressionTest');

    var expression = 'var c = a + b()';
    var lexer = ExprLexer(InputStream.fromString(expression));
    var tokens = CommonTokenStream(lexer);
    var parser = ExprParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    var errorListener = CountingErrorListener();
    parser.addErrorListener(errorListener);

    parser.expression();

    expect(errorListener.errorCount, 0);

    var core = CodeCompletionCore(parser, null, null);

    var candidates = core.collectCandidates(0, null);

    expect(candidates.tokens.length, 3);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_VAR), isTrue);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_LET), isTrue);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_ID), isTrue);

    // expect(candidates.tokens[ExprLexer.TOKEN_VAR], []);
    // expect(candidates.tokens[ExprLexer.TOKEN_LET], []);
    expect(candidates.tokens[ExprLexer.TOKEN_ID], []);

    candidates = core.collectCandidates(1, null);
    expect(candidates.tokens.length, 1);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_ID), isTrue);

    candidates = core.collectCandidates(2, null);
    expect(candidates.tokens.length, 1);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_ID), isTrue);

    candidates = core.collectCandidates(4, null);
    expect(candidates.tokens.length, 1);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_EQUAL), isTrue);

    candidates = core.collectCandidates(6, null);
    expect(candidates.tokens.length, 1);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_ID), isTrue);

    candidates = core.collectCandidates(8, null);
    expect(candidates.tokens.length, 5);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_PLUS), isTrue);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_MINUS), isTrue);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_MULTIPLY), isTrue);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_DIVIDE), isTrue);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_OPEN_PAR), isTrue);
  });

  test('typicalExpressionTest', () {
    print('\ntypicalExpressionTest');

    var expression = 'var c = a + b';
    var lexer = ExprLexer(InputStream.fromString(expression));
    var tokens = CommonTokenStream(lexer);
    var parser = ExprParser(tokens);
    parser.interpreter?.predictionMode =
        PredictionMode.LL_EXACT_AMBIG_DETECTION;

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    var errorListener = CountingErrorListener();
    parser.addErrorListener(errorListener);

    parser.expression();

    expect(errorListener.errorCount, 0);

    var preferredRules = {RULE_functionRef, RULE_variableRef};
    var ignoredTokens = {
      ExprLexer.TOKEN_ID,
      ExprLexer.TOKEN_PLUS,
      ExprLexer.TOKEN_MINUS,
      ExprLexer.TOKEN_MULTIPLY,
      ExprLexer.TOKEN_DIVIDE,
      ExprLexer.TOKEN_EQUAL
    };

    var core = CodeCompletionCore(parser, preferredRules, ignoredTokens);

    var candidates = core.collectCandidates(0, null);

    expect(candidates.tokens.length, 2);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_VAR), isTrue);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_LET), isTrue);

    expect(candidates.tokens[ExprLexer.TOKEN_VAR], []);
    expect(candidates.tokens[ExprLexer.TOKEN_LET], []);

    candidates = core.collectCandidates(2, null);
    expect(candidates.tokens.length, 0);

    candidates = core.collectCandidates(4, null);
    expect(candidates.tokens.length, 0);

    candidates = core.collectCandidates(6, null);
    expect(candidates.tokens.length, 0);
    expect(candidates.rules.length, 2);

    var found = 0;
    candidates.rules.forEach((key, value) {
      if (key == RULE_functionRef || key == RULE_variableRef) {
        found++;
      }
    });
    expect(found, 2);

    candidates = core.collectCandidates(7, null);
    expect(candidates.tokens.length, 0);
    expect(candidates.rules.length, 1);

    found = 0;
    candidates.rules.forEach((key, value) {
      if (key == RULE_functionRef || key == RULE_variableRef) {
        found++;
      }
    });
    expect(found, 1);
  });

  test('nullableRulesTest', () {
    // Issue #37: rules deriving the empty string must not hide the tokens that follow them.
    var lexer = NullableLexer(InputStream.fromString('A '));
    var tokens = CommonTokenStream(lexer);
    var parser = NullableParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    var errorListener = CountingErrorListener();
    parser.addErrorListener(errorListener);

    parser.a();
    expect(errorListener.errorCount, greaterThan(0));

    var core = CodeCompletionCore(parser, null, null);

    // Caret after "A", token index 1 is the hidden whitespace token.
    var candidates = core.collectCandidates(1, null);
    expect(candidates.tokens.length, 5);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_B), isTrue);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_X), isTrue);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_C), isTrue);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_Y), isTrue);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_D), isTrue);
    expect(candidates.tokens.containsKey(Token.EPSILON), isFalse);
  });

  test('nullableRulesWithConsumedInputTest', () {
    // Input "A B D" with the caret in the whitespace between "B" and "D".
    var lexer = NullableLexer(InputStream.fromString('A B D'));
    var tokens = CommonTokenStream(lexer);
    var parser = NullableParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    var errorListener = CountingErrorListener();
    parser.addErrorListener(errorListener);

    parser.a();
    expect(errorListener.errorCount, 0);

    var core = CodeCompletionCore(parser, null, null);
    var candidates = core.collectCandidates(3, null);

    expect(candidates.tokens.length, 4);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_X), isTrue);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_C), isTrue);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_Y), isTrue);
    expect(candidates.tokens.containsKey(NullableLexer.TOKEN_D), isTrue);
  });

  test('coldTokenStreamTest', () {
    // Issue #42: a token stream which was never read has index -1.
    var lexer = ExprLexer(InputStream.fromString('var c = '));
    var tokens = CommonTokenStream(lexer);
    var parser = ExprParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();

    var core = CodeCompletionCore(parser, null, null);
    var candidates = core.collectCandidates(4, null);

    expect(candidates.tokens.length, 1);
    expect(candidates.tokens.containsKey(ExprLexer.TOKEN_EQUAL), isTrue);
  });

  test('predicateFollowSetsTest', () {
    var lexer = PredicateLexer(InputStream.fromString(''));
    var tokens = CommonTokenStream(lexer);
    var parser = PredicateParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    parser.allowLorem = true;
    var ctx = parser.rule36();

    var core = CodeCompletionCore(parser, null, null);
    var candidates = core.collectCandidates(0, ctx);

    expect(candidates.tokens.length, 2);
    expect(candidates.tokens.containsKey(PredicateLexer.TOKEN_LOREM), isTrue);
    expect(candidates.tokens.containsKey(PredicateLexer.TOKEN_IPSUM), isTrue);

    // The follow set of the rule must not be reused from the previous run, since the predicate changed.
    parser.allowLorem = false;
    candidates = core.collectCandidates(0, ctx);

    expect(candidates.tokens.length, 1);
    expect(candidates.tokens.containsKey(PredicateLexer.TOKEN_LOREM), isFalse);
    expect(candidates.tokens.containsKey(PredicateLexer.TOKEN_IPSUM), isTrue);
  });

  test('ignoredTokensDoNotPoisonFollowSetCacheTest', () {
    var lexer = ExprLexer(InputStream.fromString('var c = a + b'));
    var tokens = CommonTokenStream(lexer);
    var parser = ExprParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    parser.expression();

    var ignoringCore = CodeCompletionCore(
        parser, null, {ExprLexer.TOKEN_ID, ExprLexer.TOKEN_EQUAL});
    var candidates = ignoringCore.collectCandidates(0, null);
    expect(candidates.tokens[ExprLexer.TOKEN_VAR], []);

    // The cached follow set must keep the ignored tokens for instances that do not ignore them.
    var core = CodeCompletionCore(parser, null, null);
    candidates = core.collectCandidates(0, null);
    expect(candidates.tokens[ExprLexer.TOKEN_VAR],
        [ExprLexer.TOKEN_ID, ExprLexer.TOKEN_EQUAL]);
  });

  test('recursionAvoidsExponentialWalksTest', () {
    var input = 'cpptext { ${List.filled(20, 'foo').join(' ')} }';
    var lexer = RecursionLexer(InputStream.fromString(input));
    var tokens = CommonTokenStream(lexer);
    var parser = RecursionParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    var ctx = parser.cppText();

    var core = CodeCompletionCore(parser, null, null);
    var candidates = core.collectCandidates(21, ctx);

    expect(candidates.tokens.length, 5);
    expect(candidates.tokens.containsKey(RecursionLexer.TOKEN_CPP_TEXT), isTrue);
    expect(candidates.tokens.containsKey(RecursionLexer.TOKEN_ID), isTrue);
    expect(candidates.tokens.containsKey(RecursionLexer.TOKEN_OPEN_BRACE), isTrue);
    expect(candidates.tokens.containsKey(RecursionLexer.TOKEN_CLOSE_BRACE), isTrue);
    expect(candidates.tokens.containsKey(RecursionLexer.TOKEN_WS), isTrue);
    expect(core.statesProcessed, lessThan(1000));
  });

  test('preferredRulesAcrossShortcutReuseTest', () {
    var lexer = preferred_lexer.PreferredLexer(InputStream.fromString('a.b'));
    var tokens = CommonTokenStream(lexer);
    var parser = preferred_parser.PreferredParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    var ctx = parser.expression();

    var core = CodeCompletionCore(
        parser,
        {preferred_parser.RULE_variableRef, preferred_parser.RULE_functionRef},
        null);
    var candidates = core.collectCandidates(2, ctx);

    expect(candidates.tokens.length, 0);
    expect(candidates.rules.length, 2);
    expect(candidates.rules.containsKey(preferred_parser.RULE_variableRef),
        isTrue);
    expect(candidates.rules.containsKey(preferred_parser.RULE_functionRef),
        isTrue);
  });

  test('preferredRulesAcrossShortcutReuseWithInlineIdentifierTest', () {
    var lexer = preferred_lexer.PreferredLexer(InputStream.fromString('a.b'));
    var tokens = CommonTokenStream(lexer);
    var parser = preferred_parser.PreferredParser(tokens);

    lexer.removeErrorListeners();
    parser.removeErrorListeners();
    var ctx = parser.expression2();

    var core = CodeCompletionCore(
        parser,
        {
          preferred_parser.RULE_variableRef2,
          preferred_parser.RULE_functionRef2
        },
        null);
    var candidates = core.collectCandidates(2, ctx);

    expect(candidates.tokens.length, 0);
    expect(candidates.rules.length, 2);
    expect(candidates.rules.containsKey(preferred_parser.RULE_variableRef2),
        isTrue);
    expect(candidates.rules.containsKey(preferred_parser.RULE_functionRef2),
        isTrue);
  });
}
