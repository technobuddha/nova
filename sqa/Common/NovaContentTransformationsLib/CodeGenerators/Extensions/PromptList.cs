using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions
{
	internal static partial class Extensions
	{
		#region ToJSCode
		private	static Regex reDirectorySeparator = new Regex(@"[/\\]");


		internal static JS ToJSCode(this PromptList prompts, CodeGenerator generator, Guid? parentComponentId = null)
		{
			var js = new JS();

			if (prompts != null)
			{
				var pCount = 0;

				foreach (Prompt p in prompts)
				{
					if (p is MarkedPrompt)
					{
						if (p is MarkedPromptBindable)
						{
							var mpb = p as MarkedPromptBindable;

							if (mpb.Bindings == null || mpb.Bindings.Count == 0)
								continue;

							if (pCount++ > 0)
								js.Append(" + ");

							foreach (var kvp in mpb.Bindings)
							{
								var binding = kvp.Value.BoundAudioPrompt;

								//TODO Error on unbound prompts
								if (binding == null)
									binding = kvp.Value.BoundAudioPrompt = "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx" + (generator.UniqueID++).ToString("000000");

								generator.AddPrompt(binding, kvp.Value.PromptText);
							}

							if (p is MarkedStaticPrompt)
							{
								var msp = p as MarkedStaticPrompt;
								var binding = msp.Bindings[string.Empty].BoundAudioPrompt;

								js.AppendFormat("ThePrompts[{0}]", reDirectorySeparator.Replace(binding, "_").ToJSString());
							}
							else
							if (p is MarkedVariablePrompt)
							{
								var mvp = p as MarkedVariablePrompt;
								var methodName = "VariablePrompt";

								methodName = generator.AddUniqueHelperMethod
								(methodName,
									(name) =>
									{
										var pjs = new JS();
										var lookup = new StringBuilder();
										var possible = new StringBuilder();

										foreach (string definitionName in mvp.Variables)
										{
											if (lookup.Length > 0) lookup.Append(" + '♦' + ");
											lookup.Append(generator.ResolveDefinition(definitionName));
										}

										pjs.FunctionHeader(name);
										pjs.Append("\t\t").Append("switch(").Append(lookup.ToString()).AppendLine(")");
										pjs.Append("\t\t").AppendLine("{");
										foreach (KeyValuePair<string, PromptBinding> kvp in (p as MarkedPromptBindable).Bindings)
										{
											pjs.Append("\t\t").Append('\t').Append("case ").Append(kvp.Key.ToJSString()).Append(": return ThePrompts[").Append(reDirectorySeparator.Replace(kvp.Value.BoundAudioPrompt, "_").ToJSString()).AppendLine("];");
											if (possible.Length > 0)
												possible.Append("; ");
											possible.Append(kvp.Key);
										}
										pjs.Append("\t\t").Append('\t').Append(@"default: throw new Error('Definition """).Append(string.Join("; ", mvp.Variables)).Append(@""" has invalid data, value is ""' + ").Append(lookup.ToString()).Append(@" + '"" acceptable values are: ""' + ").Append(possible.ToString().ToJSString()).AppendLine(@" + '""');");

										pjs.Append("\t\t").AppendLine("}");
										pjs.FunctionFooter();
										return pjs;
									}
								);

								js.Append(generator.CallMethod(methodName));
							}

							//Append Component ID so that Elf can navigate to the correct component in content
							if (parentComponentId.HasValue)
								js.Append(" + ").Append(($" @@@{parentComponentId.ToString()}").ToJSString());
						}
						else
						if (p is MarkedSpokenPrompt)
						{
							var msp = p as MarkedSpokenPrompt;

							foreach (Fragment frag in msp.Fragments)
							{
								if (frag is DefinitionFragment)
								{
									var df = frag as DefinitionFragment;

									if (pCount++ > 0)
										js.Append(" + ");

									js.Append(SpeakDefinition(generator, df.Definition, df.Functions, df.SpokenAs));

									//Append Component ID so that Elf can navigate to the correct component in content
									if (parentComponentId.HasValue)
										js.Append(" + ").Append(($" @@@{parentComponentId.ToString()}").ToJSString());
								}
							}
						}
						//TODO trap other types of marked prompts (linebreak)
					}
					//TODO error on non-marked prompts
				}
			}

			//TODO error on empty prompt lists
			if (js.Length == 0)
				js.Append("''");

			return js;
		}
		#endregion
		#region ToJsComment
		internal static JS ToJSComment(this PromptList promptList, bool ignorePromptWarnings)
		{
			var js = new JS();

			js.Append("//");
			foreach (Prompt p in promptList)
			{
				if (p is MarkedPrompt || ignorePromptWarnings)
					js.Append(p.PromptText);
				else
					throw new FormatException("Encountered an unmarked prompt.  All prompts must be marked.");
			}

			return js;
		}
		#endregion
		#region ToString
		internal static string ToString(this PromptList prompts, CodeGenerator generator)
		{
			StringBuilder value = new StringBuilder();

			foreach (Prompt p in prompts)
			{
				if (value.Length > 0) value.Append(" + ");

				if (p is StaticPrompt)
					value.Append((p as StaticPrompt).Text.ToJSString());
				else
				if (p is DynamicPrompt)
					value.Append(generator.ResolveDefinition((p as DynamicPrompt).Definition));
				else
				if (p is LineBreak)
					value.Append("'\\n'");
			}

			return value.ToString();
		}
		#endregion
		#region SpeakDefinition
		private static string SpeakDefinition(CodeGenerator generator, string definitionName, List<Function> functions = null, SpokenAs? spokenAs = null)
		{
			var definition = generator.Definition(definitionName);

			if (functions == null || functions.Count == 0)
			{
				if (definition is ISpeakable)
				{
					var speakable	= definition as ISpeakable;
					var methodName	= $"Speak_{definitionName.ToUpper().ToJSVariable()}";

					generator.AddHelperMethod
					(methodName,
						() =>
						{
							var js = new JS();

							js.FunctionHeader(methodName);
							js.Append("\t\t").Append("return ").Append(generator.SpeakAs(generator.GetDefinition(definitionName), speakable.SpokenAs ?? SpokenAs.UNKNOWN, speakable.SpokenAsCustomPath)).AppendLine(";");
							js.FunctionFooter();
							return js;
						}
					);

					if(!speakable.SuppressCheck)
						generator.AddDynamicPrompt(methodName);

					return generator.CallMethod(methodName);
				}
				else
				if (definition is DefinitionList)
				{
					var dl = definition as DefinitionList;
					var methodName = $"Coordinate_{definitionName.ToUpper().ToJSVariable()}";

					generator.AddHelperMethod
					(methodName,
						() =>
						{
							var js = new JS();

							js.FunctionHeader(methodName);
							if (dl.Coordinator == Coordinator.Count)
							{
								js.Append("\t\t").Append("return ").Append(generator.SpeakAs($"{generator.GetDefinition(definition.Name)}.length", SpokenAs.Number)).AppendLine(";");
							}
							else
							{
								js.Append("\t\t").Append("var list = ").Append(generator.GetDefinition(definitionName)).AppendLine(".list;");
								js.Append("\t\t").AppendLine("var prompts = '';");
								js.Append("\t\t").AppendLine("for(var i = 0; i < list.length; ++i)");
								js.Append("\t\t").AppendLine("{");

								if (dl.Coordinator == Coordinator.And || dl.Coordinator == Coordinator.Or)
								{
									js.Append("\t\t").Append('\t').AppendLine("if(i === list.length - 1 && list.length > 1)");
									if (dl.Coordinator == Coordinator.And)
										js.Append("\t\t").Append('\t').Append('\t').AppendLine("prompts += ' ' + StdPrompts.SayAnd();");
									else
										js.Append("\t\t").Append('\t').Append('\t').AppendLine("prompts += ' ' + StdPrompts.SayOr();");
								}

								js.Append("\t\t").Append('\t').AppendLine("prompts += ' ' + StdPrompts.Speak(list[i].value, list[i].spokenAs);");
								js.Append("\t\t").AppendLine("}");
								js.Append("\t\t").AppendLine("return prompts;");
							}
							js.FunctionFooter();
							return js;
						}
					);

					return generator.CallMethod(methodName);
				}
				else
					return generator.GetDefinition(definitionName);
			}
			else
			{
				var methodName = generator.AddUniqueHelperMethod
				($"Execute_{definitionName.ToUpper().ToJSVariable()}",
					(name) =>
					{
						var js = new JS();
						var speakAs = definition.SpeakAs;
						var dataType = definition.DataType;

						js.FunctionHeader(name);
						js.Append("\t\t").Append("var value = ").AppendLine(generator.GetDefinition(definitionName));

						for (var i = 0; i < functions.Count; ++i)
							js.Append("\t\t").Append(functions[i].GenerateJS(out speakAs, out dataType)).AppendLine(";");

						if (spokenAs.HasValue) speakAs = spokenAs.Value;

						if (dataType == DataType.DefinitionList)
						{
							js.Append("\t\t").AppendLine("var prompts = '';");
							js.Append("\t\t").AppendLine("if(value.coordinator === 'Count')");
							js.Append("\t\t").AppendLine("{");
							js.Append("\t\t").Append('\t').Append("prompts += ' ' + ").Append(generator.SpeakAs("value.list.length", speakAs)).AppendLine(";");
							js.Append("\t\t").AppendLine("}");
							js.Append("\t\t").AppendLine("else");
							js.Append("\t\t").AppendLine("{");
							js.Append("\t\t").Append('\t').Append("var list = value.list;");
							js.Append("\t\t").Append('\t').AppendLine("for(var i = 0; i < list.length; ++i)");
							js.Append("\t\t").Append('\t').AppendLine("{");
							js.Append("\t\t").Append('\t').Append('\t').AppendLine("if(i === list.length - 1 && list.length > 1)");
							js.Append("\t\t").Append('\t').Append('\t').AppendLine("{");
							js.Append("\t\t").Append('\t').Append('\t').Append('\t').AppendLine("switch(value.coordinator)");
							js.Append("\t\t").Append('\t').Append('\t').Append('\t').AppendLine("{");
							js.Append("\t\t").Append('\t').Append('\t').Append('\t').Append('\t').Append("case 'And':").Append('\t').AppendLine("prompts += ' ' + StdPrompts.SayAnd();\tbreak;");
							js.Append("\t\t").Append('\t').Append('\t').Append('\t').Append('\t').Append("case 'Or':").Append('\t').AppendLine("prompts += ' ' + StdPrompts.SayOr();\tbreak;");
							js.Append("\t\t").Append('\t').Append('\t').Append('\t').AppendLine("}");
							js.Append("\t\t").Append('\t').Append('\t').AppendLine("}");
							js.Append("\t\t").Append('\t').Append('\t').Append("prompts += ' ' + StdPrompts.Speak(list[i].value, ").Append(speakAs == SpokenAs.List ? "list[i].spokenAs" : speakAs.ToJS()).AppendLine(");");
							js.Append("\t\t").Append('\t').AppendLine("}");
							js.Append("\t\t").AppendLine("}");
							js.Append("\t\t").AppendLine("return prompts;");
						}
						else
						{
							js.Append("\t\t").Append("return ").Append(generator.SpeakAs("value", speakAs)).AppendLine(";");
						}
						js.FunctionFooter();

						return js;
					}
				);

				return generator.CallMethod(methodName);
			}
		}
		#endregion
	}
}
