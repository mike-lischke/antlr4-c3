// ignore_for_file: unused_import, unused_local_variable, prefer_single_quotes
import 'package:antlr4/antlr4.dart';


class NullableLexer extends Lexer {
  static final checkVersion = () => RuntimeMetaData.checkVersion('4.13.2', RuntimeMetaData.VERSION);

  static final List<DFA> _decisionToDFA = List.generate(
        _ATN.numberOfDecisions, (i) => DFA(_ATN.getDecisionState(i), i));
  static final PredictionContextCache _sharedContextCache = PredictionContextCache();
  static const int
    TOKEN_A = 1, TOKEN_B = 2, TOKEN_C = 3, TOKEN_D = 4, TOKEN_X = 5, TOKEN_Y = 6, 
    TOKEN_WS = 7;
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
    'A', 'B', 'C', 'D', 'X', 'Y', 'WS'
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


  NullableLexer(CharStream input) : super(input) {
    interpreter = LexerATNSimulator(_ATN, _decisionToDFA, _sharedContextCache, recog: this);
  }

  @override
  List<int> get serializedATN => _serializedATN;

  @override
  String get grammarFileName => 'Nullable.g4';

  @override
  ATN getATN() { return _ATN; }

  static const List<int> _serializedATN = [
      4,0,7,34,6,-1,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,2,5,7,5,2,6,
      7,6,1,0,1,0,1,1,1,1,1,2,1,2,1,3,1,3,1,4,1,4,1,5,1,5,1,6,4,6,29,8,6,
      11,6,12,6,30,1,6,1,6,0,0,7,1,1,3,2,5,3,7,4,9,5,11,6,13,7,1,0,1,3,0,
      9,10,13,13,32,32,34,0,1,1,0,0,0,0,3,1,0,0,0,0,5,1,0,0,0,0,7,1,0,0,
      0,0,9,1,0,0,0,0,11,1,0,0,0,0,13,1,0,0,0,1,15,1,0,0,0,3,17,1,0,0,0,
      5,19,1,0,0,0,7,21,1,0,0,0,9,23,1,0,0,0,11,25,1,0,0,0,13,28,1,0,0,0,
      15,16,5,65,0,0,16,2,1,0,0,0,17,18,5,66,0,0,18,4,1,0,0,0,19,20,5,67,
      0,0,20,6,1,0,0,0,21,22,5,68,0,0,22,8,1,0,0,0,23,24,5,88,0,0,24,10,
      1,0,0,0,25,26,5,89,0,0,26,12,1,0,0,0,27,29,7,0,0,0,28,27,1,0,0,0,29,
      30,1,0,0,0,30,28,1,0,0,0,30,31,1,0,0,0,31,32,1,0,0,0,32,33,6,6,0,0,
      33,14,1,0,0,0,2,0,30,1,0,1,0
  ];

  static final ATN _ATN =
      ATNDeserializer().deserialize(_serializedATN);
}