using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	/// <summary>
	/// A class to resolve the values of definitions within an application.
	/// </summary>
	public class DefinitionResolver: IDisposable
	{
		#region Constructors
		public		DefinitionResolver
		(	Application					application,
			IDictionary<string, string> userData		= null,
			IDictionary<string, string> systemData		= null,
			IDictionary<string, string> internalData	= null,
			IDictionary<string, string>	questionData	= null
		):	this(application, application.DefaultLanguage, userData, systemData, internalData, questionData)
		{
		}

		public		DefinitionResolver
		(	Application					application,
			string						languageCode,
			IDictionary<string, string> userData		= null,
			IDictionary<string, string> systemData		= null,
			IDictionary<string, string> internalData	= null,
			IDictionary<string, string>	questionData	= null
		)
		{
			if(application == null)	throw new ArgumentNullException(nameof(application));

			this.Application	= application;
			this.SetLanguage(languageCode);

			/*
			 * Definitions are initally assigned a value from up to four dictionaries of data.  These dictionaries are assicioated with
			 * USER, SYSTEM, INTERNAL and QUESTION data.  First a definition will attempt to resolve it's value from the dictionay associated
			 * with its RetreiveFrom value.  If a value is not found there, then USER, SYSTEM, INTERNAL and QUESTION dictionaries are searched
			 * in that order.   Finally, if no value is supplied for an INTERNAL definition, then we use the InternalValue of that definition
			 */

			foreach(var definition in this.Application.Definitions.Values)
			{
				if(definition is RetrievableDefinition)
				{
					var rd	= definition as RetrievableDefinition;

					if(!this.Values.ContainsKey(definition.Name))
					{
						switch(rd.RetrieveFrom)
						{
							case RetrieveFrom.User:		this.AddToValues(userData,		definition.Name);	break;
							case RetrieveFrom.System:	this.AddToValues(systemData,	definition.Name);	break;
							case RetrieveFrom.Question:	this.AddToValues(questionData,	definition.Name);	break;
							case RetrieveFrom.Internal:	this.AddToValues(internalData,	definition.Name);	break;
						}

						this.AddToValues(userData,		definition.Name);
						this.AddToValues(systemData,	definition.Name);
						this.AddToValues(questionData,	definition.Name);
						this.AddToValues(internalData,	definition.Name);

						if(rd.RetrieveFrom == RetrieveFrom.Internal && !this.Values.ContainsKey(definition.Name))
							this.Values.Add(definition.Name, rd.InternalValue);
					}
				}
			}

			/*
			 * Since we know what time it is, we can supply default values for two standard system variables.
			 */

			DateTime	now = DateTime.Now;
			if(!this.Values.ContainsKey("System Date"))
				this.Values.Add("System Date", now.ToString("MM/dd/yyyy HH:mm:ss.fff"));

			//This field is usally used to control speech like 'good afternoon' or 'good evening', for this purpose 'PM' begins at 5:00PM instead of the traditional noon.
			if(!this.Values.ContainsKey("System TimeOfDay"))
				this.Values.Add("System TimeOfDay", now.Hour >= 17 ? "PM" : "AM");

		}
		#endregion
		#region Properties
		/// <summary>
		/// The application to use for resolving definitions
		/// </summary>
		public		Application						Application		{ get; private set; }
		/// <summary>
		/// The current Eliza language code.
		/// </summary>
		public		string							LanguageCode	{ get; private set; }
		/// <summary>
		/// The current ISO Culture code
		/// </summary>
		public		string							CultureCode		{ get; private set; }
		/// <summary>
		/// The current <see cref="System.Globalization.CultureInfo">CultureInfo</see>
		/// </summary>
		public		CultureInfo						CultureInfo		{ get; private set; }

		private		IDictionary<string, string>		Values			{ get; }				= new Dictionary<string, string>(StringComparer.InvariantCultureIgnoreCase);
		#endregion
		#region Methods
		/// <summary>
		/// Add a value from one of the supplied value dictionaries if it is in the dictionary
		/// </summary>
		/// <param name="dict">The dictionary in which to lookup the value</param>
		/// <param name="definitionName">The definition name</param>
		private		void							AddToValues(IDictionary<string, string> dict, string definitionName)
		{
			if(!(dict == null || this.Values.ContainsKey(definitionName)))
			{
				var item = dict.Keys.FirstOrDefault((k) => String.Equals(definitionName, k, StringComparison.InvariantCultureIgnoreCase));
				if(item != null)
					this.Values.Add(definitionName, dict[item]);
			}
		}

		/// <summary>
		/// Set the value of a definition
		/// </summary>
		/// <param name="definitionName">The name of the definition.</param>
		/// <param name="value">The new value.</param>
		public		void							SetValue(string definitionName, string value)
		{
			if(string.IsNullOrWhiteSpace(definitionName)) throw new ArgumentNullException(nameof(definitionName));

			if(this.Values.ContainsKey(definitionName))
				this.Values[definitionName]	= value;
			else
				this.Values.Add(definitionName, value);
		}

		/// <summary>
		/// Retreive the named Definition from the application
		/// </summary>
		/// <param name="definitionName"></param>
		/// <returns>Definition if found, null otherwise</returns>
		public		Definition						GetDefinition(string definitionName)
		{
			if(String.IsNullOrWhiteSpace(definitionName)) throw new ArgumentNullException(nameof(definitionName));

			Definition	definition;
			if(this.Application.Definitions.TryGetValue(definitionName.ToLower(), out definition))
				return definition;
			else
				return null;
		}

		/// <summary>
		/// Get the resolved value of a definition
		/// </summary>
		/// <param name="definitionName">Name of the definition</param>
		/// <returns>Value</returns>
		public		Value							GetValue(string definitionName)
		{
			if(String.IsNullOrWhiteSpace(definitionName))	throw new ArgumentNullException(nameof(definitionName));

			var definition	= GetDefinition(definitionName);
			if(definition == null)							throw new ArgumentException($"Definition '{definitionName}' does not exist.");

			return this.GetValue(definition);
		}

		/// <summary>
		/// Get the resolved value of a definition
		/// </summary>
		/// <param name="definition">The Definition to resolve</param>
		/// <returns>Value</returns>
		public		Value							GetValue(Definition definition)
		{
			if(definition == null) throw new ArgumentNullException(nameof(definition));

			return definition.ResolveValue(this);
		}

		/// <summary>
		/// Get the final display value for a definition, executing any functions or formatting.
		/// If a list of functions is provided, those functions will be executed and the final result will be returned.  Final formatting and presentation are assumed
		/// to be resolved by the functions.
		/// If no list of functions is provided, the definition will be formatted and presented according to the settings of the definition.
		/// </summary>
		/// <param name="definitionName">The definition name</param>
		/// <param name="functions">A list of functions to execute</param>
		/// <returns></returns>

		public		string							Display(string definitionName, IList<Function> functions = null)
		{
			if(String.IsNullOrWhiteSpace(definitionName))	throw new ArgumentNullException(nameof(definitionName));

			var definition	= GetDefinition(definitionName);
			if(definition == null)							throw new ArgumentException($"Definition '{definitionName}' does not exist.");

			return this.Display(definition, functions);
		}

		/// <summary>
		/// Get the final display value for a definition, executing any functions or formatting.
		/// If a list of functions is provided, those functions will be executed and the final result will be returned.  Final formatting and presentation are assumed
		/// to be resolved by the functions.
		/// If no list of functions is provided, the definition will be formatted and presented according to the settings of the definition.
		/// </summary>
		/// <param name="definition">Definition</param>
		/// <param name="functions">A list of functions to execute</param>
		/// <returns></returns>
		public		string							Display(Definition definition, IList<Function> functions = null)
		{
			if(definition == null) throw new ArgumentNullException(nameof(definition));

			Value value = this.GetValue(definition);
			ApplyFunctionsForDefinitionProperties(definition, value, ref functions);

			return this.Display(value, functions);
		}

		/// <summary>
		/// Definitions have properties that may be resolved by functions. This generates those functions
		/// but only if the user has not supplied alternatives.
		/// </summary>
		/// <param name="definition"></param>
		/// <param name="value"></param>
		/// <param name="functions"></param>
		protected void ApplyFunctionsForDefinitionProperties(Definition definition, Value value, ref IList<Function> functions)
		{
			// Rule is to only add definition properties if the user has not added functions.
			// The rest of the code is designed to work successfully when functions already exist, adding functions
			// so long as they didn't exist. So if we change our minds to allow both, we only need to remove this statement.
			if (functions != null && functions.Count > 0)
				return;

			DefinitionList defList = definition as DefinitionList;
			if (defList != null)
			{
				switch (defList.Coordinator)
				{
					case Coordinator.Count:
						Function.TryToAdd(ref functions, "List", "Count", null, defList.DataType, true);
						break;
					default:
						Function.TryToAdd(ref functions, "List", "Coordinate", new List<string> {defList.Coordinator.ToString()}, defList.DataType, true);
						break;
				}
			}
			IFinish finishDef = definition as IFinish;
			if (finishDef != null)
			{
				if (finishDef.Formatting.HasValue && finishDef.Formatting.Value != Formatting.UNKNOWN)
				{
					List<string> arguments = null;
					switch (finishDef.Formatting.Value)
					{
						case Formatting.Number:
							arguments = new List<string>() {"2"};
							break;
						case Formatting.Currency:
							arguments = new List<string>() {"2"};
							break;
						case Formatting.Percent:
							arguments = new List<string>() {"0"};
							break;
						case Formatting.Scientific:
							arguments = new List<string>() {"2"};
							break;
					}
					string procedureName = finishDef.Formatting.Value.ToString();
					Function.TryToAdd(ref functions, Operation.NameFormat, procedureName, arguments, definition.DataType, true);
				}
				if (finishDef.Presentation.HasValue && finishDef.Presentation.Value != Presentation.UNKNOWN)
				{
					string procedureName = null;
					switch (finishDef.Presentation.Value)
					{
						case Presentation.UpperCase:
							procedureName = "Upper";
							break;
						case Presentation.LowerCase:
							procedureName = "Lower";
							break;
						case Presentation.TitleCase:
							procedureName = "Title";
							break;
						case Presentation.CapitalCase:
							procedureName = "Capital";
							break;
					}
					if (procedureName != null)
						Function.TryToAdd(ref functions, Operation.NameTransform, procedureName, null, definition.DataType, true);
				}

			}
		}

		/// <summary>
		/// Displays a value executing any functions.
		/// Any formatting must already be installed into the functions list. 
		/// </summary>
		/// <param name="value"></param>
		/// <param name="functions">A list of functions to execute</param>
		/// <returns></returns>
		public		string							Display(Value value, IList<Function> functions = null)
		{
			if(value	== null) throw new ArgumentNullException(nameof(value));

			if(value.DataType == DataType.Empty)
			{
				return String.Empty;
			}
			else if (functions != null)
				return RunMachine.Run(value, functions, this.CultureInfo).AsString(this.CultureInfo);
			else
				return value.AsString(this.CultureInfo);

		}

		/// <summary>
		/// Retreive the raw value for a definition
		/// </summary>
		/// <param name="definitionName">The definition name</param>
		/// <param name="retrieveFrom">The definition's retreivefrom value, currently this is ignored but is passed in because it might be needed in the future</param>
		/// <returns></returns>
		public		string							Retrieve(string definitionName, RetrieveFrom retrieveFrom)
		{
			return this.Values.ContainsKey(definitionName) ? this.Values[definitionName] : String.Empty;
		}

		/// <summary>
		/// Change the current language, causing the CultureCode and CultureInfo properties to be updated.
		/// </summary>
		/// <param name="languageCode">The Eliza language code</param>
		public		void							SetLanguage(string languageCode)
		{
			this.LanguageCode	= languageCode ?? "en";
			this.CultureCode	= this.LanguageCode == "sp" ? "es" : this.LanguageCode == "en" ? "en-US" : this.LanguageCode;

			try
			{
				var	cultureInfo	= CultureInfo.GetCultureInfo(this.CultureCode);
				if(this.CultureCode != "en-US")
				{
					CultureInfo usCultureWithLanguageChanges = CultureInfo.CreateSpecificCulture("en-US");
					usCultureWithLanguageChanges.DateTimeFormat.AbbreviatedMonthGenitiveNames	= cultureInfo.DateTimeFormat.AbbreviatedMonthGenitiveNames;
					usCultureWithLanguageChanges.DateTimeFormat.AbbreviatedMonthNames			= cultureInfo.DateTimeFormat.AbbreviatedMonthNames;
					usCultureWithLanguageChanges.DateTimeFormat.AbbreviatedDayNames				= cultureInfo.DateTimeFormat.AbbreviatedDayNames;
					usCultureWithLanguageChanges.DateTimeFormat.MonthGenitiveNames				= cultureInfo.DateTimeFormat.MonthGenitiveNames;
					usCultureWithLanguageChanges.DateTimeFormat.MonthNames						= cultureInfo.DateTimeFormat.MonthNames;
					usCultureWithLanguageChanges.DateTimeFormat.DayNames						= cultureInfo.DateTimeFormat.DayNames;
					usCultureWithLanguageChanges.DateTimeFormat.ShortestDayNames				= cultureInfo.DateTimeFormat.ShortestDayNames;
					// omits AMDesignator and PMDesignator.
					this.CultureInfo	= usCultureWithLanguageChanges;
				}
				else
					this.CultureInfo = cultureInfo;
			}
			catch (Exception)
			{
				this.CultureInfo = CultureInfo.GetCultureInfo("en-US");
			}
		}
		#endregion
		#region IDisposable
		bool disposed = false;

		public void Dispose()
		{
			Dispose(true);
			GC.SuppressFinalize(this);
		}
		protected virtual void Dispose(bool disposing)
		{
			if(disposed)
				return;

			if(disposing)
			{
			}
		}
		#endregion
	}
}
