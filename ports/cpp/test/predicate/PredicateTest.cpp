#include <PredicateLexer.h>
#include <PredicateParser.h>
#include <gmock/gmock.h>
#include <gtest/gtest.h>

#include <antlr4-c3/CodeCompletionCore.hpp>
#include <utility/AntlrPipeline.hpp>
#include <utility/Collections.hpp>
#include <utility/Testing.hpp>

namespace c3::test {

struct PredicateGrammar {
  using Lexer = PredicateLexer;
  using Parser = PredicateParser;
};

TEST(PredicateGrammarTests, RecomputesFollowSetsThatDependOnSemanticPredicates) {
  AntlrPipeline<PredicateGrammar> pipeline("");
  auto* ctx = pipeline.parser.rule36();

  c3::CodeCompletionCore completion(&pipeline.parser);
  auto candidates = completion.collectCandidates(0, {ctx});
  EXPECT_THAT(
      Keys(candidates.tokens), UnorderedElementsAre(PredicateLexer::LOREM, PredicateLexer::IPSUM)
  );

  // The follow set must not be reused from the previous run, since the
  // predicate changed.
  pipeline.parser.allowLorem = false;
  candidates = completion.collectCandidates(0, {ctx});
  EXPECT_THAT(Keys(candidates.tokens), UnorderedElementsAre(PredicateLexer::IPSUM));
}

}  // namespace c3::test
