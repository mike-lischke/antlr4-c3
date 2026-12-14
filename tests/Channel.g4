grammar Channel;

start: LOREM IPSUM;

LOREM: 'LOREM' -> channel(HIDDEN);
IPSUM: 'IPSUM' -> channel(HIDDEN);
WS: [ \t\r\n] -> skip;
