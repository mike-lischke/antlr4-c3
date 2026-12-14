// ignore_for_file: unused_import, unused_local_variable, prefer_single_quotes
import 'package:antlr4/antlr4.dart';

const int RULE_start = 0, RULE_rule36 = 1;
class PredicateParser extends Parser {
  static final checkVersion = () => RuntimeMetaData.checkVersion('4.13.2', RuntimeMetaData.VERSION);
  static const int TOKEN_EOF = IntStream.EOF;

  static final List<DFA> _decisionToDFA = List.generate(
      _ATN.numberOfDecisions, (i) => DFA(_ATN.getDecisionState(i), i));
  static final PredictionContextCache _sharedContextCache = PredictionContextCache();
  static const int TOKEN_LOREM = 1, TOKEN_IPSUM = 2, TOKEN_WS = 3;

  @override
  final List<String> ruleNames = [
    'start', 'rule36'
  ];

  static final List<String?> _LITERAL_NAMES = [
      null, "'LOREM'", "'IPSUM'"
  ];
  static final List<String?> _SYMBOLIC_NAMES = [
      null, "LOREM", "IPSUM", "WS"
  ];
  static final Vocabulary VOCABULARY = VocabularyImpl(_LITERAL_NAMES, _SYMBOLIC_NAMES);

  @override
  Vocabulary get vocabulary {
    return VOCABULARY;
  }

  @override
  String get grammarFileName => 'Predicate.g4';

  @override
  List<int> get serializedATN => _serializedATN;

  @override
  ATN getATN() {
   return _ATN;
  }


    bool allowLorem = true;

  PredicateParser(TokenStream input) : super(input) {
    interpreter = ParserATNSimulator(this, _ATN, _decisionToDFA, _sharedContextCache);
  }

  StartContext start() {
    dynamic _localctx = StartContext(context, state);
    enterRule(_localctx, 0, RULE_start);
    try {
      enterOuterAlt(_localctx, 1);
      state = 4;
      rule36();
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  Rule36Context rule36() {
    dynamic _localctx = Rule36Context(context, state);
    enterRule(_localctx, 2, RULE_rule36);
    try {
      state = 9;
      errorHandler.sync(this);
      switch (interpreter!.adaptivePredict(tokenStream, 0, context)) {
      case 1:
        enterOuterAlt(_localctx, 1);
        state = 6;
        if (!(this.allowLorem)) {
          throw FailedPredicateException(this, "this.allowLorem");
        }
        state = 7;
        match(TOKEN_LOREM);
        break;
      case 2:
        enterOuterAlt(_localctx, 2);
        state = 8;
        match(TOKEN_IPSUM);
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

  @override
  bool sempred(RuleContext? _localctx, int ruleIndex, int predIndex) {
    switch (ruleIndex) {
    case 1:
      return _rule36_sempred(_localctx as Rule36Context?, predIndex);
    }
    return true;
  }
  bool _rule36_sempred(dynamic _localctx, int predIndex) {
    switch (predIndex) {
      case 0: return this.allowLorem;
    }
    return true;
  }

  static const List<int> _serializedATN = [
      4,1,3,12,2,0,7,0,2,1,7,1,1,0,1,0,1,1,1,1,1,1,3,1,10,8,1,1,1,0,0,2,
      0,2,0,0,10,0,4,1,0,0,0,2,9,1,0,0,0,4,5,3,2,1,0,5,1,1,0,0,0,6,7,4,1,
      0,0,7,10,5,1,0,0,8,10,5,2,0,0,9,6,1,0,0,0,9,8,1,0,0,0,10,3,1,0,0,0,
      1,9
  ];

  static final ATN _ATN =
      ATNDeserializer().deserialize(_serializedATN);
}
class StartContext extends ParserRuleContext {
  Rule36Context? rule36() => getRuleContext<Rule36Context>(0);
  StartContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_start;
}

class Rule36Context extends ParserRuleContext {
  TerminalNode? LOREM() => getToken(PredicateParser.TOKEN_LOREM, 0);
  TerminalNode? IPSUM() => getToken(PredicateParser.TOKEN_IPSUM, 0);
  Rule36Context([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_rule36;
}

