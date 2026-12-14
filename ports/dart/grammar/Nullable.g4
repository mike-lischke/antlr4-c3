grammar Nullable;

a: A b c d EOF;

b: B? X?;
c: C? Y?;
d: D;

A: 'A';
B: 'B';
C: 'C';
D: 'D';
X: 'X';
Y: 'Y';
WS: [ \t\r\n]+ -> channel(HIDDEN);
