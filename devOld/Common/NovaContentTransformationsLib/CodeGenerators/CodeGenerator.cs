using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Grammars;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Eliza.Nova.Common.NovaContentTransformationsLib.Grammars;
using Eliza.Nova.Common.NovaContentTransformationsLib.Prompts;
using Eliza.Nova.Common.NovaDataAccess.AudioPrompts;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
using Ionic.Zip;
using System;
using System.Collections.Generic;
using System.IO;
using System.Runtime.Serialization.Json;
using System.Text;
using System.Text.RegularExpressions;
using System.Web;
using Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators.Extensions;
using System.Linq;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators
{
	public class CodeGenerator
	{
		#region Constructor
		public CodeGenerator(SpeechApplication app, AppVersion appVersion = null)
		{
			this.App					= app;
			this.AppVersion				= appVersion ?? AppVersionDataAccess.Latest(app.ApplicationId.Value);
			this.HelperMethods			= new Dictionary<string, JS>();
			this.ContentMethods			= new Dictionary<string, JS>();
			this.QuestionMethods		= new Dictionary<string, JS>();
			this.Questions				= new Dictionary<string, Tuple<string, Question>>();
			this.ReportableQuestions	= new Dictionary<string, Tuple<string, Question>>();
			this.Prompts				= new Dictionary<string, string>();
			this.SynthesizedPrompts		= new Dictionary<string, string>();
			this.DynamicPrompts			= new List<string>();
			this.UniqueID				= 0;
		}
		#endregion
		#region Constants
		private const string ContentType		= "application/zip";
		private const string ContentDisposition = "Content-Disposition";
		private const string Filename			= "attachment;filename=";
		#endregion
		#region Properties
		private		SpeechApplication									App							{ get; set; }

		private		AppVersion											AppVersion					{ get; set; }

		private		JS													Workflow					{ get; set; }

		private		Dictionary<string, JS>								HelperMethods				{ get; set; }

		private		List<string>										DynamicPrompts				{ get; set; }

		private		Dictionary<string, JS>								ContentMethods				{ get; set; }

		private		Dictionary<string, JS>								QuestionMethods				{ get; set; }

		private		Dictionary<string, Tuple<string, Question>>			Questions					{ get; set; }

		private		Dictionary<string, Tuple<string, Question>>			ReportableQuestions			{ get; set; }

		private		Dictionary<string, string>							Prompts						{ get; set; }

		private		Dictionary<string, string>							SynthesizedPrompts			{ get; set; }

		internal	int													UniqueID					{ get; set; }
		#endregion

		#region GenerateSpeechApplication
		public List<string> GenerateSpeechApplication(string outputDirectoryPath, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{

			try
			{
				var errors		= GenerateSpeechApplicationFiles(outputDirectoryPath, continueIfMissingPrompts, continueIfMissingGrammars);
				var zipFile		= new ZipFile();
				var zipFileName = new StringBuilder();

				zipFileName.Append(App.Name);
				if(this.AppVersion != null)
				{
					zipFileName.Append("_Ver_");
					zipFileName.Append(this.AppVersion.VersionNumber.ToString());
				}
				zipFileName.Append("_");
				zipFileName.Append(DateTime.Now.ToString("yyyy_MM_dd_HH_mm"));
				zipFileName.Append(".zip");

				zipFile.AddDirectory(outputDirectoryPath);
				zipFile.Save(Path.Combine(outputDirectoryPath.Substring(0, outputDirectoryPath.LastIndexOf('\\') + 1), zipFileName.ToString()));

				return errors;
			}
			finally
			{
				if(Directory.Exists(outputDirectoryPath))
					Directory.Delete(outputDirectoryPath, true);
			}
		}
		#endregion
		#region GenerateSpeechApplicationFiles
		private List<string> GenerateSpeechApplicationFiles(string outputDirectoryPath, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			var tabs	= "\t\t";

			#region Workflow
			Workflow = new JS();
			Workflow.FunctionHeader(ApplicationName("Workflow"));

			if(this.AppVersion != null)
				Workflow.Append(tabs).AppendFormat("TheApplication.SetNovaVersion({0});", this.AppVersion.VersionNumber).AppendLine();
			Workflow.Append(tabs).AppendLine("StarKeyAgent.Initialize();");

			if(this.App.Flow.Module != null && this.App.Flow.Module.Components != null)
			{
				Workflow.AppendLine();
				Workflow.Append(tabs).AppendLine("//End Of Campaign Message");
				Workflow.Append(tabs).AppendLine("if(application.Current.Extension.EndOfCampaign && typeof(this.EndOfCampaignMessage) === 'function')");
				Workflow.Append(tabs).AppendLine("{");
				Workflow.Append(tabs).Append('\t').AppendLine("this.EndOfCampaignMessage();");
				Workflow.Append(tabs).AppendLine("}");
				Workflow.Append(tabs).AppendLine("else");
				Workflow.Append(tabs).AppendLine("{");
				Workflow.Append(tabs).Append('\t').AppendLine("try");
				Workflow.Append(tabs).Append('\t').AppendLine("{");

				foreach(ModuleComponent mc in this.App.Flow.Module.Components)
					Workflow.Append(mc.ToJS(this, this.App.Flow.Module, this.App.DefaultLanguage, 4, false));
				Workflow.AppendLine();

				Workflow.Append(tabs).Append('\t').Append('\t').AppendLine("SAY('{=1s} Silence...');");
				Workflow.Append(tabs).Append('\t').AppendLine("}");
				Workflow.Append(tabs).Append('\t').AppendLine("catch(e)");
				Workflow.Append(tabs).Append('\t').AppendLine("{");
				Workflow.Append(tabs).Append('\t').Append('\t').AppendLine("if(e === 'TRANSFER_REQUESTED')");
				Workflow.Append(tabs).Append('\t').Append('\t').AppendLine("{");
				Workflow.Append(tabs).Append('\t').Append('\t').Append('\t').AppendLine("if(this.StarTransferModule == null)");
				Workflow.Append(tabs).Append('\t').Append('\t').Append('\t').Append('\t').AppendLine("throw new Error('Star Transfer requested when Star Transfer mode is OFF');");
				Workflow.Append(tabs).Append('\t').Append('\t').Append('\t').AppendLine("else");
				Workflow.Append(tabs).Append('\t').Append('\t').Append('\t').Append('\t').AppendLine("this.StarTransferModule();");
				Workflow.Append(tabs).Append('\t').Append('\t').AppendLine("}");
				Workflow.Append(tabs).Append('\t').Append('\t').AppendLine("else");
				Workflow.Append(tabs).Append('\t').Append('\t').Append('\t').AppendLine("throw e;");
				Workflow.Append(tabs).Append('\t').AppendLine("}");
				Workflow.Append(tabs).AppendLine("}");
				Workflow.AppendLine();
			}
			Workflow.FunctionFooter();
			#endregion
			#region Write Application Files
			Directory.CreateDirectory(outputDirectoryPath);

			WriteJSCodeFile(outputDirectoryPath);
			WritePromptFile(outputDirectoryPath);
			WriteGrammarFile(outputDirectoryPath);
			WriteAnalyticsConfiguration(outputDirectoryPath);
			return WriteWavFiles(Path.Combine(outputDirectoryPath, "Prompts"), continueIfMissingPrompts);
			#endregion
		}
		#endregion
		#region GenerateSpeechApplicationFromWeb
		public List<string> GenerateSpeechApplicationFromWeb(HttpContext httpContext, bool continueIfMissingPrompts, bool continueIfMissingGrammars)
		{
			string outputDirectoryPath = Path.Combine(Path.GetTempPath(), Path.GetRandomFileName());
			try
			{
				var		errors	= GenerateSpeechApplicationFiles(outputDirectoryPath, continueIfMissingPrompts, continueIfMissingGrammars);
				ZipFile zipFile = new ZipFile();
				zipFile.AddDirectory(outputDirectoryPath);

				StringBuilder zipFileName = new StringBuilder();
				zipFileName.Append(App.Name);
				if ( this.AppVersion != null )
				{
					zipFileName.Append("_Ver_");
					zipFileName.Append(this.AppVersion.VersionNumber.ToString());
				}
				zipFileName.Append("_");
				zipFileName.Append(DateTime.Now.ToString("yyyy_MM_dd_HH_mm"));
				zipFileName.Append(".zip");

				httpContext.Response.ContentType = ContentType;
				httpContext.Response.AppendHeader(ContentDisposition, Filename + zipFileName.ToString());
				zipFile.Save(httpContext.Response.OutputStream);

				return errors;
			}
			catch(Exception Ex)
			{
				throw new Exception(Ex.Message, Ex);
			}
			finally
			{
				if(Directory.Exists(outputDirectoryPath))
					Directory.Delete(outputDirectoryPath, true);
			}
		}

		public void GenerateLinguisticOutputFile(HttpContext httpContext, int versionNumber)
		{
			try
			{
				List<string> languages = App.Languages;

				if (App.Outbound != null)
				{
					foreach (KeyValuePair<string, List<ModuleComponent>> kvp in this.App.Outbound.Module.Components)
					{
						foreach (ModuleComponent mc in kvp.Value)
							mc.ToJS( this, this.App.Outbound.Module, this.App.DefaultLanguage, 1, true);
					}
				}

				if (App.Inbound != null)
				{
					foreach (KeyValuePair<string, List<ModuleComponent>> kvp in this.App.Inbound.Module.Components)
					{
						foreach (ModuleComponent mc in kvp.Value)
							mc.ToJS(this, this.App.Inbound.Module, this.App.DefaultLanguage, 1, true);
					}
				}

				foreach(ModuleComponent mc in this.App.Flow.Module.Components)
					mc.ToJS(this, this.App.Flow.Module, this.App.DefaultLanguage, 1, true);


				StringBuilder sb = new StringBuilder();
				sb.Append("\"QuestionLabel\",\"QuestionText\",\"SemanticResponses\",\"Options\",\"GrammarName\"");
				sb.AppendLine();

				string optionsStr = "";
				string questionLabel = String.Empty;
				string questionText = String.Empty;
				string questionGrammar = String.Empty;
				string questionSemantics = String.Empty;
				string[] splitSemantics = null;

				foreach (string lang in languages)
				{
					foreach (Tuple<string, Question> q in this.Questions.Values)
					{
						if (q.Item1 == lang)
						{
							List<GrammarDefinitionMatch> matchedGrammars = GrammarMatcher.MatchGrammars(q.Item2, (App.ApplicationType == "SMS") ? OutreachType.SMS : OutreachType.Speech, q.Item1);

							optionsStr = "";
							if (q.Item2.EnableAMD)
								optionsStr += "AMD";
							if (q.Item2.EnableAMD && q.Item2.EnableDTMF)
								optionsStr += " | ";
							if (q.Item2.EnableDTMF)
								optionsStr += "DTMF";

							questionLabel = String.Empty;
							questionText = String.Empty;
							questionGrammar = String.Empty;
							questionSemantics = String.Empty;
							splitSemantics = null;

							if (matchedGrammars != null)
							{
								foreach (GrammarDefinitionMatch matchedGrammar in matchedGrammars)
								{
									questionGrammar = matchedGrammar.GrammarName;
									splitSemantics = matchedGrammar.Semantics.Split(' ');
									questionSemantics = String.Empty;

									if (splitSemantics != null)
									{
										for (int i = 0; i < splitSemantics.Length; i++)
										{
											questionSemantics += splitSemantics[i];
											if (i != splitSemantics.Length - 1)
												questionSemantics += " | ";
										}
									}
									else
										questionSemantics = matchedGrammar.Semantics;
									questionText = Regex.Replace(matchedGrammar.Text, @"\u00A0", " ");
									questionText = Encoding.ASCII.GetString(Encoding.Convert(Encoding.UTF8, Encoding.GetEncoding(Encoding.ASCII.EncodingName, new EncoderReplacementFallback(string.Empty), new DecoderExceptionFallback()), Encoding.UTF8.GetBytes(questionText)));

									if (matchedGrammar.Type == "Q")
									{
										questionLabel = matchedGrammar.QuestionLabel;
										sb.AppendFormat("\"{0}\",\"{1}\",\"{2}\",\"{3}\",\"{4}\"\n", questionLabel, questionText, questionSemantics, optionsStr, questionGrammar);
									}
									else if (matchedGrammar.Type == "PM")
									{
										questionLabel = matchedGrammar.QuestionLabel + " (PM)";
										if (q.Item2.PardonMe != null)
											sb.AppendFormat("\"{0}\",\"{1}\",\"{2}\",\"{3}\",\"{4}\"\n", questionLabel, questionText, questionSemantics, optionsStr, questionGrammar);
									}
								}
							}
						}
					}
				}

				using (MemoryStream mem = new MemoryStream())
				{
					byte[] data = new UTF8Encoding(true).GetBytes(sb.ToString());
					mem.Write(data, 0, data.Length);

					StringBuilder sbName = new StringBuilder();
					sbName.Append(Filename);
					sbName.Append(App.Name);
					if (versionNumber > 0)
					{
						sbName.Append("_Ver_");
						sbName.Append(versionNumber.ToString());
					}
					sbName.Append("_LinguisticOutput.csv");
					httpContext.Response.ContentType = "application/javascript";
					httpContext.Response.AppendHeader(ContentDisposition, sbName.ToString());
					mem.Position = 0;
					mem.CopyTo(httpContext.Response.OutputStream);
				}
			}
			catch (Exception Ex)
			{
				throw new Exception(Ex.Message, Ex);
			}
			httpContext.Response.Flush();
			httpContext.Response.End();
		}
		#endregion
		#region GetDefinition
		internal string GetDefinition(string definitionName)
		{
			var methodName	= $"Get_{definitionName.ToUpper().ToJSVariable()}";
			var tabs		= "\t\t";
			var definition	= this.Definition(definitionName);

			if(definition == null)
				throw new ArgumentException($"'{definition}' is not a valid definition name.");

			this.AddHelperMethod
			(	methodName,
				() =>
				{
					var js	= new JS();

					js.FunctionHeader(methodName);
					if(definition == null)
						js.Append(tabs).AppendFormat(@"throw new Error('""{0}"" is undefined.')", definitionName).AppendLine(";");
					else
					{
						if(definition is Parameter)
						{
							Parameter	parameter	= definition as Parameter;

							if(string.IsNullOrWhiteSpace(parameter.Retrieve))
								js.Append(tabs).Append("var value = ").AppendFormat(@"this.Definitions[{0}]", definitionName.ToJSString()).AppendLine(";");
							else
								js.Append(tabs).Append("var value = ").Append("application.Current.").Append((definition as Parameter).Retrieve).AppendLine(";");
						}
						else
						if(definition is Constant)
						{
							Constant	constant	= definition as Constant;

							js.Append(tabs).Append("var value = ").Append(constant.Value.ToJSString()).AppendLine(";");
						}
						else
						if(definition is DefinitionList)
						{
							DefinitionList	dl		= definition as DefinitionList;

							js.Append(tabs).AppendLine($"var value = {{ coordinator: {dl.Coordinator.ToString().ToJSString()}, list: [] }};");
							for(var i = 0; i < dl.Definitions.Count; ++i)
							{
								var item		= Definition(dl.Definitions[i]);

								js.Append(tabs).Append($"var value{i} = ").Append(GetDefinition(item.Name)).AppendLine(";");
								js.Append(tabs).AppendLine($"if(value{i} !== null && value{i} !== undefined && value{i} !== '')");
								js.Append(tabs).Append('\t').AppendLine($"value.list.push( {{ value: value{i}, spokenAs: {((item is Parameter) ? $"SpokenAs.{(item as Parameter).SpokenAs.ToString()}" : "null")} }} );");
							}
						}
						else
						if(definition is Variable)
						{
							Variable	variable	= definition as Variable;

							if (string.IsNullOrWhiteSpace(variable.Retrieve))
								js.Append(tabs).Append("var value = ").AppendFormat(@"this.Definitions[{0}]", definitionName.ToJSString()).AppendLine(";");
							else
								js.Append(tabs).Append("var value = ").Append("application.Current.").Append(variable.Retrieve).AppendLine(";");
						}
						else
						if(definition is Alternation)
						{
							Alternation alternation	= definition as Alternation;

							js.Append(tabs).Append("var value = ").Append(GetDefinition(alternation.VariableName)).AppendLine(";");
							js.Append(tabs).AppendLine("switch(value)");
							js.Append(tabs).AppendLine("{");
							foreach(KeyValuePair<string, string> kvp in alternation.Mappings)
							{
								js.Append(tabs).Append('\t').AppendFormat("case {0}: value = {1}", kvp.Key.ToJSString(), kvp.Value.ToJSString()).AppendLine("; break;");
							}
							js.Append(tabs).AppendFormat(@"default: throw new Error('""{0}"" does not have an alternation for ""' + value + '""')", definitionName).AppendLine(";");
							js.Append(tabs).AppendLine("}");
						}
						else
						if(definition is Schedule)
						{
							Schedule	schedule	= definition as Schedule;
							// PREMISE: Definition lookup for GMTSourceDefinition requires access to User data.
							js.Append(tabs).AppendFormat("if (this['ScheduleFor:{0}'] === undefined)", definition.Name).AppendLine();
							js.Append(tabs).AppendLine("{");
							double gmtOffset = schedule.GMTTimeShift.TotalMinutes / 60.0D;
							if (!String.IsNullOrWhiteSpace(schedule.GMTSourceDefinition))
							{
								js.Append(tabs).AppendFormat("var gmtText = {0};", this.ResolveDefinition(schedule.GMTSourceDefinition)).AppendLine();
								js.Append(tabs).AppendLine("var gmtOffset = parseFloat(gmtText);");
								js.Append(tabs).AppendLine("if (isNaN(gmtOffset))");
								js.Append("\t\t\t").AppendFormat("gmtOffset = {0};", gmtOffset).AppendLine();
							}
							else
							{
								js.Append(tabs).AppendFormat("var gmtOffset = {0};", gmtOffset).AppendLine();
							}

							js.Append(tabs).AppendFormat("var schedule = application.Current.TransferInfo.AddNewScheduleWithGmtTimeShift('{0}', gmtOffset);", schedule.Name).AppendLine();
							foreach(ScheduleRange range in schedule.Ranges)
							{
								StringBuilder	dow	= new StringBuilder();

								if(range.DaysOfTheWeek[DayOfWeek.Monday])		dow.Append("Mo");
								if(range.DaysOfTheWeek[DayOfWeek.Tuesday])		dow.Append("Tu");
								if(range.DaysOfTheWeek[DayOfWeek.Wednesday])	dow.Append("We");
								if(range.DaysOfTheWeek[DayOfWeek.Thursday])		dow.Append("Th");
								if(range.DaysOfTheWeek[DayOfWeek.Friday])		dow.Append("Fr");
								if(range.DaysOfTheWeek[DayOfWeek.Saturday])		dow.Append("Sa");
								if(range.DaysOfTheWeek[DayOfWeek.Sunday])		dow.Append("Su");

								js.Append(tabs).AppendFormat("schedule.AddRange('{0}', '{1}', '{2}');",
									dow, range.StartTime.ToString(@"hh\:mm"), range.EndTime.ToString(@"hh\:mm")).AppendLine();
							}

							js.Append(tabs).AppendFormat("this['ScheduleFor:{0}'] = true;", definition.Name).AppendLine();
							js.Append(tabs).AppendLine("}");

							js.Append(tabs).AppendFormat("var value = application.Current.TransferInfo.GetSchedule('{0}').IsValidNow;", schedule.Name).AppendLine();
						}
						else
						if(definition is Synthesized)
						{
							Synthesized	syn			= definition as Synthesized;

							switch(syn.SynthesisType)
							{
								case SynthesisType.Silence:
								{
                                    string key = String.Format("Silence_{0}ms", syn.Duration);
                                    AddSynthesizedPrompt(key, String.Format("{{={0}ms}}", syn.Duration));

                                    js.Append(tabs).AppendFormat("var value = ThePrompts['{0}']", key).AppendLine(";");
                                  //      js.Append(tabs).AppendFormat("var value = ThePrompts['Silence_{0}ms']", syn.Duration).AppendLine(";");
									break;
								}

								case SynthesisType.Tone:
								{
                                    string key = String.Format("Tone_{0}ms_{1}Hz", syn.Duration, syn.Frequency);
                                  //      string key = String.Format("Tone_{0}Hz_{1}ms", syn.Frequency, syn.Duration);
                                    AddSynthesizedPrompt(key, String.Format("{{={0}ms,{1}Hz}}", syn.Duration, syn.Frequency));

//                                        js.Append(tabs).AppendFormat("var value = ThePrompts['Tone_{0}Hz_{1}ms']", syn.Frequency, syn.Duration).AppendLine(";");
                                    js.Append(tabs).AppendFormat("var value = ThePrompts['{0}']", key).AppendLine(";");
									break;
								}

								case SynthesisType.DTMF:
								{
                                    string key = String.Format("DTMF_{0}", syn.Tones);
                                    AddSynthesizedPrompt(key, String.Format("{{=#{0}}}", syn.Tones));
                                    js.Append(tabs).AppendFormat("var value = ThePrompts['{0}']", key).AppendLine(";");
      //                                  js.Append(tabs).AppendFormat("var value = ThePrompts['DTMF_{0}']", syn.Tones).AppendLine(";");
									break;
								}

								default:
								{
									js.Append(tabs).AppendFormat("throw new Error('Unable to play synthesis of type {0}'", syn.SynthesisType.ToString()).AppendLine(";");
									break;
								}
							}
						}
						else
						if(definition is PromptBuilder)
						{
							js.Append(tabs).Append("var parts = this.Definitions[").Append(definitionName.ToJSString()).AppendLine("];");
							js.Append(tabs).AppendLine("var value = '';");
							js.AppendLine();
							js.Append(tabs).AppendLine("for(var i = 0; i < parts.length; ++i)");
							js.Append(tabs).Append('\t').AppendLine("value += parts[i](this);");
							js.AppendLine();
						}
						else
							throw new Exception("Unknown Definition Type");

						if
						(	definition.DataType == DataType.String
						||	definition.DataType == DataType.Number
						||	definition.DataType == DataType.Boolean
						||	definition.DataType == DataType.Date
						)
						{
							js.Append(tabs).AppendLine("if(Object.isNullUndefinedOrWhitespace(value))");
							js.Append(tabs).Append('\t').AppendLine("value = String.empty;");	//FIXME should this be "NULL"?
							js.Append(tabs).AppendLine("else");

							if(definition.DataType == DataType.String)
								js.Append(tabs).Append('\t').AppendLine("value = value.toString();");
							else
							if(definition.DataType == DataType.Number)
								js.Append(tabs).Append('\t').AppendLine("value = Number.parseFloat(value);");
							else
							if(definition.DataType == DataType.Boolean)
								js.Append(tabs).Append('\t').AppendLine("value = Boolean(value);");
							else
							if(definition.DataType == DataType.Date)
								js.Append(tabs).Append('\t').AppendLine("value = Date.fromString(value);");
						}

						js.Append(tabs).AppendLine("return value;");
					}

					js.FunctionFooter();
					return js;
				}
			);

			return this.CallMethod(methodName);
		}
		#endregion
		#region ResolveDefinition
		internal string ResolveDefinition(string definitionName)
		{
			var definition	= this.Definition(definitionName);

			if(definition is DefinitionList)
			{
				var dl			= definition as DefinitionList;
				var methodName	= $"Count_{definition.Name.ToUpper().ToJSVariable()}";

				AddHelperMethod
				(	methodName,
					() =>
					{
						var js		= new JS();
						var tabs	= "\t\t";

						js.FunctionHeader(methodName);
						js.Append(tabs).Append("return ").Append(GetDefinition(definitionName)).AppendLine(".list.length");
						js.FunctionFooter();
						return js;
					}
				);

				return CallMethod(methodName);
			}
			else
				return GetDefinition(definitionName);
		}
		#endregion
		#region SpeakAs
		internal string SpeakAs(string lookUpMethod, SpokenAs spokenAs, string customPath = null)
		{
			if(spokenAs == SpokenAs.Custom)
				return $"StdPrompts.Speak({lookUpMethod}, SpokenAs.{spokenAs.ToString()}, {customPath.ToJSString()})";
			else
				return $"StdPrompts.Speak({lookUpMethod}, SpokenAs.{spokenAs.ToString()})";
		}
		#endregion
		#region AddHelperMethod
		internal void AddHelperMethod(string methodName, Func<JS> method)
		{
			if(!this.HelperMethods.ContainsKey(methodName))
				this.HelperMethods.Add(methodName, method());
		}
		#endregion
		#region AddUniqueHelperMethod
		internal string AddUniqueHelperMethod(string methodName, Func<string, JS> method)
		{
			var name	= null as string;
			var count	= 0;

			do
			{
				name = $"{methodName}${count++}";
			}
			while(this.HelperMethods.ContainsKey(name));

			this.HelperMethods.Add(name, method(name));
			return name;
		}
		#endregion
		#region AddContentMethod
		internal		void		AddContentMethod(string methodName, Func<JS> method)
		{
			if(!this.ContentMethods.ContainsKey(methodName))
				this.ContentMethods.Add(methodName, method());
		}
		#endregion
		#region AddQuestion
		internal		void		AddQuestion(string label, string language, Question question)
		{
			if(!this.Questions.ContainsKey(label))
				this.Questions.Add(label, new Tuple<string, Question>(language, question));
		}
		#endregion
		#region AddQuestionMethod
		internal		void		AddQuestionMethod(string methodName, Func<JS> method)
		{
			if(!this.QuestionMethods.ContainsKey(methodName))
				this.QuestionMethods.Add(methodName, method());
		}
		#endregion
		#region AddSynthesizedPrompt
		internal void AddSynthesizedPrompt(string key, string value)
		{
			if(!this.SynthesizedPrompts.ContainsKey(key))
				this.SynthesizedPrompts.Add(key, value);
		}
		#endregion
		#region AddPrompt
		internal void AddPrompt(string binding, string promptText)
		{
			if(!this.Prompts.ContainsKey(binding))
				this.Prompts.Add(binding, promptText);
		}
		#endregion
		#region AddDynamicPrompt
		internal void AddDynamicPrompt(string method)
		{
			if(!this.DynamicPrompts.Contains(method))
				this.DynamicPrompts.Add(method);
		}
		#endregion
		#region AddReportableQuestion
		internal void AddReportableQuestion(Question question, string language)
		{
			switch (question.QuestionType)
			{
				case QuestionType.Normal:
				case QuestionType.OpenEnded:
				{
						string label = question.QuestionLabel.ToUpper();

					if (!this.ReportableQuestions.ContainsKey(label))
						this.ReportableQuestions.Add(label, Tuple.Create<string, Question>(language, question));

					break;
				}

				default:
					break;
			}
		}
		#endregion
		#region Definition
		internal Definition Definition(string definitionName)
		{
			var key	= definitionName.ToLower();

			return this.App.Definitions.ContainsKey(key) ? this.App.Definitions[key] : null;
		}
		#endregion
		#region CreateModuleMethod
		internal void CreateModuleMethod(string methodName, Dictionary<string, List<ModuleComponent>> moduleComponents, VoiceModule module, bool ignorePromptWarnings)
		{
			const int indent	= 1;
			var tabs			= new string('\t', indent);

			if(!this.ContentMethods.ContainsKey(methodName))
			{
				var	js = new JS();

				js.FunctionHeader(methodName);
				js.Append(tabs).Append('\t').AppendLine("switch(this.Language)");
				js.Append(tabs).Append('\t').AppendLine("{");
				foreach(var kvp in moduleComponents)
				{
					if(kvp.Value.Count > 0)
					{
						var voice = VoiceTalentDataAccess.Load(module.VoiceTalents[kvp.Key]);

						if(voice == null)
							throw new ArgumentNullException(string.Format("VoiceTalent[{0}]", kvp.Key), string.Format("Module '{0}' has undefined properties", module.Name));

						js.Append(tabs).Append('\t').Append('\t').Append("case ").Append(kvp.Key.ToJSString()).AppendLine(":");
						js.Append(tabs).Append('\t').Append('\t').AppendLine("{");
						js.Append(tabs).Append('\t').Append('\t').Append('\t').Append("TheApplication.SetVoiceTalent(").Append(voice.Name.ToUpper().ToJSString()).AppendLine(");");
						js.Append(tabs).Append('\t').Append('\t').Append('\t').Append("TheApplication.SetVoiceGender(").Append((voice.Gender == "Male" ? "M" : "F").ToJSString()).AppendLine(");");
						foreach (ModuleComponent mc in kvp.Value)
							js.Append(mc.ToJS(this, module, kvp.Key, indent + 3, ignorePromptWarnings));
						js.Append(tabs).Append('\t').Append('\t').Append('\t').AppendLine("break;");
						js.Append(tabs).Append('\t').Append('\t').AppendLine("}");
					}
				}
				js.Append(tabs).Append('\t').Append('\t').AppendFormat(@"default: throw new Error('Module ""{0}"" does not support language ""' + this.Language + '""');", module.Name).AppendLine();
				js.Append(tabs).Append('\t').AppendLine("}");
				js.FunctionFooter();

				this.ContentMethods.Add(methodName, js);
			}
		}
		#endregion
		#region CallMethod
		internal string CallMethod(string methodName)
		{
			return string.Format("this.{0}()", methodName.ToJSVariable());
		}
		#endregion
		#region WriteJSCodeFile
		private void WriteJSCodeFile(string directoryPath)
		{
			string		filePath	= Path.Combine(directoryPath, string.Format("{0}.js", App.Name));
			JS			js			= new JS();
			string		tabs		= "\t\t";

			#region Header
			js.Border();
			js.Comment("COPYRIGHT(c) 2004-{0:yyyy} Eliza Corporation.  All rights reserved", DateTime.Now);
			js.AppendLine("//                                                                    //");
			js.AppendLine("//                 !!! DO NOT MODIFY THIS FILE !!!                    //");
			js.AppendLine("//                 !!! DO NOT MODIFY THIS FILE !!!                    //");
			js.AppendLine("//                 !!! DO NOT MODIFY THIS FILE !!!                    //");
			js.AppendLine("//                 !!! DO NOT MODIFY THIS FILE !!!                    //");
			js.AppendLine("//                                                                    //");
			js.AppendFormat("//        Create overrides in the {0}_Overrides.js       //", this.App.Name).AppendLine();
			js.AppendLine("//                                                                    //");
			js.AppendLine("//           The ExampleInterface_Overrides is treated as             //");
			js.AppendFormat("//           partial class definition for {0}            //", this.App.Name).AppendLine();
			js.AppendLine("//                                                                    //");
			js.Border();

			js.AppendLine();
			js.Border();
			js.Comment();
			js.Comment("Application: {0}", App.Name);
			if(this.AppVersion != null)
				js.Comment("Version: {0}", this.AppVersion.VersionNumber);
			js.Comment("Generated by NOVA Designer");
			js.Comment("Date generated: {0:MM/dd/yyyy H:mm:ss zzz}", DateTime.Now);
			js.Comment();
			js.Border();
			#endregion

			#region Constructor
			js.AppendLine();
			js.Border();
			js.Comment("GENERATED CONSTRUCTOR");
			js.Border();

			js.AppendLine();
			js.FunctionHeader(ApplicationName());
			js.AppendLine();
			js.Append(tabs).AppendLine("this._INTERFACE();");
			js.AppendLine();
			js.Append(tabs).AssignThis("StarTransferModule", "null");
			js.Append(tabs).AssignThis("Language", this.App.DefaultLanguage.ToJSString());
			js.Append(tabs).AssignThis("Definitions");
			js.Append(tabs).AppendLine("{");

			bool	first	= true;
			foreach(Definition definition in this.App.Definitions.Values)
			{
				if(definition is RetrievableDefinition)
				{
					RetrievableDefinition	rd = definition as RetrievableDefinition;

					if(rd.RetrieveFrom == RetrieveFrom.Internal)
					{
						if(!first) js.AppendLine(",");
						js.Append(tabs).Append('\t').Property(definition.Name, rd.InternalValue.ToJSString());
						first = false;
					}
				}
				else
				if(definition is PromptBuilder)
				{
					if(!first) js.AppendLine(",");
					js.Append(tabs).Append('\t').Property(definition.Name, "[]");
					first = false;
				}
			}
			if(!first) js.AppendLine();
			js.Append(tabs).AppendLine("}");

			//Generate CheckDynamicPrompt calls per voice talent.
			VoiceTalent defaultVoice = null;
			foreach(string lc in App.VoiceTalents)
			{
				VoiceTalent voice = VoiceTalentDataAccess.Load(lc);
				if(voice == null)
					throw new ArgumentNullException($"VoiceTalent[{lc}]", "Application has undefined properties");

				if(voice.Language == this.App.DefaultLanguage)
					defaultVoice = voice;

				js.Append(tabs).AppendFormat("//Check prompts for {0} ({1})", voice.Name, voice.Gender).AppendLine();
				js.Append(tabs).Append("TheApplication.SetVoiceTalent('").Append(voice.Name.ToUpper()).AppendLine("');");
				js.Append(tabs).Append("TheApplication.SetVoiceGender('").Append(voice.Gender == "Male" ? "M" : "F").AppendLine("');");

				foreach(string speak in this.DynamicPrompts)
					js.Append(tabs).Append("TheApplication.CheckDynamicPrompt(this.").Append(speak).AppendLine("());");

				js.AppendLine();
			}

			//Set default voice for prompts
			js.Append(tabs).AppendLine("//Set Default Voice Talent");
			if (defaultVoice != null)
			{
				js.Append(tabs).Append("TheApplication.SetVoiceTalent('").Append(defaultVoice.Name.ToUpper()).AppendLine("');");
				js.Append(tabs).Append("TheApplication.SetVoiceGender('").Append(defaultVoice.Gender == "Male" ? "M" : "F").AppendLine("');");
			}

			//Prototype assignment doesn't work for workflow function because of dynamic loading.
			//So Workflow function needs to be assigned in constructor
			js.AppendLine();
			js.Append(tabs).AppendLine("//Workflow");
			js.Append(tabs).Assign("this.Workflow", ApplicationName("Workflow"));

			js.AppendLine();
			js.Append(tabs).AppendLine("//Answering Machine");
			js.Append(tabs).Append("if(typeof(").Append(ApplicationName("AnsweringMachine")).AppendLine(") === 'function')");
			js.Append(tabs).AppendLine("{");
			js.Append(tabs).Append('\t').Assign("this.AnsweringMachine", ApplicationName("AnsweringMachine"));
			js.Append(tabs).AppendLine("}");

			js.FunctionFooter().AppendLine();
			js.AppendLine();

			js.AppendLine();
			js.Assign(ApplicationPrototype("_INTERFACE"),			"INTERFACE");
			js.Assign(ApplicationPrototype("Name"),					this.App.Name.ToJSString());
			#endregion

			#region WORKFLOW
			js.AppendLine();
			js.Border();
			js.Comment("GENERATED WORKFLOW");
			js.Border();
			js.AppendLine();
			js.FunctionComment("Workflow");
			js.Append(this.Workflow.ToString());
			#endregion
			#region CONTENT METHODS
			js.AppendLine();
			js.Border();
			js.Comment("GENERATED CONTENT METHODS");
			js.Border();
			foreach(KeyValuePair<string, JS> kvp in this.ContentMethods)
			{
				js.AppendLine();
				js.FunctionComment(kvp.Key);
				js.Assign(this.ApplicationPrototype(kvp.Key), kvp.Value.ToString());
			}
			#endregion
			#region QUESTION METHODS
			js.AppendLine();
			js.Border();
			js.Comment("GENERATED QUESTION METHODS");
			js.Border();
			foreach(KeyValuePair<string, JS> kvp in this.QuestionMethods)
			{
				js.AppendLine();
				js.FunctionComment(kvp.Key);
				js.Assign(this.ApplicationPrototype(kvp.Key), kvp.Value.ToString());
			}
			#endregion
			#region DATA LOOKUP METHODS
			js.AppendLine();
			js.Border();
			js.Comment("GENERATED DATA LOOKUP METHODS");
			js.Border();
			foreach(var key in this.HelperMethods.Keys.OrderBy((k) => k.ToLower()))
			{
				js.AppendLine();
				js.FunctionComment(key);
				js.Assign(this.ApplicationPrototype(key), this.HelperMethods[key].ToString());
			}
			#endregion

			//Write files
			File.WriteAllText(filePath, js.ToString());
		}
		#endregion
		#region WritePromptFile
		private void WritePromptFile(string directoryPath)
		{
			string filePath = Path.Combine(directoryPath, string.Format("Prompts.js", this.App.Name));

			JS		js		= new JS();

			js.Border();
			js.Comment("COPYRIGHT(c) 2004-{0:yyyy} Eliza Corporation.  All rights reserved", DateTime.Now);
			js.Border();
			js.AppendLine();
			js.AppendLine("//");
			js.AppendLine("//\tPrompt pool object");
			js.AppendLine("//");
			js.AppendLine();
			js.AppendLine("ThePrompts = new PROMPT_POOL();");
			js.AppendLine();
			js.AppendLine();

			foreach(KeyValuePair<string, string> kvp in this.Prompts)
			{
				js.Assign(string.Format("ThePrompts[{0}]", kvp.Key.ToJSString()), string.Format("{{{0}}} {1}", kvp.Key, Regex.Replace(kvp.Value, @"[^ A-Za-z0-9,;.!?\-:/()\']", string.Empty)).ToJSString());
			}

			foreach(KeyValuePair<string, string> kvp in this.SynthesizedPrompts)
			{
				js.Assign( string.Format("ThePrompts[{0}]", kvp.Key.ToJSString()), kvp.Value.ToJSString());
                //js.Assign( string.Format("ThePrompts[{0}]", kvp.Value.ToJSString()), string.Format("{{{0}}} {1}", kvp.Key, kvp.Value).ToJSString());
			}


			File.WriteAllText(filePath, js.ToString());
		}
		#endregion
		#region WriteWavFiles
		private List<string> WriteWavFiles(string directoryPath, bool continueIfMissingPrompts)
		{
			List<string> errors = new List<string>();
			foreach (KeyValuePair<string, string> kvp in this.Prompts)
			{
				try
				{
					string fullname = Path.Combine(directoryPath, kvp.Key.Replace("/", @"\") + ".wav");
					string localDirPath = Path.GetDirectoryName(fullname);
					if (Directory.Exists(localDirPath) == false)
						Directory.CreateDirectory(localDirPath);

					AudioPrompt		ap	= AudioPromptDataAccess.Load(kvp.Key);
					StringBuilder	sb	= new StringBuilder();

					sb.Append(fullname);
					AudioPromptS3Storage.DownloadToFile(ap, sb.ToString());
				}
				catch(Exception Ex)
				{
					string s = Ex.Message;

					string message = String.Format("An error occurred trying to download WAV file for prompt: '{0}'", kvp.Value);
					errors.Add(message);

					if (continueIfMissingPrompts == false)
						throw new Exception(message, Ex);
				}
			}

			return errors;
		}
		#endregion
		#region WriteGrammarFile
		private void WriteGrammarFile(string directoryPath)
		{
			string filePath = Path.Combine(directoryPath, "Language");
			if (Directory.Exists(filePath) == false)
				Directory.CreateDirectory(filePath);

			filePath = Path.Combine(filePath, "app.cls");
			List<string>	grammars	= new List<string>();
			StringBuilder	sb			= new StringBuilder();

			//Write Grammar header

			sb.AppendLine("ROOT {");
			sb.AppendLine("\tROOT.AMD,");
			sb.AppendLine("\tROOT.OBD,");
			sb.AppendLine("\tROOT.IBD,");
			sb.AppendLine("\tROOT.SP,");
			sb.AppendLine("");
			sb.AppendLine("\tContinue,");
			sb.AppendLine("\tContinue_PM,");
			sb.AppendLine("\tAGENT_DTMF,");
			sb.AppendLine("\tPressedStar,");
			sb.AppendLine("\tPressedAnythingButStar,");
			sb.AppendLine("\tSPEECH,");

			sb.AppendLine("!\tVerification grammars ");
			sb.AppendLine("\tMONTH.DOB,");
			sb.AppendLine("\tDAY.DOB,");
			sb.AppendLine("\tYEAR.DOB,");
			sb.AppendLine("\tMONTH_DTMF.DOB,");
			sb.AppendLine("\tDAY_DTMF.DOB,");
			sb.AppendLine("\tYEAR_DTMF.DOB,");
			sb.AppendLine("\tZIP.DOB,");
			sb.AppendLine("\tZIP_DTMF.DOB,");

			sb.AppendLine("!\tApplication Specific grammars	");


			foreach(Tuple<string, Question> q in this.Questions.Values)
			{
				string	qg = q.Item2.QuestionPrompt.Grammar;

				if(qg == "DYNAMIC_GRAMMAR")
					sb.AppendLine(string.Format("!\t{0},\t{1}", qg, q.Item2.QuestionLabel));
				else
				if(qg == "NO_GRAMMAR_MATCH" || string.IsNullOrEmpty(qg))
					sb.AppendLine(string.Format("!\t{0},\t{1}", qg, q.Item2.QuestionLabel));
				else
				if(!grammars.Contains(qg))
				{
					//New grammar
					grammars.Add(qg);
					sb.AppendLine(string.Format("\t{0},", qg));
				}

				switch(q.Item2.QuestionType)
				{
					case QuestionType.Normal:
					{
						if (q.Item2.PardonMe.Grammar == "DYNAMIC_GRAMMAR")
							sb.AppendLine(string.Format("!\t{0},\t{1}", q.Item2.PardonMe.Grammar, q.Item2.QuestionLabel));
						else
						if (q.Item2.PardonMe.Grammar == "NO_GRAMMAR_MATCH" || string.IsNullOrEmpty(q.Item2.PardonMe.Grammar))
							sb.AppendLine(string.Format("!\t{0},\t{1} Pardon Me", q.Item2.PardonMe.Grammar, q.Item2.QuestionLabel));
						else
						if (!grammars.Contains(q.Item2.PardonMe.Grammar))
						{
							grammars.Add(q.Item2.PardonMe.Grammar);
							sb.AppendLine(string.Format("\t{0},", q.Item2.PardonMe.Grammar));
						}
						break;
					}
				}
			}
			sb.AppendLine("}");

			File.WriteAllText(filePath, sb.ToString());
		}
		#endregion
		#region WriteAnalyticsConfiguration
		private void WriteAnalyticsConfiguration(string directoryPath)
		{
			string filePath = Path.Combine(directoryPath, string.Format("{0}_NovaQuestions.json", this.App.Name));

			using (FileStream fileStream = new FileStream(filePath, FileMode.Create))
			{
				fileStream.Seek(0, SeekOrigin.Begin);
				ReportableQuestions reportableQuestions = new ReportableQuestions();
				DataContractJsonSerializer serializer = new DataContractJsonSerializer(typeof(ReportableQuestions));
				Dictionary<string, int> nextSequenceNumber = new Dictionary<string, int>();

				foreach (Tuple<string, Question> q in this.ReportableQuestions.Values)
				{
					if (nextSequenceNumber.ContainsKey(q.Item1) == false)
						nextSequenceNumber.Add(q.Item1, 1);

					StringBuilder semantics = new StringBuilder();

					switch(q.Item2.QuestionType)
					{
						case QuestionType.Normal:
						{
							for (int i = 0; i < q.Item2.Semantics.Count; i++)
							{
								semantics.Append(q.Item2.Semantics[i]);
								if (i != q.Item2.Semantics.Count - 1)
									semantics.Append("|");
							}
							break;
						}
					}

					string questionText = Regex.Replace(q.Item2.QuestionPrompt.Text, @"\u00A0", " ");
					questionText = Encoding.ASCII.GetString(Encoding.Convert(Encoding.UTF8, Encoding.GetEncoding(Encoding.ASCII.EncodingName, new EncoderReplacementFallback(string.Empty), new DecoderExceptionFallback()), Encoding.UTF8.GetBytes(questionText)));
					string displayText = Regex.Replace(q.Item2.DisplayText, @"\u00A0", " ");
					displayText = Encoding.ASCII.GetString(Encoding.Convert(Encoding.UTF8, Encoding.GetEncoding(Encoding.ASCII.EncodingName, new EncoderReplacementFallback(string.Empty), new DecoderExceptionFallback()), Encoding.UTF8.GetBytes(displayText)));

					reportableQuestions.Questions.Add(new ReportableQuestion(q.Item2.QuestionLabel, questionText, displayText, nextSequenceNumber[q.Item1]++, q.Item2.QuestionType == QuestionType.OpenEnded, semantics.ToString()));
				}
				serializer.WriteObject(fileStream, reportableQuestions);
				fileStream.Flush(); // dont think i need to do this. think close called by end of using will do it. Look this up JC
			}
		}
		#endregion
		#region GetSemanticCategory
		internal string GetSemanticCategory(Question question, string language)
		{
			return "default";
		}
		#endregion
		#region ApplicationName
		internal string ApplicationName(string methodBaseName = null)
		{
			if(string.IsNullOrWhiteSpace(methodBaseName))
			{
				//For constructor method
				return App.Name.ToJSVariable();
			}

			return App.Name.ToJSVariable() + "_" + methodBaseName;
		}
		#endregion
		#region ApplicationPrototype
		internal string	ApplicationPrototype(string name)
		{
			return this.ApplicationName() + ".prototype." + name;
		}
		#endregion
		#region GrammarName
		internal string GrammarName(PromptList prompts)
		{
			if(prompts.Grammar == null)
				return "null";
			else
				return prompts.Grammar.ToJSString();
		}
		#endregion
	}
}
