// ignore_for_file: unused_import, unused_local_variable, prefer_single_quotes
import 'package:antlr4/antlr4.dart';

const int RULE_expression = 0, RULE_variableRef = 1, RULE_functionRef = 2, 
          RULE_expression2 = 3, RULE_variableRef2 = 4, RULE_functionRef2 = 5, 
          RULE_identifier = 6, RULE_dotIdentifier = 7;
class PreferredParser extends Parser {
  static final checkVersion = () => RuntimeMetaData.checkVersion('4.13.2', RuntimeMetaData.VERSION);
  static const int TOKEN_EOF = IntStream.EOF;

  static final List<DFA> _decisionToDFA = List.generate(
      _ATN.numberOfDecisions, (i) => DFA(_ATN.getDecisionState(i), i));
  static final PredictionContextCache _sharedContextCache = PredictionContextCache();
  static const int TOKEN_OPEN_PAR = 1, TOKEN_CLOSE_PAR = 2, TOKEN_DOT = 3, 
                   TOKEN_ID = 4, TOKEN_WS = 5;

  @override
  final List<String> ruleNames = [
    'expression', 'variableRef', 'functionRef', 'expression2', 'variableRef2', 
    'functionRef2', 'identifier', 'dotIdentifier'
  ];

  static final List<String?> _LITERAL_NAMES = [
      null, "'('", "')'", "'.'"
  ];
  static final List<String?> _SYMBOLIC_NAMES = [
      null, "OPEN_PAR", "CLOSE_PAR", "DOT", "ID", "WS"
  ];
  static final Vocabulary VOCABULARY = VocabularyImpl(_LITERAL_NAMES, _SYMBOLIC_NAMES);

  @override
  Vocabulary get vocabulary {
    return VOCABULARY;
  }

  @override
  String get grammarFileName => 'Preferred.g4';

  @override
  List<int> get serializedATN => _serializedATN;

  @override
  ATN getATN() {
   return _ATN;
  }

  PreferredParser(TokenStream input) : super(input) {
    interpreter = ParserATNSimulator(this, _ATN, _decisionToDFA, _sharedContextCache);
  }

