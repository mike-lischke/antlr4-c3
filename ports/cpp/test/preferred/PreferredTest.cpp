#include <PreferredLexer.h>
#include <PreferredParser.h>
#include <gmock/gmock.h>
#include <gtest/gtest.h>

#include <antlr4-c3/CodeCompletionCore.hpp>
#include <utility/AntlrPipeline.hpp>
#include <utility/Collections.hpp>
#include <utility/Testing.hpp>

namespace c3::test {

struct PreferredGrammar {
  using Lexer = PreferredLexer;
  using Parser = PreferredParser;
};

TEST(PreferredGrammarTests, CollectsAllMatchingPreferredRules) {
  AntlrPipeline<PreferredGrammar> pipeline("a.b");
  auto* ctx = pipeline.parser.expression();

  CodeCompletionCore completion(&pipeline.parser);
  completion.preferredRules = {
      PreferredParser::RuleVariableRef,
      PreferredParser::RuleFunctionRef,
  };
  auto candidates = completion.collectCandidates(2, {.context = ctx});

  EXPECT_TRUE(candidates.tokens.empty());
  EXPECT_THAT(
      Keys(candidates.rules),
      UnorderedElementsAre(PreferredParser::RuleVariableRef, PreferredParser::RuleFunctionRef)
  );

  completion.translateRulesTopDown = true;
  candidates = completion.collectCandidates(2, {.context = ctx});

  EXPECT_TRUE(candidates.tokens.empty());
  EXPECT_THAT(
      Keys(candidates.rules),
      UnorderedElementsAre(PreferredParser::RuleVariableRef, PreferredParser::RuleFunctionRef)
  );
}

TEST(PreferredGrammarTests, CollectsAllMatchingPreferredRulesWithInlineIdentifier) {
  AntlrPipeline<PreferredGrammar> pipeline("a.b");
  auto* ctx = pipeline.parser.expression2();

  CodeCompletionCore completion(&pipeline.parser);
  completion.preferredRules = {
      PreferredParser::RuleVariableRef2,
      PreferredParser::RuleFunctionRef2,
  };
  auto candidates = completion.collectCandidates(2, {.context = ctx});

  EXPECT_TRUE(candidates.tokens.empty());
  EXPECT_THAT(
      Keys(candidates.rules),
      UnorderedElementsAre(PreferredParser::RuleVariableRef2, PreferredParser::RuleFunctionRef2)
  );

  completion.translateRulesTopDown = true;
  candidates = completion.collectCandidates(2, {.context = ctx});

  EXPECT_TRUE(candidates.tokens.empty());
  EXPECT_THAT(
      Keys(candidates.rules),
      UnorderedElementsAre(PreferredParser::RuleVariableRef2, PreferredParser::RuleFunctionRef2)
  );
}

}  // namespace c3::test
