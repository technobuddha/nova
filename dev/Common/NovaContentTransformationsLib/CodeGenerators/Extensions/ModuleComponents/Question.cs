using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Grammars;
using Eliza.Nova.Common.ApplicationContent;
using System.Text;
using Eliza.Nova.Common.NovaContentTransformationsLib.Grammars;
using System.Linq;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		#region ToJSCode
		public static JS ToJSCode(this Question question, CodeGenerator generator, Module module, string language, int indent, bool ignorePromptWarnings)
		{
			var js			= new JS();
			var tabs		= new string('\t', indent);
			var methodName	= null as string;

			switch(question.QuestionType)
			{
				case QuestionType.Normal:
				{
					var label	= question.QuestionLabel.ToUpper();
					methodName	= $"Ask_{label}";

					GrammarMatcher.MatchGrammars(question, OutreachType.Speech, language);

					generator.AddQuestion(label, language, question);

					generator.AddQuestionMethod
					(	methodName,
						() =>
						{
							var j = new JS();

							j.FunctionHeader(methodName);
							j.Append("\t\t").Append(question.QuestionPrompt.ToJSComment(ignorePromptWarnings)).AppendLine();
							question.PardonMes.ForEach((pm) => j.Append("\t\t").Append(pm.ToJSComment(ignorePromptWarnings)).AppendLine());
							j.Append("\t\t").Append(CallAskMethod(generator, question, language, ignorePromptWarnings)).AppendLine(";");
							j.FunctionFooter();

							return j;
						}
					);
					break;
				}

				case QuestionType.OpenEnded:
				{
					var label	= question.QuestionLabel.ToUpper();
					methodName	= $"Record_{label}";

					GrammarMatcher.MatchGrammars(question, OutreachType.Speech, language);

					generator.AddQuestion(label, language, question);

					//Wrap ask method call in a helper method and invoke helper method.
					generator.AddQuestionMethod
					(	methodName,
						() =>
						{
							var j = new JS();

							j.FunctionHeader(methodName);
							j.Append("\t\t").Append(question.QuestionPrompt.ToJSComment(ignorePromptWarnings)).AppendLine();
							j.Append("\t\t").Append(CallAskMethod(generator, question, language, ignorePromptWarnings)).AppendLine(";");
							j.FunctionFooter();

							return j;
						}
					);
					break;
				}

				case QuestionType.Hold:
				{
					methodName	= $"Hold_{question.ID.ToString().Replace('-', '_')}";

					generator.AddQuestionMethod
					(	methodName,
						() =>
						{
							var j				= new JS();
							var holdPrompt		= "null";
							var readyPrompt		= "null";
							var readyGrammar	= "null";

							j.FunctionHeader(methodName);
							j.Append("\t\t").Append(question.QuestionPrompt.ToJSComment(ignorePromptWarnings)).AppendLine();

							if(question.HoldPrompt != null && question.HoldPrompt.Count > 0)
							{
								holdPrompt	= question.HoldPrompt.ToJSCode(generator, question.ID).ToString();
								j.Append("\t\t").Append(question.HoldPrompt.ToJSComment(ignorePromptWarnings)).AppendLine();
							}

							if(question.ReadyPrompt != null && question.ReadyPrompt.Count > 0)
							{
								GrammarMatcher.MatchGrammars(question, OutreachType.Speech, language);

								readyPrompt		= question.ReadyPrompt.ToJSCode(generator, question.ID).ToString();
								readyGrammar	= generator.GrammarName(question.ReadyPrompt);
								js.Append("\t\t").Append(question.ReadyPrompt.ToJSComment(ignorePromptWarnings)).AppendLine();
							}

							j.Append("\t\t")
							.Append("ASK_HOLD(")
							.Append(question.QuestionPrompt.ToJSCode(generator, question.ID).ToString()).Append(", ")
							.Append(holdPrompt).Append(", ")
							.Append(question.LoopTimeout * 1000).Append(", ")
							.Append(question.MaxTimeout * 1000).Append(", ")
							.Append(readyPrompt).Append(", ")
							.Append(readyGrammar).AppendLine(");");
							j.FunctionFooter();

							return j;
						}
					);
					break;
				}

				default:
					throw new Exception(string.Format("Invalid Question Type ({0})", question.QuestionType));
			}

			if(!(module is OutboundModule || module is InboundModule))
				generator.AddReportableQuestion(question, language);

			//Comment
			js.Append(tabs).Append(question.QuestionPrompt.ToJSComment(ignorePromptWarnings)).AppendLine();

			//Helper method call
			js.Append(tabs).Append(generator.CallMethod(methodName)).AppendLine(";");

			return js;
		}
		#endregion
		#region CallAskMethod
		private static string		CallAskMethod(CodeGenerator generator, Question question, string language, bool ignorePromptWarnings)
		{
			var qLabel	= question.QuestionLabel.ToUpper();

			switch(question.QuestionType)
			{
				case QuestionType.OpenEnded:
				{
					if(qLabel.Contains("COMMENTS") || qLabel.Contains("RECORD"))
					{
						return	string.Format
								(	"RECORD_COMMENTS({0}, {1}, {2})",
									question.QuestionPrompt.ToJSCode(generator, question.ID),
									string.IsNullOrWhiteSpace(generator.GrammarName(question.QuestionPrompt)) ? "SPEECH" : generator.GrammarName(question.QuestionPrompt),
									question.QuestionLabel.ToJSString()
								);
					}
					else
					{
						return	string.Format
								(	"RECORD({0}, {1}, {2})",
									question.QuestionPrompt.ToJSCode(generator, question.ID),
									string.IsNullOrWhiteSpace(generator.GrammarName(question.QuestionPrompt)) ? "SPEECH" : generator.GrammarName(question.QuestionPrompt),
									question.QuestionLabel.ToJSString()
								);
					}
				}

				default:
				{
					if(question.Semantics.Count == 2 && question.Semantics.Contains("PASSED") && question.Semantics.Contains("FAILED"))
					{
						return CallAskWithDynamicGrammar(generator, question, language, ignorePromptWarnings);
					}
					else
					if(question.EnableDTMF)
						return CallAsk(generator, question, language, "ASK_DTMF");
					else
						return CallAsk(generator, question, language, "ASK");
				}
			}
		}
		#endregion
		#region CallAsk
		private static	string	CallAsk(CodeGenerator generator, Question question, string language, string askMethod)
		{
			JS	 js		= new JS();

			if(question.EnableAMD)
				askMethod = askMethod + "_BEEP";

			js
			.Append(askMethod)
			.Append('(')
			.Append(question.QuestionPrompt.ToJSCode(generator, question.ID)).Append(", ")
			.Append(generator.GrammarName(question.QuestionPrompt)).Append(", ")
			.Append(question.QuestionLabel.ToJSString()).Append(", ")
			.Append(generator.GetSemanticCategory(question, language).ToJSString()).Append(", ")
			.Append('[').Append(String.Join(",", question.PardonMes.Select(pm => pm.ToJSCode(generator, question.ID)))).Append("], ")
			.Append('[').Append(String.Join(",", question.PardonMes.Select(pm => generator.GrammarName(pm)))).Append(']')
			.Append(")");

			return js.ToString();
		}
		#endregion
		#region CallAskWithDynamicGrammar
		private static	string CallAskWithDynamicGrammar(CodeGenerator generator, Question question, string language, bool ignorePromptWarnings)
		{
			var	methodName	= $"DynamicGrammar_{question.QuestionLabel}";
			var useBeep		= question.EnableAMD;

			generator.AddHelperMethod
			(	methodName,
				() =>
				{
					JS		js		= new JS();
					string	lookup	= generator.ResolveDefinition(question.Verification);

					js.FunctionHeader(methodName);
					switch(question.VerificationType)
					{
						case VerificationType.DATEOFBIRTH:
						{
							js.Append('\t').AppendFormat("return toDobGrammar({0}, /*SIGNAL-->*/{1},/*only accept DTMF-->*/false)", lookup, useBeep.ToString().ToLower()).AppendLine(";");
							break;
						}

						case VerificationType.YEAR:
						{
							js.Append('\t').AppendFormat("return toYearGrammar({0}, /*SIGNAL-->*/{1},/*only accept DTMF-->*/false)", lookup, useBeep.ToString().ToLower()).AppendLine(";");
							break;
						}

						case VerificationType.ZIPCODE:
						{
							js.Append('\t').AppendFormat("return toZipGrammar({0}, /*SIGNAL-->*/{1},/*only accept DTMF-->*/false)", lookup, useBeep.ToString().ToLower()).AppendLine(";");
							break;
						}

						case VerificationType.NUMBER:
						{
							js.Append('\t').AppendFormat("return toNumberGrammar({0}, /*SIGNAL-->*/{1},/*only accept DTMF-->*/false)", lookup, useBeep.ToString().ToLower()).AppendLine(";");
							break;
						}
					}
					js.FunctionFooter();

					return js;
				}
			);

			var sb					= new StringBuilder();
			var grammarMethodCall	= generator.CallMethod(methodName);
			var askMethod			= useBeep ? "ASK_PASSFAIL_BEEP" : "ASK_PASSFAIL";

			//Comment
			sb.Append(question.QuestionPrompt.ToJSComment(ignorePromptWarnings)).AppendLine();

			sb
			.Append('\t')
			.Append(askMethod)
			.Append('(')
			.Append(question.QuestionPrompt.ToJSCode(generator, question.ID)).Append(',')
			.Append(grammarMethodCall.ToString()).Append(',')
			.Append(question.QuestionLabel.ToJSString()).Append(',')
			.Append(generator.GetSemanticCategory(question, language).ToJSString()).Append(',')
			.Append('[').Append(String.Join(",", question.PardonMes.Select(pm => pm.ToJSCode(generator, question.ID)))).Append("],")
			.Append(grammarMethodCall.ToString())
			.Append(")");

			return sb.ToString();
		}
		#endregion
	}
}