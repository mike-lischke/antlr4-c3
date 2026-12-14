grammar Predicate;

@members {
    public bool allowLorem = true;
}

start: rule36 ;
rule36: {this.allowLorem}? LOREM | IPSUM ;

LOREM: 'LOREM';
IPSUM: 'IPSUM';
WS: [ \n\r\t] -> skip;
