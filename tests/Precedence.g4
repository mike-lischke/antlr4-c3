grammar Precedence;

start: ID PLUS expr B | expr C;
expr: expr PLUS expr | ID;

ID: [a-z]+;
PLUS: '+';
B: 'B';
C: 'C';
WS: [ \t\r\n] -> skip;
