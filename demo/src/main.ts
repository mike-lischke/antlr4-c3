import {
    ATNSimulator, BaseErrorListener, CharStream, CommonTokenStream, type RecognitionException,
    type Recognizer, type Token,
} from "antlr4ng";

import { CodeCompletionCore } from "../../src/CodeCompletionCore";
import { ExprLexer } from "../generated/ExprLexer";
import { ExprParser } from "../generated/ExprParser";

/** The demo starts with a dangling identifier, so there is a token chain to complete right away. */
const initialSource = "var ";

const ignoredTokens = [
    ExprLexer.ID, ExprLexer.PLUS, ExprLexer.MINUS, ExprLexer.MULTIPLY, ExprLexer.DIVIDE, ExprLexer.EQUAL,
];

const preferredRules = [ExprParser.RULE_functionRef, ExprParser.RULE_variableRef];

class CountingErrorListener extends BaseErrorListener {
    public errorCount = 0;

    public override syntaxError<S extends Token, T extends ATNSimulator>(_recognizer: Recognizer<T>,
        _offendingSymbol: S | null, _line: number, _column: number, _msg: string,
        _e: RecognitionException | null): void {
        ++this.errorCount;
    }
}

const getElement = <T extends HTMLElement>(selector: string): T => {
    const element = document.querySelector<T>(selector);
    if (!element) {
        throw new Error(`Element '${selector}' not found.`);
    }

    return element;
};

const sourceArea = getElement<HTMLTextAreaElement>("#source");
const caretIndexOutput = getElement<HTMLOutputElement>("#caretIndex");
const errorCountOutput = getElement<HTMLSpanElement>("#errorCount");
const tokenCandidateList = getElement<HTMLUListElement>("#tokenCandidates");
const ruleCandidateList = getElement<HTMLUListElement>("#ruleCandidates");
const ignoreCheckbox = getElement<HTMLInputElement>("#ignoreOperators");
const preferRulesCheckbox = getElement<HTMLInputElement>("#preferRules");
const translateTopDownCheckbox = getElement<HTMLInputElement>("#translateTopDown");

/**
 * @param tokenStream The stream to search.
 * @param caret The character offset of the caret in the source text.
 *
 * @returns the index of the token that covers the caret, or the next token if the caret sits between two tokens.
 */
const tokenIndexAtCaret = (tokenStream: CommonTokenStream, caret: number): number => {
    const tokens = tokenStream.getTokens();
    for (const token of tokens) {
        if (token.start <= caret && caret <= token.stop + 1) {
            return token.tokenIndex;
        }

        if (token.start > caret) {
            return token.tokenIndex;
        }
    }

    return tokens[tokens.length - 1].tokenIndex;
};

const fillList = (list: HTMLUListElement, entries: string[], emptyText: string): void => {
    list.replaceChildren();
    if (entries.length === 0) {
        const item = document.createElement("li");
        item.className = "empty";
        item.textContent = emptyText;
        list.append(item);

        return;
    }

    for (const entry of entries) {
        const item = document.createElement("li");
        item.textContent = entry;
        list.append(item);
    }
};

const update = (): void => {
    const lexer = new ExprLexer(CharStream.fromString(sourceArea.value));
    const tokenStream = new CommonTokenStream(lexer);
    const parser = new ExprParser(tokenStream);

    const errorListener = new CountingErrorListener();
    parser.removeErrorListeners();
    parser.addErrorListener(errorListener);
    parser.expression();

    const caretIndex = tokenIndexAtCaret(tokenStream, sourceArea.selectionStart);
    caretIndexOutput.value = String(caretIndex);
    errorCountOutput.textContent = `${errorListener.errorCount} syntax error${
        errorListener.errorCount === 1 ? "" : "s"}`;

    const core = new CodeCompletionCore(parser);
    if (ignoreCheckbox.checked) {
        core.ignoredTokens = new Set(ignoredTokens);
    }

    if (preferRulesCheckbox.checked) {
        core.preferredRules = new Set(preferredRules);
    }

    core.translateRulesTopDown = translateTopDownCheckbox.checked;

    const candidates = core.collectCandidates(caretIndex);
    const vocabulary = parser.vocabulary;

    const tokens: string[] = [];
    for (const [tokenType, following] of candidates.tokens) {
        const name = vocabulary.getDisplayName(tokenType) ?? String(tokenType);
        const chain = following.map((type) => {
            return vocabulary.getDisplayName(type) ?? String(type);
        }).join(" ");
        tokens.push(chain.length > 0 ? `${name}  →  ${chain}` : name);
    }

    const rules: string[] = [];
    for (const [ruleIndex, candidate] of candidates.rules) {
        const name = parser.ruleNames[ruleIndex];
        const path = candidate.ruleList.map((index) => {
            return parser.ruleNames[index];
        }).join(" → ");
        rules.push(path.length > 0 ? `${name}   (${path})` : name);
    }

    fillList(tokenCandidateList, tokens.sort(), "No token candidates at this position.");
    fillList(ruleCandidateList, rules.sort(), "No rule candidates at this position.");
};

sourceArea.value = initialSource;
sourceArea.setSelectionRange(initialSource.length, initialSource.length);

for (const element of [sourceArea, ignoreCheckbox, preferRulesCheckbox, translateTopDownCheckbox]) {
    element.addEventListener("input", update);
    element.addEventListener("change", update);
    element.addEventListener("keyup", update);
    element.addEventListener("click", update);
}

update();
