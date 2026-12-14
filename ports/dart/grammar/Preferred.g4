grammar Preferred;

expression
    : variableRef
    | functionRef
    ;

variableRef
    : identifier dotIdentifier
    ;

functionRef
    : identifier dotIdentifier OPEN_PAR CLOSE_PAR
    ;

expression2
    : variableRef2
    | functionRef2
    ;

variableRef2
    : identifier DOT identifier
    ;

functionRef2
    : identifier dotIdentifier OPEN_PAR CLOSE_PAR
    ;

identifier
    : ID
    ;

dotIdentifier
    : DOT identifier
    ;

OPEN_PAR
    : '('
    ;

CLOSE_PAR
    : ')'
    ;

DOT
    : '.'
    ;

ID
    : [a-zA-Z] [a-zA-Z0-9_]*
    ;

WS
    : [ \n\r\t] -> channel(HIDDEN)
    ;
