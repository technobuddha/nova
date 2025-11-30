using Eliza.Nova.Common.ApplicationContent.Objects.Grammars;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.NovaDataAccess.Grammars;
using System.Collections.Generic;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Grammars
{
    public static class GrammarMatcher
    {
        public static List<GrammarDefinitionMatch> MatchGrammars(Question question, OutreachType outreachType, string language)
        {
            List<GrammarDefinitionMatch> matches = new List<GrammarDefinitionMatch>();
            List<GrammarRule> temp;
            if (!GrammarDataAccess.Rules.TryGetValue(outreachType, out temp))
                return matches;
            GrammarDefinitionMatch match;

            switch (question.QuestionType)
            {
                case QuestionType.Normal:
                    {
                        match = MatchGrammar(question, "Q", outreachType, language, question.QuestionPrompt, question.Semantics);
                        question.QuestionPrompt.Grammar = match.GrammarName;
                        matches.Add(match);

                        match = MatchGrammar(question, "PM", outreachType, language, question.PardonMe, question.Semantics);
                        question.PardonMe.Grammar = match.GrammarName;
                        matches.Add(match);
                        break;
                    }

                case QuestionType.Hold:
                    {
                        if (question.ReadyPrompt != null && question.ReadyPrompt.Count > 0)
                        {
                            match = MatchGrammar(question, "R", outreachType, language, question.ReadyPrompt, new List<string> { "YES", "NO" });
                            question.ReadyPrompt.Grammar = match.GrammarName;
                            matches.Add(match);
                        }
                        break;
                    }
            }

            return matches;
        }

        private static GrammarDefinitionMatch MatchGrammar(Question question, string code, OutreachType outreachType, string language, PromptList prompt, List<string> semantics)
        {
            string text = prompt.Text;
            List<string> words = new List<string>(semantics);

            if (words.Contains("DEFAULT")) words.Remove("DEFAULT");

            foreach (GrammarRule rule in GrammarDataAccess.Rules[outreachType])
            {
                if (rule.Label != null && rule.Regex != null)
                {
                    if (rule.Match(language, question.QuestionLabel, words, text))
                        return new GrammarDefinitionMatch(code, question.QuestionLabel, rule.Name, string.Join(" ", question.Semantics), text);
                }
            }

            foreach (GrammarRule rule in GrammarDataAccess.Rules[outreachType])
            {
                if (rule.Label != null && rule.Regex == null)
                {
                    if (rule.Match(language, question.QuestionLabel, words, text))
                        return new GrammarDefinitionMatch(code, question.QuestionLabel, rule.Name, string.Join(" ", question.Semantics), text);
                }
            }

            foreach (GrammarRule rule in GrammarDataAccess.Rules[outreachType])
            {
                if (rule.Label == null && rule.Regex != null)
                {
                    if (rule.Match(language, question.QuestionLabel, words, text))
                        return new GrammarDefinitionMatch(code, question.QuestionLabel, rule.Name, string.Join(" ", question.Semantics), text);
                }
            }

            foreach (GrammarRule rule in GrammarDataAccess.Rules[outreachType])
            {
                if (rule.Label == null && rule.Regex == null)
                {
                    if (rule.Match(language, question.QuestionLabel, words, text))
                        return new GrammarDefinitionMatch(code, question.QuestionLabel, rule.Name, string.Join(" ", question.Semantics), text);
                }
            }

            return new GrammarDefinitionMatch(code, question.QuestionLabel, string.Empty, string.Join(" ", question.Semantics), text);
        }
    }
}
