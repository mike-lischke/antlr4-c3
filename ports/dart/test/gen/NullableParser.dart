// ignore_for_file: unused_import, unused_local_variable, prefer_single_quotes
import 'package:antlr4/antlr4.dart';

const int RULE_a = 0, RULE_b = 1, RULE_c = 2, RULE_d = 3;
class NullableParser extends Parser {
  static final checkVersion = () => RuntimeMetaData.checkVersion('4.13.2', RuntimeMetaData.VERSION);
  static const int TOKEN_EOF = IntStream.EOF;

  static final List<DFA> _decisionToDFA = List.generate(
      _ATN.numberOfDecisions, (i) => DFA(_ATN.getDecisionState(i), i));
  static final PredictionContextCache _sharedContextCache = PredictionContextCache();
  static const int TOKEN_A = 1, TOKEN_B = 2, TOKEN_C = 3, TOKEN_D = 4, TOKEN_X = 5, 
                   TOKEN_Y = 6, TOKEN_WS = 7;

  @override
  final List<String> ruleNames = [
    'a', 'b', 'c', 'd'
  ];

  static final List<String?> _LITERAL_NAMES = [
      null, "'A'", "'B'", "'C'", "'D'", "'X'", "'Y'"
  ];
  static final List<String?> _SYMBOLIC_NAMES = [
      null, "A", "B", "C", "D", "X", "Y", "WS"
  ];
  static final Vocabulary VOCABULARY = VocabularyImpl(_LITERAL_NAMES, _SYMBOLIC_NAMES);

  @override
  Vocabulary get vocabulary {
    return VOCABULARY;
  }

  @override
  String get grammarFileName => 'Nullable.g4';

  @override
  List<int> get serializedATN => _serializedATN;

  @override
  ATN getATN() {
   return _ATN;
  }

  NullableParser(TokenStream input) : super(input) {
    interpreter = ParserATNSimulator(this, _ATN, _decisionToDFA, _sharedContextCache);
  }

  AContext a() {
    dynamic _localctx = AContext(context, state);
    enterRule(_localctx, 0, RULE_a);
    try {
      enterOuterAlt(_localctx, 1);
      state = 8;
      match(TOKEN_A);
      state = 9;
      b();
      state = 10;
      c();
      state = 11;
      d();
      state = 12;
      match(TOKEN_EOF);
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  BContext b() {
    dynamic _localctx = BContext(context, state);
    enterRule(_localctx, 2, RULE_b);
    int _la;
    try {
      enterOuterAlt(_localctx, 1);
      state = 15;
      errorHandler.sync(this);
      _la = tokenStream.LA(1)!;
      if (_la == TOKEN_B) {
        state = 14;
        match(TOKEN_B);
      }

      state = 18;
      errorHandler.sync(this);
      _la = tokenStream.LA(1)!;
      if (_la == TOKEN_X) {
        state = 17;
        match(TOKEN_X);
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

  CContext c() {
    dynamic _localctx = CContext(context, state);
    enterRule(_localctx, 4, RULE_c);
    int _la;
    try {
      enterOuterAlt(_localctx, 1);
      state = 21;
      errorHandler.sync(this);
      _la = tokenStream.LA(1)!;
      if (_la == TOKEN_C) {
        state = 20;
        match(TOKEN_C);
      }

      state = 24;
      errorHandler.sync(this);
      _la = tokenStream.LA(1)!;
      if (_la == TOKEN_Y) {
        state = 23;
        match(TOKEN_Y);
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

  DContext d() {
    dynamic _localctx = DContext(context, state);
    enterRule(_localctx, 6, RULE_d);
    try {
      enterOuterAlt(_localctx, 1);
      state = 26;
      match(TOKEN_D);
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
      4,1,7,29,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,1,0,1,0,1,0,1,0,1,0,1,0,1,
      1,3,1,16,8,1,1,1,3,1,19,8,1,1,2,3,2,22,8,2,1,2,3,2,25,8,2,1,3,1,3,
      1,3,0,0,4,0,2,4,6,0,0,28,0,8,1,0,0,0,2,15,1,0,0,0,4,21,1,0,0,0,6,26,
      1,0,0,0,8,9,5,1,0,0,9,10,3,2,1,0,10,11,3,4,2,0,11,12,3,6,3,0,12,13,
      5,0,0,1,13,1,1,0,0,0,14,16,5,2,0,0,15,14,1,0,0,0,15,16,1,0,0,0,16,
      18,1,0,0,0,17,19,5,5,0,0,18,17,1,0,0,0,18,19,1,0,0,0,19,3,1,0,0,0,
      20,22,5,3,0,0,21,20,1,0,0,0,21,22,1,0,0,0,22,24,1,0,0,0,23,25,5,6,
      0,0,24,23,1,0,0,0,24,25,1,0,0,0,25,5,1,0,0,0,26,27,5,4,0,0,27,7,1,
      0,0,0,4,15,18,21,24
  ];

  static final ATN _ATN =
      ATNDeserializer().deserialize(_serializedATN);
}
class AContext extends ParserRuleContext {
  TerminalNode? A() => getToken(NullableParser.TOKEN_A, 0);
  BContext? b() => getRuleContext<BContext>(0);
  CContext? c() => getRuleContext<CContext>(0);
  DContext? d() => getRuleContext<DContext>(0);
  TerminalNode? EOF() => getToken(NullableParser.TOKEN_EOF, 0);
  AContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_a;
}

class BContext extends ParserRuleContext {
  TerminalNode? B() => getToken(NullableParser.TOKEN_B, 0);
  TerminalNode? X() => getToken(NullableParser.TOKEN_X, 0);
  BContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_b;
}

class CContext extends ParserRuleContext {
  TerminalNode? C() => getToken(NullableParser.TOKEN_C, 0);
  TerminalNode? Y() => getToken(NullableParser.TOKEN_Y, 0);
  CContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_c;
}

class DContext extends ParserRuleContext {
  TerminalNode? D() => getToken(NullableParser.TOKEN_D, 0);
  DContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_d;
}

