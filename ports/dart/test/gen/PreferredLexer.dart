// ignore_for_file: unused_import, unused_local_variable, prefer_single_quotes
import 'package:antlr4/antlr4.dart';


class PreferredLexer extends Lexer {
  static final checkVersion = () => RuntimeMetaData.checkVersion('4.13.2', RuntimeMetaData.VERSION);

  static final List<DFA> _decisionToDFA = List.generate(
        _ATN.numberOfDecisions, (i) => DFA(_ATN.getDecisionState(i), i));
  static final PredictionContextCache _sharedContextCache = PredictionContextCache();
  static const int
    TOKEN_OPEN_PAR = 1, TOKEN_CLOSE_PAR = 2, TOKEN_DOT = 3, TOKEN_ID = 4, 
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
    'OPEN_PAR', 'CLOSE_PAR', 'DOT', 'ID', 'WS'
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


  PreferredLexer(CharStream input) : super(input) {
    interpreter = LexerATNSimulator(_ATN, _decisionToDFA, _sharedContextCache, recog: this);
  }

  @override
  List<int> get serializedATN => _serializedATN;

  @override
  String get grammarFileName => 'Preferred.g4';

  @override
  ATN getATN() { return _ATN; }

  static const List<int> _serializedATN = [
      4,0,5,28,6,-1,2,0,7,0,2,1,7,1,2,2,7,2,2,3,7,3,2,4,7,4,1,0,1,0,1,1,
      1,1,1,2,1,2,1,3,1,3,5,3,20,8,3,10,3,12,3,23,9,3,1,4,1,4,1,4,1,4,0,
      0,5,1,1,3,2,5,3,7,4,9,5,1,0,3,2,0,65,90,97,122,4,0,48,57,65,90,95,
      95,97,122,3,0,9,10,13,13,32,32,28,0,1,1,0,0,0,0,3,1,0,0,0,0,5,1,0,
      0,0,0,7,1,0,0,0,0,9,1,0,0,0,1,11,1,0,0,0,3,13,1,0,0,0,5,15,1,0,0,0,
      7,17,1,0,0,0,9,24,1,0,0,0,11,12,5,40,0,0,12,2,1,0,0,0,13,14,5,41,0,
      0,14,4,1,0,0,0,15,16,5,46,0,0,16,6,1,0,0,0,17,21,7,0,0,0,18,20,7,1,
      0,0,19,18,1,0,0,0,20,23,1,0,0,0,21,19,1,0,0,0,21,22,1,0,0,0,22,8,1,
      0,0,0,23,21,1,0,0,0,24,25,7,2,0,0,25,26,1,0,0,0,26,27,6,4,0,0,27,10,
      1,0,0,0,2,0,21,1,0,1,0
  ];

  static final ATN _ATN =
      ATNDeserializer().deserialize(_serializedATN);
}