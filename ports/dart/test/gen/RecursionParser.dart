// ignore_for_file: unused_import, unused_local_variable, prefer_single_quotes
import 'package:antlr4/antlr4.dart';

const int RULE_cppText = 0, RULE_exportBlockText = 1;
class RecursionParser extends Parser {
  static final checkVersion = () => RuntimeMetaData.checkVersion('4.13.2', RuntimeMetaData.VERSION);
  static const int TOKEN_EOF = IntStream.EOF;

  static final List<DFA> _decisionToDFA = List.generate(
      _ATN.numberOfDecisions, (i) => DFA(_ATN.getDecisionState(i), i));
  static final PredictionContextCache _sharedContextCache = PredictionContextCache();
  static const int TOKEN_CPP_TEXT = 1, TOKEN_ID = 2, TOKEN_OPEN_BRACE = 3, 
                   TOKEN_CLOSE_BRACE = 4, TOKEN_WS = 5;

  @override
  final List<String> ruleNames = [
    'cppText', 'exportBlockText'
  ];

  static final List<String?> _LITERAL_NAMES = [
      null, "'cpptext'", null, "'{'", "'}'"
  ];
  static final List<String?> _SYMBOLIC_NAMES = [
      null, "CPP_TEXT", "ID", "OPEN_BRACE", "CLOSE_BRACE", "WS"
  ];
  static final Vocabulary VOCABULARY = VocabularyImpl(_LITERAL_NAMES, _SYMBOLIC_NAMES);

  @override
  Vocabulary get vocabulary {
    return VOCABULARY;
  }

  @override
  String get grammarFileName => 'Recursion.g4';

  @override
  List<int> get serializedATN => _serializedATN;

  @override
  ATN getATN() {
   return _ATN;
  }

  RecursionParser(TokenStream input) : super(input) {
    interpreter = ParserATNSimulator(this, _ATN, _decisionToDFA, _sharedContextCache);
  }

  CppTextContext cppText() {
    dynamic _localctx = CppTextContext(context, state);
    enterRule(_localctx, 0, RULE_cppText);
    try {
      enterOuterAlt(_localctx, 1);
      state = 4;
      match(TOKEN_CPP_TEXT);
      state = 5;
      exportBlockText();
    } on RecognitionException catch (re) {
      _localctx.exception = re;
      errorHandler.reportError(this, re);
      errorHandler.recover(this, re);
    } finally {
      exitRule();
    }
    return _localctx;
  }

  ExportBlockTextContext exportBlockText() {
    dynamic _localctx = ExportBlockTextContext(context, state);
    enterRule(_localctx, 2, RULE_exportBlockText);
    int _la;
    try {
      int _alt;
      enterOuterAlt(_localctx, 1);
      state = 7;
      match(TOKEN_OPEN_BRACE);
      state = 16;
      errorHandler.sync(this);
      _la = tokenStream.LA(1)!;
      while ((((_la) & ~0x3f) == 0 && ((1 << _la) & 46) != 0)) {
        state = 14;
        errorHandler.sync(this);
        switch (tokenStream.LA(1)!) {
        case TOKEN_CPP_TEXT:
        case TOKEN_ID:
        case TOKEN_WS:
          state = 9; 
          errorHandler.sync(this);
          _alt = 1;
          do {
            switch (_alt) {
            case 1:
              state = 8;
              _la = tokenStream.LA(1)!;
              if (_la <= 0 || (_la == TOKEN_OPEN_BRACE || _la == TOKEN_CLOSE_BRACE)) {
              errorHandler.recoverInline(this);
              } else {
                if ( tokenStream.LA(1)! == IntStream.EOF ) matchedEOF = true;
                errorHandler.reportMatch(this);
                consume();
              }
              break;
            default:
              throw NoViableAltException(this);
            }
            state = 11; 
            errorHandler.sync(this);
            _alt = interpreter!.adaptivePredict(tokenStream, 0, context);
          } while (_alt != 2 && _alt != ATN.INVALID_ALT_NUMBER);
          break;
        case TOKEN_OPEN_BRACE:
          state = 13;
          exportBlockText();
          break;
        default:
          throw NoViableAltException(this);
        }
        state = 18;
        errorHandler.sync(this);
        _la = tokenStream.LA(1)!;
      }
      state = 19;
      match(TOKEN_CLOSE_BRACE);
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
      4,1,5,22,2,0,7,0,2,1,7,1,1,0,1,0,1,0,1,1,1,1,4,1,10,8,1,11,1,12,1,
      11,1,1,5,1,15,8,1,10,1,12,1,18,9,1,1,1,1,1,1,1,0,0,2,0,2,0,1,1,0,3,
      4,22,0,4,1,0,0,0,2,7,1,0,0,0,4,5,5,1,0,0,5,6,3,2,1,0,6,1,1,0,0,0,7,
      16,5,3,0,0,8,10,8,0,0,0,9,8,1,0,0,0,10,11,1,0,0,0,11,9,1,0,0,0,11,
      12,1,0,0,0,12,15,1,0,0,0,13,15,3,2,1,0,14,9,1,0,0,0,14,13,1,0,0,0,
      15,18,1,0,0,0,16,14,1,0,0,0,16,17,1,0,0,0,17,19,1,0,0,0,18,16,1,0,
      0,0,19,20,5,4,0,0,20,3,1,0,0,0,3,11,14,16
  ];

  static final ATN _ATN =
      ATNDeserializer().deserialize(_serializedATN);
}
class CppTextContext extends ParserRuleContext {
  TerminalNode? CPP_TEXT() => getToken(RecursionParser.TOKEN_CPP_TEXT, 0);
  ExportBlockTextContext? exportBlockText() => getRuleContext<ExportBlockTextContext>(0);
  CppTextContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_cppText;
}

class ExportBlockTextContext extends ParserRuleContext {
  List<TerminalNode> OPEN_BRACEs() => getTokens(RecursionParser.TOKEN_OPEN_BRACE);
  TerminalNode? OPEN_BRACE(int i) => getToken(RecursionParser.TOKEN_OPEN_BRACE, i);
  List<TerminalNode> CLOSE_BRACEs() => getTokens(RecursionParser.TOKEN_CLOSE_BRACE);
  TerminalNode? CLOSE_BRACE(int i) => getToken(RecursionParser.TOKEN_CLOSE_BRACE, i);
  List<ExportBlockTextContext> exportBlockTexts() => getRuleContexts<ExportBlockTextContext>();
  ExportBlockTextContext? exportBlockText(int i) => getRuleContext<ExportBlockTextContext>(i);
  ExportBlockTextContext([ParserRuleContext? parent, int? invokingState]) : super(parent, invokingState);
  @override
  int get ruleIndex => RULE_exportBlockText;
}