  ExpressionContext expression() {
    dynamic _localctx = ExpressionContext(context, state);
    enterRule(_localctx, 0, RULE_expression);
    try {
      state = 18;
      errorHandler.sync(this);
      switch (interpreter!.adaptivePredict(tokenStream, 0, context)) {
      case 1:
        enterOuterAlt(_localctx, 1);
        state = 16;
        variableRef();
        break;
      case 2:
        enterOuterAlt(_localctx, 2);
        state = 17;
        functionRef();
        break;
      }
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  VariableRefContext variableRef() {
    dynamic _localctx = VariableRefContext(context, state);
    enterRule(_localctx, 2, RULE_variableRef);
    try {
      enterOuterAlt(_localctx, 1);
      state = 20;
      identifier();
      state = 21;
      dotIdentifier();
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  FunctionRefContext functionRef() {
    dynamic _localctx = FunctionRefContext(context, state);
    enterRule(_localctx, 4, RULE_functionRef);
    try {
      enterOuterAlt(_localctx, 1);
      state = 23;
      identifier();
      state = 24;
      dotIdentifier();
      state = 25;
      match(TOKEN_OPEN_PAR);
      state = 26;
      match(TOKEN_CLOSE_PAR);
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  Expression2Context expression2() {
    dynamic _localctx = Expression2Context(context, state);
    enterRule(_localctx, 6, RULE_expression2);
    try {
      state = 30;
      errorHandler.sync(this);
      switch (interpreter!.adaptivePredict(tokenStream, 1, context)) {
      case 1:
        enterOuterAlt(_localctx, 1);
        state = 28;
        variableRef2();
        break;
      case 2:
        enterOuterAlt(_localctx, 2);
        state = 29;
        functionRef2();
        break;
      }
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  VariableRef2Context variableRef2() {
    dynamic _localctx = VariableRef2Context(context, state);
    enterRule(_localctx, 8, RULE_variableRef2);
    try {
      enterOuterAlt(_localctx, 1);
      state = 32;
      identifier();
      state = 33;
      match(TOKEN_DOT);
      state = 34;
      identifier();
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  FunctionRef2Context functionRef2() {
    dynamic _localctx = FunctionRef2Context(context, state);
    enterRule(_localctx, 10, RULE_functionRef2);
    try {
      enterOuterAlt(_localctx, 1);
      state = 36;
      identifier();
      state = 37;
      dotIdentifier();
      state = 38;
      match(TOKEN_OPEN_PAR);
      state = 39;
      match(TOKEN_CLOSE_PAR);
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  IdentifierContext identifier() {
    dynamic _localctx = IdentifierContext(context, state);
    enterRule(_localctx, 12, RULE_identifier);
    try {
      enterOuterAlt(_localctx, 1);
      state = 41;
      match(TOKEN_ID);
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  DotIdentifierContext dotIdentifier() {
    dynamic _localctx = DotIdentifierContext(context, state);
    enterRule(_localctx, 14, RULE_dotIdentifier);
    try {
      enterOuterAlt(_localctx, 1);
      state = 43;
      match(TOKEN_DOT);
      state = 44;
      identifier();
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  static const List<int> _serializedATN = [
      4,1,5,47,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,7,6,2,
      7,7,7,1,0,1,0,3,0,19,8,0,1,1,1,1,1,1,1,2,1,2,1,2,1,2,1,2,1,3,1,3,3,
      3,31,8,3,1,4,1,4,1,4,1,4,1,5,1,5,1,5,1,5,1,5,1,6,1,6,1,7,1,7,1,7,1,
      7,0,0,8,0,2,4,6,8,10,12,14,0,0,40,0,18,1,0,0,0,2,20,1,0,0,0,4,23,1,
      0,0,0,6,30,1,0,0,0,8,32,1,0,0,0,10,36,1,0,0,0,12,41,1,0,0,0,14,43,
      1,0,0,0,16,19,3,2,1,0,17,19,3,4,2,0,18,16,1,0,0,0,18,17,1,0,0,0,19,
      1,1,0,0,0,20,21,3,12,6,0,21,22,3,14,7,0,22,3,1,0,0,0,23,24,3,12,6,
      0,24,25,3,14,7,0,25,26,5,1,0,0,26,27,5,2,0,0,27,5,1,0,0,0,28,31,3,
      8,4,0,29,31,3,10,5,0,30,28,1,0,0,0,30,29,1,0,0,0,31,7,1,0,0,0,32,33,
      3,12,6,0,33,34,5,3,0,0,34,35,3,12,6,0,35,9,1,0,0,0,36,37,3,12,6,0,
      37,38,3,14,7,0,38,39,5,1,0,0,39,40,5,2,0,0,40,11,1,0,0,0,41,42,5,4,
      0,0,42,13,1,0,0,0,43,44,5,3,0,0,44,45,3,12,6,0,45,15,1,0,0,0,2,18,
      30
  ];

  static final ATN _ATN =
      ATNDeserializer().deserialize(_serializedATN);
}
class ExpressionContext extends ParserRuleContext {
  VariableRefContext? variableRef() => getRuleContext<VariableRefContext>(0);
  FunctionRefContext? functionRef() => getRuleContext<FunctionRefContext>(0);
  ExpressionContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_expression;
}

class VariableRefContext extends ParserRuleContext {
  IdentifierContext? identifier() => getRuleContext<IdentifierContext>(0);
  DotIdentifierContext? dotIdentifier() => getRuleContext<DotIdentifierContext>(0);
  VariableRefContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_variableRef;
}

class FunctionRefContext extends ParserRuleContext {
  IdentifierContext? identifier() => getRuleContext<IdentifierContext>(0);
  DotIdentifierContext? dotIdentifier() => getRuleContext<DotIdentifierContext>(0);
  TerminalNode? OPEN_PAR() => getToken(PreferredParser.TOKEN_OPEN_PAR, 0);
  TerminalNode? CLOSE_PAR() => getToken(PreferredParser.TOKEN_CLOSE_PAR, 0);
  FunctionRefContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_functionRef;
}

class Expression2Context extends ParserRuleContext {
  VariableRef2Context? variableRef2() => getRuleContext<VariableRef2Context>(0);
  FunctionRef2Context? functionRef2() => getRuleContext<FunctionRef2Context>(0);
  Expression2Context([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_expression2;
}

class VariableRef2Context extends ParserRuleContext {
  List<IdentifierContext> identifiers() => getRuleContexts<IdentifierContext>();
  IdentifierContext? identifier(int i) => getRuleContext<IdentifierContext>(i);
  TerminalNode? DOT() => getToken(PreferredParser.TOKEN_DOT, 0);
  VariableRef2Context([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_variableRef2;
}

class FunctionRef2Context extends ParserRuleContext {
  IdentifierContext? identifier() => getRuleContext<IdentifierContext>(0);
  DotIdentifierContext? dotIdentifier() => getRuleContext<DotIdentifierContext>(0);
  TerminalNode? OPEN_PAR() => getToken(PreferredParser.TOKEN_OPEN_PAR, 0);
  TerminalNode? CLOSE_PAR() => getToken(PreferredParser.TOKEN_CLOSE_PAR, 0);
  FunctionRef2Context([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_functionRef2;
}

class IdentifierContext extends ParserRuleContext {
  TerminalNode? ID() => getToken(PreferredParser.TOKEN_ID, 0);
  IdentifierContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_identifier;
}

class DotIdentifierContext extends ParserRuleContext {
  TerminalNode? DOT() => getToken(PreferredParser.TOKEN_DOT, 0);
  IdentifierContext? identifier() => getRuleContext<IdentifierContext>(0);
  DotIdentifierContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_dotIdentifier;
}

