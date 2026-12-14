grammar Predicate;

@members {
    public allowLorem = true;
    public walkStarted = false;

    public markWalk(): boolean {
        this.walkStarted = true;

        return true;
    }
}

start: rule36 ;
rule36: {this.allowLorem}? LOREM | IPSUM ;
timeoutRule: {this.markWalk()}? LOREM* AMET ;

LOREM: 'LOREM';
IPSUM: 'IPSUM';
AMET: 'AMET';
WS: [ \n\r\t] -> skip;
