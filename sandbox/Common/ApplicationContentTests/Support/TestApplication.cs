using System;
using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContentTests.Support
{
	public class TestApplication
	{
		public const string UserVariable1Name				= "USERVARIABLE1";
		public const string UserVariable2Name				= "USERVARIABLE2";
		public const string UserVariable3Name				= "USERVARIABLE3";
		public const string UserVariable4Name				= "USERVARIABLE4";
		public const string UserVariable5Name				= "USERVARIABLE5";
		public const string UserVariable6Name				= "USERVARIABLE6";
		public const string UserVariable7Name				= "USERVARIABLE7";
		public const string UserVariable8Name				= "USERVARIABLE8";
		public const string InternalVariable1Name			= "INTERNALVARIABLE1";
		public const string InternalVariable2Name			= "INTERNALVARIABLE2";
		public const string InternalVariable3Name			= "INTERNALVARIABLE3";
		public const string InternalVariable4Name			= "INTERNALVARIABLE4";
		public const string InternalVariable5Name			= "INTERNALVARIABLE5";
		public const string InternalVariable6Name			= "INTERNALVARIABLE6";
		public const string InternalVariable7Name			= "INTERNALVARIABLE7";
		public const string InternalVariable8Name			= "INTERNALVARIABLE8";
		public const string UserParameter1Name				= "USERPARAMETER1";
		public const string UserParameter2Name				= "USERPARAMETER2";
		public const string UserParameter3Name				= "USERPARAMETER3";
		public const string UserParameter4Name				= "USERPARAMETER4";
		public const string UserParameter5Name				= "USERPARAMETER5";
		public const string UserParameter6Name				= "USERPARAMETER6";
		public const string UserParameter7Name				= "USERPARAMETER7";
		public const string InternalParameter1Name			= "INTERNALPARAMETER1";
		public const string InternalParameter2Name			= "INTERNALPARAMETER2";
		public const string InternalParameter3Name			= "INTERNALPARAMETER3";
		public const string InternalParameter4Name			= "INTERNALPARAMETER4";
		public const string InternalParameter5Name			= "INTERNALPARAMETER5";
		public const string InternalParameter6Name			= "INTERNALPARAMETER6";
		public const string InternalParameter7Name			= "INTERNALPARAMETER7";
		public const string Alternation1Name				= "ALTERNATION1";
		public const string Alternation2Name				= "ALTERNATION2";
		public const string Alternation3Name				= "ALTERNATION3";
		public const string Alternation4Name				= "ALTERNATION4";
		public const string Alternation5Name				= "ALTERNATION5";
		public const string Alternation6Name				= "ALTERNATION6";
		public const string Alternation7Name				= "ALTERNATION7";
		public const string AlternationVariable1Name		= "ALTERNATIONVARIABLE1";
		public const string AlternationVariable2Name		= "ALTERNATIONVARIABLE2";
		public const string AlternationVariable3Name		= "ALTERNATIONVARIABLE3";
		public const string AlternationVariable4Name		= "ALTERNATIONVARIABLE4";
		public const string AlternationVariable5Name		= "ALTERNATIONVARIABLE5";
		public const string AlternationVariable6Name		= "ALTERNATIONVARIABLE6";
		public const string AlternationVariable7Name		= "ALTERNATIONVARIABLE7";
		public const string Schedule1Name					= "SCHEDULE1";
		public const string Schedule2Name					= "SCHEDULE2";
		public const string ScheduleGMTSourceVariable2Name	= "SCHEDULEGMTSOURCEVARIABLE2";
		public const string Constant1Name					= "CONSTANT1";
		public const string Constant2Name					= "CONSTANT2";
		public const string Constant3Name					= "CONSTANT3";
		public const string DefinitionList1Name				= "DEFINITIONLIST1";
		public const string DefinitionList2Name				= "DEFINITIONLIST2";

		public static SpeechApplication CreateApplication()
		{
			var app = new SpeechApplication();
			app.Definitions = Application.GetStandardDefinitions("speechApplication");
			return app;
		}

		public static Application AddUserVariables(Application app)
		{
			app.SetDefinition(new Variable(UserVariable1Name, new[] { "A1", "B1" }, RetrieveFrom.User, "en"));
			app.SetDefinition(new Variable(UserVariable2Name, new[] { "A2", "B2" }, RetrieveFrom.User, "en"));
			app.SetDefinition(new Variable(UserVariable3Name, new[] { "A3", "B3" }, RetrieveFrom.User, "en"));
			app.SetDefinition(new Variable(UserVariable4Name, new[] { "A4", "B4" }, RetrieveFrom.User, "en"));
			app.SetDefinition(new Variable(UserVariable5Name, new[] { "A5", "B5" }, RetrieveFrom.User, "en"));
			app.SetDefinition(new Variable(UserVariable6Name, new[] { "A6", "B6" }, RetrieveFrom.User, "en"));
			app.SetDefinition(new Variable(UserVariable7Name, new[] { "A7", "B7" }, RetrieveFrom.User, "en"));
			app.SetDefinition(new Variable(UserVariable8Name, new[] { "A8", "B8" }, RetrieveFrom.User, "en"));
			return app;
		}
		public static Application AddInternalVariables(Application app)
		{
			app.SetDefinition(new Variable(InternalVariable1Name, new[] { "A1", "B1" }, RetrieveFrom.Internal, "en"));
			app.SetDefinition(new Variable(InternalVariable2Name, new[] { "A2", "B2" }, RetrieveFrom.Internal, "en"));
			app.SetDefinition(new Variable(InternalVariable3Name, new[] { "A3", "B3" }, RetrieveFrom.Internal, "en"));
			app.SetDefinition(new Variable(InternalVariable4Name, new[] { "A4", "B4" }, RetrieveFrom.Internal, "en"));
			app.SetDefinition(new Variable(InternalVariable5Name, new[] { "A5", "B5" }, RetrieveFrom.Internal, "en"));
			app.SetDefinition(new Variable(InternalVariable6Name, new[] { "A6", "B6" }, RetrieveFrom.Internal, "en"));
			app.SetDefinition(new Variable(InternalVariable7Name, new[] { "A7", "B7" }, RetrieveFrom.Internal, "en"));
			app.SetDefinition(new Variable(InternalVariable8Name, new[] { "A8", "B8" }, RetrieveFrom.Internal, "en"));
			return app;
		}
		public static Application AddUserParameters(Application app)
		{
			app.SetDefinition(new Parameter(UserParameter1Name, SpokenAs.Text, RetrieveFrom.User, false, 0));
			app.SetDefinition(new Parameter(UserParameter2Name, SpokenAs.Text, RetrieveFrom.User, false, 0));
			app.SetDefinition(new Parameter(UserParameter3Name, SpokenAs.Text, RetrieveFrom.User, false, 0));
			app.SetDefinition(new Parameter(UserParameter4Name, SpokenAs.Text, RetrieveFrom.User, false, 0));
			app.SetDefinition(new Parameter(UserParameter5Name, SpokenAs.Text, RetrieveFrom.User, false, 0));
			app.SetDefinition(new Parameter(UserParameter6Name, SpokenAs.Text, RetrieveFrom.User, false, 0));
			app.SetDefinition(new Parameter(UserParameter7Name, SpokenAs.Text, RetrieveFrom.User, false, 0));
			return app;
		}
		public static Application AddInternalParameters(Application app)
		{
			app.SetDefinition(new Parameter(InternalParameter1Name, SpokenAs.Text, RetrieveFrom.Internal, false, 0));
			app.SetDefinition(new Parameter(InternalParameter2Name, SpokenAs.Text, RetrieveFrom.Internal, false, 0));
			app.SetDefinition(new Parameter(InternalParameter3Name, SpokenAs.Text, RetrieveFrom.Internal, false, 0));
			app.SetDefinition(new Parameter(InternalParameter4Name, SpokenAs.Text, RetrieveFrom.Internal, false, 0));
			app.SetDefinition(new Parameter(InternalParameter5Name, SpokenAs.Text, RetrieveFrom.Internal, false, 0));
			app.SetDefinition(new Parameter(InternalParameter6Name, SpokenAs.Text, RetrieveFrom.Internal, false, 0));
			app.SetDefinition(new Parameter(InternalParameter7Name, SpokenAs.Text, RetrieveFrom.Internal, false, 0));
			return app;
		}

		public static Application AddAlternations(Application app)
		{
			app.SetDefinition(new Alternation(Alternation1Name, AlternationVariable1Name, new Dictionary<string, string>() { { "A1", "A_1" }, { "B1", "B_1" } }));
			app.SetDefinition(new Alternation(Alternation2Name, AlternationVariable2Name, new Dictionary<string, string>() { { "A2", "A_2" }, { "B2", "B_2" } }));
			app.SetDefinition(new Alternation(Alternation3Name, AlternationVariable3Name, new Dictionary<string, string>() { { "A3", "A_3" }, { "B3", "B_3" } }));
			app.SetDefinition(new Alternation(Alternation4Name, AlternationVariable4Name, new Dictionary<string, string>() { { "A4", "A_4" }, { "B4", "B_4" } }));
			app.SetDefinition(new Alternation(Alternation5Name, AlternationVariable5Name, new Dictionary<string, string>() { { "A5", "A_5" }, { "B5", "B_5" } }));
			app.SetDefinition(new Alternation(Alternation6Name, AlternationVariable6Name, new Dictionary<string, string>() { { "A6", "A_6" }, { "B6", "B_6" } }));
			app.SetDefinition(new Alternation(Alternation7Name, AlternationVariable7Name, new Dictionary<string, string>() { { "A7", "A_7" }, { "B7", "B_7" } }));
			app.SetDefinition(new Variable(AlternationVariable1Name, new[] { "A1", "B1" }, RetrieveFrom.User));
			app.SetDefinition(new Variable(AlternationVariable2Name, new[] { "A2", "B2" }, RetrieveFrom.User));
			app.SetDefinition(new Variable(AlternationVariable3Name, new[] { "A3", "B3" }, RetrieveFrom.User));
			app.SetDefinition(new Variable(AlternationVariable4Name, new[] { "A4", "B4" }, RetrieveFrom.User));
			app.SetDefinition(new Variable(AlternationVariable5Name, new[] { "A5", "B5" }, RetrieveFrom.User));
			app.SetDefinition(new Variable(AlternationVariable6Name, new[] { "A6", "B6" }, RetrieveFrom.User));
			app.SetDefinition(new Variable(AlternationVariable7Name, new[] { "A7", "B7" }, RetrieveFrom.User));
			return app;
		}

		public static Application AddSchedules(Application app)
		{
			List<ScheduleRange> ranges = new List<ScheduleRange>();
			ranges.Add(new ScheduleRange("MoTuWeThFrSaSu", "10:00:00", "20:00:00"));
			app.SetDefinition(new Schedule(Schedule1Name, ranges, 0));
			List<ScheduleRange> ranges2 = new List<ScheduleRange>();
			ranges2.Add(new ScheduleRange("MoTuWeThFrSaSu", "0:00:00", "5:00:00"));
			app.SetDefinition(new Schedule(Schedule2Name, ranges2, 0) { GMTSourceDefinition=ScheduleGMTSourceVariable2Name });
			app.SetDefinition(new Variable(ScheduleGMTSourceVariable2Name, new[] { "-01:00:00" }, RetrieveFrom.Internal, "en"));

			return app;
		}

		public static Application AddConstants(Application app)
		{
			app.SetDefinition(new Constant(Constant1Name, "value1"));
			app.SetDefinition(new Constant(Constant2Name, "value2"));
			app.SetDefinition(new Constant(Constant3Name, "value3"));
			return app;
		}

		public static Application AddDefinitionLists(Application app)
		{
			app.SetDefinition(new DefinitionList(DefinitionList1Name, new List<string> { "value1", "value2" }));
			app.SetDefinition(new DefinitionList(DefinitionList2Name, new List<string>()));
			return app;
		}

		public static T GetDefinition<T>(string definitionName, Application app)
			where T: Definition
		{
			Definition def = null;
			if (app.Definitions.TryGetValue(definitionName.ToLowerInvariant(), out def) && def is T)
				return (T)def;
			throw new Exception();
		}

		/// <summary>
		/// Expects the app to have the Definitions it needs.
		/// </summary>
		/// <returns></returns>
		public static DefinitionResolver CreateDefinitionResolver(Application app)
		{
			return new DefinitionResolver(app);
		}

	}
}
