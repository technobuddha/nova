using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Conditions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class ModuleSearchResults
	{
		[JsonProperty]
		public string	Directory						{ get; set; }

		[JsonProperty]
		public int?		CustomerID						{ get; set; }

		[JsonProperty]
		public string	CustomerName					{ get; set; }

		[JsonProperty]
		public int		ProgramID						{ get; set; }

		[JsonProperty]
		public string	ProgramName						{ get; set; }

		[JsonProperty]
		public int		ApplicationID					{ get; set; }

		[JsonProperty]
		public string	ApplicationName					{ get; set; }

		[JsonProperty]
		public int		ModuleID						{ get; set; }

		[JsonProperty]
		public string	ModuleName						{ get; set; }

		public string	ModuleJSON						{ get; set; }

		public string	ApplicationJSON					{ get; set; }

		private Application		application;
		private Module			module;

		public void SetModuleJSON(string moduleJSON)
		{
			ModuleJSON = moduleJSON;
		}

		public void SetApplicationJSON(string applicationJSON)
		{
			ApplicationJSON = applicationJSON;
		}
		public bool Test(Condition criteria)
		{
			application	= BasicSerializer.DeserializeFromJson<Application>(this.ApplicationJSON);
			module		= BasicSerializer.DeserializeFromJson<Module>(this.ModuleJSON);

			return Eval(criteria);
		}

		private bool Eval(Condition criteria)
		{
			if(criteria is ConditionExpression)
				return EvalExpression(criteria as ConditionExpression);
			else
			if(criteria is ConditionGroup)
				return EvalGroup(criteria as ConditionGroup);
			else
				throw new Exception("Unknown Condition type");
		}

		private bool EvalGroup(ConditionGroup group)
		{
			if(group.ConditionConjunction == ConditionConjunction.AND)
			{
				for(int i = 0; i < group.Conditions.Count; ++i)
				{
					if(!Eval(group.Conditions[i]))
						return false;
				}

				return true;
			}
			else
			{
				for(int i = 0; i < group.Conditions.Count; ++i)
				{
					if(Eval(group.Conditions[i]))
						return true;
				}

				return false;
			}
		}

		private bool EvalExpression(ConditionExpression expr)
		{
			if(expr.ConditionVariable == "Directory")
			{
				if (this.Directory == null)
					return false;

				string	value	= this.Directory.ToLower().Trim();

				switch(expr.ConditionOperator)
				{
					case ConditionOperator.IS:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							string	test	= expr.ConditionValues[i].ToLower().Trim();

							if(value == test || (value.StartsWith(test) && value[test.Length] == '/'))
								return true;
						}
						return false;
					}

					case ConditionOperator.ISNOT:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							string	test	= expr.ConditionValues[i].ToLower().Trim();

							if(value != test && (!value.StartsWith(test) || value[test.Length] != '/'))
								return true;
						}
						return false;
					}

					default:
						return false;
				}
			}
			else
			if(expr.ConditionVariable == "Customer Name")
			{
				if (this.CustomerName == null)
					return false;
				switch(expr.ConditionOperator)
				{
					case ConditionOperator.IS:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							if(this.CustomerName.ToLower().Trim() == expr.ConditionValues[i].ToLower().Trim())
								return true;
						}
						return false;
					}

					case ConditionOperator.ISNOT:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							if(this.CustomerName.ToLower().Trim() != expr.ConditionValues[i].ToLower().Trim())
								return true;
						}
						return false;
					}

					default:
						return false;
				}
			}
			else
			if(expr.ConditionVariable == "Program Name")
			{
				if (this.ProgramName == null)
					return false;
				switch(expr.ConditionOperator)
				{
					case ConditionOperator.IS:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							if(this.ProgramName.ToLower().Trim() == expr.ConditionValues[i].ToLower().Trim())
								return true;
						}
						return false;
					}

					case ConditionOperator.ISNOT:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							if(this.ProgramName.ToLower().Trim() != expr.ConditionValues[i].ToLower().Trim())
								return true;
						}
						return false;
					}

					default:
						return true;
				}
			}
			else
			if(expr.ConditionVariable == "Application Name")
			{
				if (this.ApplicationName == null)
					return false;
				switch(expr.ConditionOperator)
				{
					case ConditionOperator.IS:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							if(this.ApplicationName.ToLower().Trim() == expr.ConditionValues[i].ToLower().Trim())
								return true;
						}
						return false;
					}

					case ConditionOperator.ISNOT:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							if(this.ApplicationName.ToLower().Trim() != expr.ConditionValues[i].ToLower().Trim())
								return true;
						}
						return false;
					}

					default:
						return false;
				}
			}
			else
			if(expr.ConditionVariable == "Module Name")
			{
				if (this.ModuleName == null)
					return false;
				switch(expr.ConditionOperator)
				{
					case ConditionOperator.IS:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							if(this.ModuleName.ToLower().Trim() == expr.ConditionValues[i].ToLower().Trim())
								return true;
						}
						return false;
					}

					case ConditionOperator.ISNOT:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							if(this.ModuleName.ToLower().Trim() != expr.ConditionValues[i].ToLower().Trim())
								return true;
						}
						return false;
					}

					default:
						return false;
				}
			}
			else
			if(expr.ConditionVariable == "Voice Talent")
			{
				if(module is VoiceModule)
				{
					VoiceModule	vm = module as VoiceModule;

					switch(expr.ConditionOperator)
					{
						case ConditionOperator.IS:
						{
							for(int i = 0; i < expr.ConditionValues.Count; ++i)
							{
								foreach(string vt in vm.VoiceTalents.Values)
								{
									if((vt != null) && vt.ToLower().Trim() == expr.ConditionValues[i].ToLower().Trim())
										return true;
								}
							}
							return false;
						}

						case ConditionOperator.ISNOT:
						{
							for(int i = 0; i < expr.ConditionValues.Count; ++i)
							{
								foreach(string vt in vm.VoiceTalents.Values)
								{
									if((vt != null) && vt.ToLower().Trim() == expr.ConditionValues[i].ToLower().Trim())
										return false;
								}
							}
							return true;
						}

						default:
							return false;
					}
				}
				else
					return false;
			}
			else
			if(expr.ConditionVariable == "Channel")
			{
				switch(expr.ConditionOperator)
				{
					case ConditionOperator.IS:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							switch(expr.ConditionValues[i])
							{
								case "Speech":
								{
									if(module is VoiceModule)
										return true;
									break;
								}

								case "SMS":
								{
									if(module is SmsModule)
										return true;
									break;
								}

								case "Email":
								{
									if(module is EmailModule)
										return true;
									break;
								}

								default:
									throw new Exception(string.Format("Unrecognized Modality '{0}'", expr.ConditionValues[i]));
							}
						}
						return false;
					}

					case ConditionOperator.ISNOT:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							switch(expr.ConditionValues[i])
							{
								case "Speech":
								{
									if(module is VoiceModule)
										return false;
									break;
								}

								case "SMS":
								{
									if(module is SmsModule)
										return false;
									break;
								}

								case "Email":
								{
									if(module is EmailModule)
										return false;
									break;
								}

								default:
									throw new Exception(string.Format("Unrecognized Modality '{0}'", expr.ConditionValues[i]));
							}
						}
						return true;
					}

					default:
						return false;
				}
			}
			else
			if(expr.ConditionVariable.StartsWith("Tag "))
			{
				string	tagName	= expr.ConditionVariable.Substring(4);

				switch(expr.ConditionOperator)
				{
					case ConditionOperator.IS:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							foreach(string tag in module.ModuleTags.Keys)
							{
								if(tag.ToLower().Trim() == tagName.ToLower().Trim() && module.ModuleTags[tag].ToLower().Trim() == expr.ConditionValues[i].ToLower().Trim())
									return true;
							}
						}
						return false;
					}

					case ConditionOperator.ISNOT:
					{
						for(int i = 0; i < expr.ConditionValues.Count; ++i)
						{
							foreach(string tag in module.ModuleTags.Keys)
							{
								if(tag.ToLower().Trim() == tagName.ToLower().Trim() && module.ModuleTags[tag].ToLower().Trim() == expr.ConditionValues[i].ToLower().Trim())
									return false;
							}
						}
						return true;
					}

					default:
						return false;
				}
			}
			else
			if(expr.ConditionVariable == "Phrase")
			{
				bool	found	= false;

				module.Visit
				(	component:	(string lang, ModuleComponent component)=>
					{	component.Visit
						(	promptList:	(PromptList pl)=>
							{	foreach(string p in pl.PermutedText(application.Definitions))
								{
									for(int i = 0; i < expr.ConditionValues.Count; ++i)
									{
										if(p.ToLower().SuperTrim().Contains(expr.ConditionValues[i].ToLower().SuperTrim()))
											found	= true;
									}
								}
							}
						);
					}
				);

				return found;
			}
			else
			if(expr.ConditionVariable == "Phrase (Bound)")
			{
				bool	found	= false;

				module.Visit
				(	component:	(string lang, ModuleComponent component)=>
					{	component.Visit
						(	promptList:	(PromptList pl)=>
							{	if(pl.IsMarked)
								{
									foreach(string p in pl.PermutedBoundText(application.Definitions))
									{
										for(int i = 0; i < expr.ConditionValues.Count; ++i)
										{
											if(p.ToLower().SuperTrim().Contains(expr.ConditionValues[i].ToLower().SuperTrim()))
												found	= true;
										}
									}
								}
							}
						);
					}
				);

				return found;
			}
			else
				throw new Exception(string.Format("Unknown criteria variable '{0}'", expr.ConditionVariable));
		}
	}
}
