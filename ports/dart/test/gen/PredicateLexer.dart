// ignore_for_file: unused_import, unused_local_variable, prefer_single_quotes
import 'package:antlr4/antlr4.dart';


class PredicateLexer extends Lexer {
  static final checkVersion = () => RuntimeMetaData.checkVersion('4.13.2', RuntimeMetaData.VERSION);

  static final List<DFA> _decisionToDFA = List.generate(
        _ATN.numberOfDecisions, (i) => DFA(_ATN.getDecisionState(i), i));
  static final PredictionContextCache _sharedContextCache = PredictionContextCache();
  static const int
    TOKEN_LOREM = 1, TOKEN_IPSUM = 2, TOKEN_WS = 3;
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
    'LOREM', 'IPSUM', 'WS'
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


    bool allowLorem = true;


  PredicateLexer(CharStream input) : super(input) {
    interpreter = LexerATNSimulator(_ATN, _decisionToDFA, _sharedContextCache, recog: this);
  }

  @override
  List<int> get serializedATN => _serializedATN;

  @override
  String get grammarFileName => 'Predicate.g4';

  @override
  ATN getATN() { return _ATN; }

  static const List<int> _serializedATN = [
      4,0,3,23,6,-1,2,0,7,0,2,1,7,1,2,2,7,2,1,0,1,0,1,0,1,0,1,0,1,0,1,1,
      1,1,1,1,1,1,1,1,1,1,1,2,1,2,1,2,1,2,0,0,3,1,1,3,2,5,3,1,0,1,3,0,9,
      10,13,13,32,32,22,0,1,1,0,0,0,0,3,1,0,0,0,0,5,1,0,0,0,1,7,1,0,0,0,
      3,13,1,0,0,0,5,19,1,0,0,0,7,8,5,76,0,0,8,9,5,79,0,0,9,10,5,82,0,0,
      10,11,5,69,0,0,11,12,5,77,0,0,12,2,1,0,0,0,13,14,5,73,0,0,14,15,5,
      80,0,0,15,16,5,83,0,0,16,17,5,85,0,0,17,18,5,77,0,0,18,4,1,0,0,0,19,
      20,7,0,0,0,20,21,1,0,0,0,21,22,6,2,0,0,22,6,1,0,0,0,1,0,1,6,0,0
  ];

  static final ATN _ATN =
      ATNDeserializer().deserialize(_serializedATN);
}