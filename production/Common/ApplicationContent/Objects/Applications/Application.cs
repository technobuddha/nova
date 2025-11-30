using System;
using System.Collections.Generic;
using System.Linq;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[EntitySourceMaker(typeof(ApplicationEntitySourceMaker))]
	[DifferenceDetector]
//NOTE: No SimilarityDetector at this level because there is nothing which to compare
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class Application: IEquatable<Application>
	{
		#region Constructor
		public Application()
			: this(null)
		{
		}
		public Application(IModuleResolver moduleResolver = null)
			:this(null, null, moduleResolver)
		{
		}

		public Application(string applicationName, string applicationDescription, IModuleResolver moduleResolver)
		{
			this.ApplicationId						= null;

			this.Name								= applicationName;
			this.Description						= applicationDescription;

			this.PopulationType						= ApplicationPopulationType.UNKNOWN;
			this.Definitions						= new Dictionary<string, Definition>();

			this.Languages							= new List<string>();
			this.Labels								= new Dictionary<string, Guid>();

			this.ReleaseStateId = 0;
			ModuleResolver = moduleResolver;


		}
		#endregion

		#region Properties
		[DifferenceDetector]
		[JsonProperty]
		public	string											Name										{ get; set; }

		[System.ComponentModel.DataAnnotations.Key]
		[JsonProperty]
		public	int?											ApplicationId								{ get; set; }

		[JsonProperty]
		public	int?											ProgramId									{ get; set; }

		[DifferenceDetector(typeof(FreeFormStringDifferenceDetector))]
		[JsonProperty]
		public	string											Description									{ get; set; }

		public IModuleResolver ModuleResolver { get; set; }
		/// <summary>
		/// When the entity was created. In UTC.
		/// </summary>
		[JsonProperty]
		[JsonConverter(typeof(IsoDateTimeWithNullConverter))]
		public DateTime											Created										{ get; set; }

		/// <summary>
		/// The user that created this entity.
		/// </summary>
		[JsonProperty]
		public string											CreatedUser									{ get; set; }

		/// <summary>
		/// When the entity was last modified. In UTC.
		/// </summary>
		[JsonProperty]
		[JsonConverter(typeof(IsoDateTimeWithNullConverter))]
		public DateTime											LastModified								{ get; set; }

		/// <summary>
		/// The user that last modified this entity.
		/// </summary>
		[JsonProperty]
		public string											LastModifiedUser							{ get; set; }

		[DifferenceDetector]
		[JsonProperty]
		public	ApplicationPopulationType						PopulationType								{ get; set; }

		//!!!PENDING: DIfferenceDetector for this
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public Dictionary<string, Definition>					Definitions									{ get; set; }

		[DifferenceDetector(typeof(EnumerableOfTDifferenceDetector<string>))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	List<string>									Languages									{ get; set; }

		[DifferenceDetector]
		[JsonProperty]
		public	string											DefaultLanguage								{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, Guid>						Labels										{ get; set; }

		[JsonProperty]
		public	bool											IsRandom									{ get; set; }

		[JsonIgnore]
		public	abstract string									ModuleType									{ get; }

		[JsonIgnore]
		public	abstract string									ApplicationType								{ get; }

		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonIgnore]
		public	virtual IList<IModuleReference>					AllModules									{ get { return new List<IModuleReference>(); } }

		[DifferenceDetector]
		[JsonProperty]
		public int ReleaseStateId { get; set; }


		#endregion

		#region Methods
		public Definition SetDefinition(Definition definition)
		{
			var key = definition.Name.ToLowerInvariant();
			if(this.Definitions.ContainsKey(key))
				this.Definitions[key] = definition;
			else
				this.Definitions.Add(key, definition);
			return definition;
		}

		public virtual void Resolve(IModuleResolver moduleResolver)
		{
			foreach (IModuleReference mr in AllModules)
			{
				mr.Resolver = moduleResolver;
				mr.Resolve();
			}
		}

		/// <summary>
		/// When deleting a module, this is notified to clean up
		/// its lists. It does not attempt to save the data.
		/// </summary>
		/// <param name="moduleId"></param>
		/// <returns>When true, the module was found and deleted. Save should happen.
		/// When false, no change.</returns>
		public virtual bool ModuleDeleted(int moduleId)
		{
			return false;
		}

		public void Visit
		(
			Action<Definition>											definition	= null,
			Action<IModuleReference>									reference	= null,
			Action<Module>												module		= null
		)
		{
			if(definition != null)
			{
				foreach(Definition d in new List<Definition>(this.Definitions.Values))
				{
					definition.Invoke(d);
				}
			}

			if(reference != null)
			{
				foreach(IModuleReference mr in this.AllModules)
				{
					reference.Invoke(mr);
				}
			}

			if(module != null)
			{
				foreach(IModuleReference mr in this.AllModules)
				{
					module.Invoke(mr.Module);
				}
			}
		}

		public void RebuildLabelsAndDefinitions()
		{
			Application	application	= this;

			foreach(KeyValuePair<string, Definition> kvp in application.Definitions.ToArray())
			{
				if(kvp.Value is Variable && (kvp.Value as Variable).RetrieveFrom == RetrieveFrom.Question)
					application.Definitions.Remove(kvp.Key);
			}
			application.Labels.Clear();

			application.Visit
			(	module:	(Module module) =>
				{	if(module != null)
					{
						module.Visit
					(	component:	(string language, ModuleComponent component) =>
						{
							if(component is Question)
							{
								Question	question	= component as Question;
								string		label		= question.QuestionLabel;
								string		baseLabel	= label;
								int			count		 = 1;

								if(question.QuestionType == QuestionType.Normal || question.QuestionType == QuestionType.OpenEnded)
								{
									if(string.IsNullOrWhiteSpace(label))
										label = baseLabel = "Q";

									while(application.Labels.ContainsKey(label))
										label	= baseLabel	+ (++count).ToString();

									question.QuestionLabel	= label;
									application.Labels.Add(label, component.ID);
								}

								if(question.QuestionType == QuestionType.Normal)
								{
									List<string>	semantics	= question.OperativeSemantics();

									application.SetDefinition(new Variable("Question " + label, semantics, RetrieveFrom.Question, language, true));
								}
							}
							else
							if(component is Transfer)
							{
								Transfer	transfer	= component as Transfer;
								string		label		= transfer.TransferLabel;
								string		baseLabel	= label;
								int			count		= 1;

								if(string.IsNullOrWhiteSpace(label))
									label	= baseLabel = "T";

								while(application.Labels.ContainsKey(label))
									label	= baseLabel		+ (++count).ToString();

								transfer.TransferLabel = label;
								application.Labels.Add(label, component.ID);
							}
						}
					);
				}
				}
			);
		}
		#endregion

		#region Static Methods
		public static Dictionary<string, Definition> GetStandardDefinitions(string applicationType)
		{
			Dictionary<string, Definition>	items = new Dictionary<string, Definition>();

			items.Add
			(	"user euserid",
				new Parameter
				(	"User EUserId",
					SpokenAs.AlphaDigits,
					RetrieveFrom.User,
					true,
					15,
					DataType.String
				)
			);
			items.Add
			(	"user membernumber",
				new Parameter
				(	"User MemberNumber",
					SpokenAs.AlphaDigits,
					RetrieveFrom.User,
					true,
					15,
					DataType.String
				)
			);
			items.Add
			(	"user firstname",
				new Parameter
				(	"User FirstName",
					SpokenAs.FirstName,
					RetrieveFrom.User,
					true,
					30,
					DataType.String
				)
			);
			items.Add
			(	"user lastname",
				new Parameter
				(	"User LastName",
					SpokenAs.LastName,
					RetrieveFrom.User,
					true,
					30,
					DataType.String
				)
			);
			items.Add
			(	"user dateofbirth",
				new Parameter
				(	"User DateOfBirth",
					SpokenAs.Date,
					RetrieveFrom.User,
					true,
					10,
					DataType.String
				)
			);
			items.Add
			(	"user age",
				new Parameter
				(	"User Age",
					SpokenAs.Number,
					RetrieveFrom.User,
					true,
					3,
					DataType.Number
				)
			);
			items.Add
			(	"user phonenumber",
				new Parameter
				(	"User PhoneNumber",
					SpokenAs.Phone,
					RetrieveFrom.User,
					true,
					14,
					DataType.String
				)
			);
			items.Add
			(	"user streetaddress1",
				new Parameter
				(	"User StreetAddress1",
					SpokenAs.Address,
					RetrieveFrom.User,
					true,
					40,
					DataType.String
				)
			);
			items.Add
			(	"user streetaddress2",
				new Parameter
				(	"User StreetAddress2",
					SpokenAs.Address,
					RetrieveFrom.User,
					true,
					40,
					DataType.String
				)
			);
			items.Add
			(	"user city",
				new Parameter
				(	"User City",
					SpokenAs.Address,
					RetrieveFrom.User,
					true,
					25,
					DataType.String
				)
			);
			items.Add
			(	"user state",
				new Parameter
				(	"User State",
					SpokenAs.Address,
					RetrieveFrom.User,
					true,
					2,
					DataType.String
				)
			);
			items.Add
			(	"user zipcode",
				new Parameter
				(	"User ZipCode",
					SpokenAs.Digits,
					RetrieveFrom.User,
					true,
					5,
					DataType.String
				)
			);
			items.Add
			(	"user country",
				new Parameter
				(	"User Country",
					SpokenAs.Address,
					RetrieveFrom.User,
					true,
					2,
					DataType.String
				)
			);
			items.Add
			(	"user timeshift",
				new Parameter
				(	"User TimeShift",
					SpokenAs.Number,
					RetrieveFrom.User,
					true,
					4,
					DataType.Number
				)
			);
			items.Add
			(	"user gmttimeshift",
				new Parameter
				(	"User GmtTimeshift",
					SpokenAs.Number,
					RetrieveFrom.User,
					true,
					4,
					DataType.Number
				)
			);

			items.Add
			(	"user lineofbusiness",
				new Variable
				(	"User LineOfBusiness",
					new List<string> (),
					RetrieveFrom.User,
					null
				)
			);
			items.Add
			(	"user phonetype",
				new Variable
				(	"User PhoneType",
					new List<string> { "Mobile", "Landline" },
					RetrieveFrom.User,
					null,
					true
				)
			);
			items.Add
			(	"user gender",
				new Variable
				(	"User Gender",
					new List<string> { "M", "F" },
					RetrieveFrom.User,
					null,
					true
				)
			);
			items.Add
			(	"user isproxy",
				new Variable
				(	"User IsProxy",
					new List<string> { "FALSE", "TRUE" },
					RetrieveFrom.User,
					null,
					true
				)
			);
			items.Add
			(	"user isidentified",
				new Variable
				(	"User IsIdentified",
					new List<string> { "TRUE", "FALSE" },
					RetrieveFrom.User,
					null,
					true
				)
			);

			items.Add
			(	"system date",
				new Parameter
				(	"System Date",
					SpokenAs.Date,
					RetrieveFrom.System,
					true,
					19,
					DataType.Date
				)
			);
			items.Add
			(	"system timeofday",
				new Variable
				(	"System TimeOfDay",
					new List<string> { "AM", "PM" },
					RetrieveFrom.System,
					null,
					true
				)
			);

			if(applicationType == "speechApplication")
			{
				items.Add
				(	"system calltype",
					new Variable
					(	"System CallType",
						new List<string> { "Outbound", "Inbound" },
						RetrieveFrom.System,
						null,
						true
					)
				);
				items.Add
				(	"system matchingrecordsfound",
					new Parameter
					(	"System MatchingRecordsFound",
						SpokenAs.Number,
						RetrieveFrom.System,
						true,
						3,
						DataType.Number
					)
				);
				items.Add
				(	"system inboundnumber",
					new Parameter
					(	"System InboundNumber",
						SpokenAs.Phone,
						RetrieveFrom.System,
						true,
						14,
						DataType.Number
					)
				);
				items.Add
				(	"user messagecount",
					new Parameter
					(	"User MessageCount",
						SpokenAs.Number,
						RetrieveFrom.User,
						true,
						3,
						DataType.Number
					)
				);
			}

			items.Add
			(	"gender",
				new Alternation
				(	"Gender",
					"User Gender",
					new Dictionary<string, string> { { "M", "Male" }, { "F", "Female" } }
				)
			);
			items.Add
			(	"greeting",
				new Alternation
				(	"Greeting",
					"User LineOfBusiness",
					new Dictionary<string, string>()
				)
			);

			items.Add
			(	"he/she",
				new Alternation
				(	"he/she",
					"User Gender",
					new Dictionary<string, string> { { "M", "he" }, { "F", "she" } }
				)
			);
			items.Add
			(	"him/her",
				new Alternation
				(	"him/her",
					"User Gender",
					new Dictionary<string, string> { { "M", "him" }, { "F", "her" } }
				)
			);
			items.Add
			(	"his/hers",
				new Alternation
				(	"his/hers",
					"User Gender",
					new Dictionary<string, string> { { "M", "his" }, { "F", "hers" } }
				)
			);
			items.Add
			(	"his/her",
				new Alternation
				(	"his/her",
					"User Gender",
					new Dictionary<string, string> { { "M", "his" }, { "F", "her" } }
				)
			);
			items.Add
			(	"he's/she's",
				new Alternation
				(	"he's/she's",
					"User Gender",
					new Dictionary<string, string> { { "M",	 "he's" }, { "F", "she's" } }
				)
			);

			items.Add
			(	"timeofday",
				new Alternation
				(	"TimeOfDay",
					"System TimeOfDay",
					new Dictionary<string, string> { { "AM", "day" }, { "PM", "evening" } }
				)
			);
			items.Add
			(	"day/evening",
				new Alternation
				(	"day/evening",
					"System TimeOfDay",
					new Dictionary<string, string> { { "AM", "day" }, { "PM", "evening" } }
				)
			);

			return items;
		}
		#endregion

		/// <summary>
		/// Builds a list of all Definition Names found in this module.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public virtual void ScanDefinitions(UniqueDefinitionNames foundNames)
		{
			
		}

		#region IEquatable
		public virtual bool Equals(Application other)
		{
			return	(other != null																														) &&
					(this.GetType() == other.GetType()																									) &&
					(this.Name					== null ? other.Name					== null :this.Name.Equals(other.Name)							) &&
					(this.Description			== null ? other.Description				== null :this.Description.Equals(other.Description)				) &&
					(this.PopulationType.Equals(other.PopulationType)																					) &&
					(this.Definitions			== null ? other.Definitions				== null :this.Definitions.EqualsDictionary(other.Definitions)	);
		}
		#endregion
	}
}
