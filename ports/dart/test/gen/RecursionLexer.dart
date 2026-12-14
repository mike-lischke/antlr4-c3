// ignore_for_file: unused_import, unused_local_variable, prefer_single_quotes
import 'package:antlr4/antlr4.dart';


class RecursionLexer extends Lexer {
  static final checkVersion = () => RuntimeMetaData.checkVersion('4.13.2', RuntimeMetaData.VERSION);

  static final List<DFA> _decisionToDFA = List.generate(
        _ATN.numberOfDecisions, (i) => DFA(_ATN.getDecisionState(i), i));
  static final PredictionContextCache _sharedContextCache = PredictionContextCache();
  static const int
    TOKEN_CPP_TEXT = 1, TOKEN_ID = 2, TOKEN_OPEN_BRACE = 3, TOKEN_CLOSE_BRACE = 4, 
    TOKEN_WS = 5;
  @override
  final List<String> channelNames = [
    'DEFAULT_TOKEN_CHANNEL', 'HIDDEN'
  ];

  @override
  final List<String> modeNames = [
    'DEFAULT_MODE'
  ];

  @override
  final List<String> ruleNames = [
    'CPP_TEXT', 'ID', 'OPEN_BRACE', 'CLOSE_BRACE', 'WS'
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


  RecursionLexer(CharStream input) : super(input) {
    interpreter = LexerATNSimulator(_ATN, _decisionToDFA, _sharedContextCache, recog: this);
  }

  @override
  List<int> get serializedATN => _serializedATN;

  @override
  String get grammarFileName => 'Recursion.g4';

  @override
  ATN getATN() { return _ATN; }

  static const List<int> _serializedATN = [
      4,0,5,32,6,-1,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,1,0,1,0,1,0,
      1,0,1,0,1,0,1,0,1,0,1,1,4,1,21,8,1,11,1,12,1,22,1,2,1,2,1,3,1,3,1,
      4,1,4,1,4,1,4,0,0,5,1,1,3,2,5,3,7,4,9,5,1,0,2,1,0,97,122,3,0,9,10,
      13,13,32,32,32,0,1,1,0,0,0,0,3,1,0,0,0,0,5,1,0,0,0,0,7,1,0,0,0,0,9,
      1,0,0,0,1,11,1,0,0,0,3,20,1,0,0,0,5,24,1,0,0,0,7,26,1,0,0,0,9,28,1,
      0,0,0,11,12,5,99,0,0,12,13,5,112,0,0,13,14,5,112,0,0,14,15,5,116,0,
      0,15,16,5,101,0,0,16,17,5,120,0,0,17,18,5,116,0,0,18,2,1,0,0,0,19,
      21,7,0,0,0,20,19,1,0,0,0,21,22,1,0,0,0,22,20,1,0,0,0,22,23,1,0,0,0,
      23,4,1,0,0,0,24,25,5,123,0,0,25,6,1,0,0,0,26,27,5,125,0,0,27,8,1,0,
      0,0,28,29,7,1,0,0,29,30,1,0,0,0,30,31,6,4,0,0,31,10,1,0,0,0,2,0,22,
      1,6,0,0
  ];

  static final ATN _ATN =
      ATNDeserializer().deserialize(_serializedATN);
}