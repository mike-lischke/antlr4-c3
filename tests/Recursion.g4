grammar Recursion;

cppText: CPP_TEXT exportBlockText ;
exportBlockText: OPEN_BRACE (~(OPEN_BRACE | CLOSE_BRACE)+ | exportBlockText)* CLOSE_BRACE ;

CPP_TEXT: 'cpptext';
ID: [a-z]+;
OPEN_BRACE: '{';
CLOSE_BRACE: '}';
WS: [ \t\r\n] -> skip;
