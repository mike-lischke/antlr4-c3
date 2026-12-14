#include <RecursionLexer.h>
#include <RecursionParser.h>
#include <gmock/gmock.h>
#include <gtest/gtest.h>

#include <antlr4-c3/CodeCompletionCore.hpp>
#include <chrono>
#include <string>
#include <utility/AntlrPipeline.hpp>
#include <utility/Collections.hpp>
#include <utility/Testing.hpp>

namespace c3::test {

struct RecursionGrammar {
  using Lexer = RecursionLexer;
  using Parser = RecursionParser;
};

TEST(RecursionGrammarTests, AvoidsExponentialWalksInRecursiveLoops) {
  std::string input = "cpptext { ";
  for (int i = 0; i < 20; i++) {
    input += "foo ";
  }
  input += "}";

  AntlrPipeline<RecursionGrammar> pipeline(input);
  auto* ctx = pipeline.parser.cppText();

  c3::CodeCompletionCore completion(&pipeline.parser);
  auto candidates =
      completion.collectCandidates(21, {.context = ctx, .timeout = std::chrono::milliseconds(100)});

  EXPECT_FALSE(candidates.isCancelled);
  EXPECT_THAT(
      Keys(candidates.tokens),
      UnorderedElementsAre(
          RecursionLexer::CPP_TEXT,
          RecursionLexer::ID,
          RecursionLexer::OPEN_BRACE,
          RecursionLexer::CLOSE_BRACE,
          RecursionLexer::WS
      )
  );
}

}  // namespace c3::test
