using Eliza.Nova.Common.ApplicationContent;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.ApplicationContentTests.Support;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	[TestClass]
	public class PromptMarkingTests
	{
		#region 1. A line break is never combined.
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking1A()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt("before"),
				new LineBreak(),
				new StaticPrompt("after.")
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedStatic("before"),
				PromptListCreator.MarkedLineBreak(),
				PromptListCreator.MarkedStatic("after.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}
		#endregion
		#region 2. Dynamic variables can only combine with other dynamic variables, or punctuation-only sentences.
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2A()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt("before"),
				new DynamicPrompt("User FirstName"),
				new StaticPrompt("after.")
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedStatic("before"),
				PromptListCreator.MarkedSpoken("[User FirstName]"),
				PromptListCreator.MarkedStatic("after.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2B()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt("before"),
				new DynamicPrompt("User FirstName"),
				new DynamicPrompt("User LastName"),
				new StaticPrompt("after.")
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedStatic("before"),
				PromptListCreator.MarkedSpoken("[User FirstName]", "[User LastName]"),
				PromptListCreator.MarkedStatic("after.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2C()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt("before"),
				new DynamicPrompt("User StreetAddress1"),
				new StaticPrompt(", "),
				new DynamicPrompt("User City"),
				new StaticPrompt(", "),
				new DynamicPrompt("User State"),
				new StaticPrompt(". "),
				new StaticPrompt("after.")
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedStatic("before"),
				PromptListCreator.MarkedSpoken("[User StreetAddress1]", ", ", "[User City]", ", ", "[User State]", ". "),
				PromptListCreator.MarkedStatic("after.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2D()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt("before"),
				new StaticPrompt(". "),
				new DynamicPrompt("User StreetAddress1"),
				new StaticPrompt(", "),
				new DynamicPrompt("User City"),
				new StaticPrompt(", "),
				new DynamicPrompt("User State"),
				new StaticPrompt(". "),
				new StaticPrompt("after.")
			};
			var	after	= new PromptList
			{	PromptListCreator.MarkedStatic("before. "),
				PromptListCreator.MarkedSpoken("[User StreetAddress1]", ", ", "[User City]", ", ", "[User State]", ". "),
				PromptListCreator.MarkedStatic("after.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2E()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt(". "),
				new DynamicPrompt("User StreetAddress1"),
				new StaticPrompt(", "),
				new DynamicPrompt("User City"),
				new StaticPrompt(", "),
				new DynamicPrompt("User State"),
				new StaticPrompt(". "),
				new StaticPrompt("after.")
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedNonSpoken(". "),
				PromptListCreator.MarkedSpoken("[User StreetAddress1]", ", ", "[User City]", ", ", "[User State]", ". "),
				PromptListCreator.MarkedStatic("after.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2F()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt(". "),
				new DynamicPrompt("User StreetAddress1"),
				new StaticPrompt(", "),
				new DynamicPrompt("User City"),
				new StaticPrompt(", "),
				new DynamicPrompt("User State"),
				new StaticPrompt(". "),
				new StaticPrompt(". "),
				new StaticPrompt("after.")
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedNonSpoken(". "),
				PromptListCreator.MarkedSpoken("[User StreetAddress1]", ", ", "[User City]", ", ", "[User State]", ". "),
				PromptListCreator.MarkedNonSpoken(". "),
				PromptListCreator.MarkedStatic("after.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2H()
		{
			var app		= TestApplication.CreateApplication();
			var	before	= new PromptList
			{	new DynamicPrompt("System Date"),
				new StaticPrompt("after.")
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedSpoken("[System Date]"),
				PromptListCreator.MarkedStatic("after.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2I()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt("before "),
				new DynamicPrompt("System Date"),
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedStatic("before "),
				PromptListCreator.MarkedSpoken("[System Date]")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking2J()
		{
			var app		= TestApplication.CreateApplication();
			var before	= new PromptList
			{	new StaticPrompt("before. "),
				new DynamicPrompt("System Date"),
			};
			var after	= new PromptList
			{	PromptListCreator.MarkedStatic("before. "),
				PromptListCreator.MarkedSpoken("[System Date]")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}
		#endregion


		#region 3. Two sentences bases on the same variables, or two sentences based on no variables can combine.
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking3A()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("before "),
				new DynamicPrompt("User Gender"),
				new StaticPrompt("after. "),
				new StaticPrompt("before "),
				new DynamicPrompt("he/she"),
				new StaticPrompt("after. ")
			};
			PromptList			after	= new PromptList
			{	PromptListCreator.MarkedStatic("before "),
				PromptListCreator.MarkedVariable("[User Gender]").GenerateBindings(app),
				PromptListCreator.MarkedStatic("after. "),
				PromptListCreator.MarkedVariable("before ", "[he/she=User Gender]", "after. ").GenerateBindings(app)
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking3B()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("before "),
				new DynamicPrompt("User Gender"),
				new StaticPrompt(" "),
				new DynamicPrompt("System TimeOfDay"),
				new StaticPrompt("after. before "),
				new DynamicPrompt("System TimeOfDay"),
				new StaticPrompt(" "),
				new DynamicPrompt("he/she"),
				new StaticPrompt("after. ")
			};
			PromptList			after	= new PromptList
			{	PromptListCreator.MarkedStatic("before "),
				PromptListCreator.MarkedVariable("[User Gender]").GenerateBindings(app),
				PromptListCreator.MarkedNonSpoken(" "),
				PromptListCreator.MarkedVariable("[System TimeOfDay]").GenerateBindings(app),
				PromptListCreator.MarkedStatic("after. before "),
				PromptListCreator.MarkedVariable("[System TimeOfDay]").GenerateBindings(app),
				PromptListCreator.MarkedNonSpoken(" "),
				PromptListCreator.MarkedVariable("[he/she=User Gender]", "after. ").GenerateBindings(app)
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking3C()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("before "),
				new DynamicPrompt("User Gender"),
				new StaticPrompt("after. "),
				new StaticPrompt("now is the time for all good men.")
			};
			PromptList			after	= new PromptList
			{	PromptListCreator.MarkedStatic("before "),
				PromptListCreator.MarkedVariable("[User Gender]").GenerateBindings(app),
				PromptListCreator.MarkedStatic("after. now is the time for all good men.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking3D()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("now is the time for all good men. "),
				new StaticPrompt("before "),
				new DynamicPrompt("User Gender"),
				new StaticPrompt("after. "),

			};
			PromptList			after	= new PromptList
			{	PromptListCreator.MarkedStatic("now is the time for all good men. before "),
				PromptListCreator.MarkedVariable("[User Gender]").GenerateBindings(app),
				PromptListCreator.MarkedStatic("after. ").GenerateBindings(app),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking3E()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("#1b"),
				new DynamicPrompt("User IsIdentified"),
				new StaticPrompt("#1a."),
				new StaticPrompt("#2b"),
				new DynamicPrompt("User IsProxy"),
				new StaticPrompt("#2a.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("#1b"),
				PromptListCreator.MarkedVariable("[User IsIdentified]").GenerateBindings(app),
				PromptListCreator.MarkedStatic("#1a.#2b"),
				PromptListCreator.MarkedVariable("[User IsProxy]").GenerateBindings(app),
				PromptListCreator.MarkedStatic("#2a.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking3F()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("Transferring "),
				new DynamicPrompt("User FirstName"),
				new StaticPrompt(" "),
				new DynamicPrompt("User LastName"),
				new StaticPrompt(", with member number "),
				new DynamicPrompt("User MemberNumber")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("Transferring "),
				PromptListCreator.MarkedSpoken("[User FirstName]", " ", "[User LastName]", ", "),
				PromptListCreator.MarkedStatic("with member number "),
				PromptListCreator.MarkedSpoken("[User MemberNumber]"),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}
		#endregion



		#region 4. Sentences of less than 3 words can combine with sentences based on variables.
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking4A()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("before "),
				new DynamicPrompt("User Gender"),
				new StaticPrompt("after. "),
				new StaticPrompt("now is the.")
			};
			PromptList			after	= new PromptList
			{	PromptListCreator.MarkedStatic("before "),
				PromptListCreator.MarkedVariable("[User Gender]").GenerateBindings(app),
				PromptListCreator.MarkedStatic("after. now is the."),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking4B()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("now is the. "),
				new StaticPrompt("before "),
				new DynamicPrompt("User Gender"),
				new StaticPrompt("after. "),

			};
			PromptList			after	= new PromptList
			{	PromptListCreator.MarkedStatic("now is the. before "),
				PromptListCreator.MarkedVariable("[User Gender]").GenerateBindings(app),
				PromptListCreator.MarkedStatic("after. "),

			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}


		#endregion

		#region The maximum number of words per prompt is 100, if more the promt will end at the end of that sentence.
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking5A()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. "),
				PromptListCreator.MarkedStatic("100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking5B()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. "),
				PromptListCreator.MarkedStatic("96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking5C()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("x x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("x x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. "),
				PromptListCreator.MarkedStatic("96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking5D()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("x x x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("x x x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. "),
				PromptListCreator.MarkedStatic("96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}


		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking5E()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("x x x x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("x x x x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. "),
				PromptListCreator.MarkedStatic("96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}


		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking5F()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("x x x x x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("x x x x x 1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. "),
				PromptListCreator.MarkedStatic("91 92 93 94 95. 96 97 98 99. 100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking5G()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("1 2 3 4 5. "),
				new StaticPrompt("6 7 8 9. "),
				new StaticPrompt("10 11 12. "),
				new StaticPrompt("13 14. 15. "),
				new StaticPrompt("16 17 18 19 20. "),
				new StaticPrompt("21 22 22 24. "),
				new StaticPrompt("25 26 27. 28 29. "),
				new StaticPrompt("30. 31 32 33 34 35. "),
				new StaticPrompt("36 37 38 39. 40 41 42. "),
				new StaticPrompt("43 44. "),
				new StaticPrompt("45. "),
				new StaticPrompt("46 47 48 49 50. "),
				new StaticPrompt("51 52 53 54. "),
				new StaticPrompt("55 56 57. "),
				new StaticPrompt("58 59. "),
				new StaticPrompt("60. "),
				new StaticPrompt("61 62 63 64 65. "),
				new StaticPrompt("66 67 68 69. "),
				new StaticPrompt("70 71 72. "),
				new StaticPrompt("73 74. "),
				new StaticPrompt("75. "),
				new StaticPrompt("76 77 78 79 80. "),
				new StaticPrompt("81 82 83 84. "),
				new StaticPrompt("85 86 87. "),
				new StaticPrompt("88 89. "),
				new StaticPrompt("90. "),
				new StaticPrompt("91 92 93 94 95. "),
				new StaticPrompt("96 97 98 99. "),
				new StaticPrompt("100 101 102. "),
				new StaticPrompt("103 104. "),
				new StaticPrompt("105. "),
				new StaticPrompt("106 107 108 109 110. "),
				new StaticPrompt("111 112 113. "),
				new StaticPrompt("114 115. "),
				new StaticPrompt("116. "),
				new StaticPrompt("117 118 119 120 121.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. "),
				PromptListCreator.MarkedStatic("100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking5I()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new StaticPrompt("1 "),
				new StaticPrompt("2 "),
				new StaticPrompt("3 "),
				new StaticPrompt("4 "),
				new StaticPrompt("5. "),
				new StaticPrompt("6 "),
				new StaticPrompt("7 "),
				new StaticPrompt("8 "),
				new StaticPrompt("9. "),
				new StaticPrompt("10 "),
				new StaticPrompt("11 "),
				new StaticPrompt("12. "),
				new StaticPrompt("13 "),
				new StaticPrompt("14. "),
				new StaticPrompt("15. "),
				new StaticPrompt("16 "),
				new StaticPrompt("17 "),
				new StaticPrompt("18 "),
				new StaticPrompt("19 "),
				new StaticPrompt("20. "),
				new StaticPrompt("21 "),
				new StaticPrompt("22 "),
				new StaticPrompt("22 "),
				new StaticPrompt("24. "),
				new StaticPrompt("25 "),
				new StaticPrompt("26 "),
				new StaticPrompt("27. "),
				new StaticPrompt("28 "),
				new StaticPrompt("29. "),
				new StaticPrompt("30. "),
				new StaticPrompt("31 "),
				new StaticPrompt("32 "),
				new StaticPrompt("33 "),
				new StaticPrompt("34 "),
				new StaticPrompt("35. "),
				new StaticPrompt("36 "),
				new StaticPrompt("37 "),
				new StaticPrompt("38 "),
				new StaticPrompt("39. "),
				new StaticPrompt("40 "),
				new StaticPrompt("41 "),
				new StaticPrompt("42. "),
				new StaticPrompt("43 "),
				new StaticPrompt("44. "),
				new StaticPrompt("45. "),
				new StaticPrompt("46 "),
				new StaticPrompt("47 "),
				new StaticPrompt("48 "),
				new StaticPrompt("49 "),
				new StaticPrompt("50. "),
				new StaticPrompt("51 "),
				new StaticPrompt("52 "),
				new StaticPrompt("53 "),
				new StaticPrompt("54. "),
				new StaticPrompt("55 "),
				new StaticPrompt("56 "),
				new StaticPrompt("57. "),
				new StaticPrompt("58 "),
				new StaticPrompt("59. "),
				new StaticPrompt("60. "),
				new StaticPrompt("61 "),
				new StaticPrompt("62 "),
				new StaticPrompt("63 "),
				new StaticPrompt("64 "),
				new StaticPrompt("65. "),
				new StaticPrompt("66 "),
				new StaticPrompt("67 "),
				new StaticPrompt("68 "),
				new StaticPrompt("69. "),
				new StaticPrompt("70 "),
				new StaticPrompt("71 "),
				new StaticPrompt("72. "),
				new StaticPrompt("73 "),
				new StaticPrompt("74. "),
				new StaticPrompt("75. "),
				new StaticPrompt("76 "),
				new StaticPrompt("77 "),
				new StaticPrompt("78 "),
				new StaticPrompt("79 "),
				new StaticPrompt("80. "),
				new StaticPrompt("81 "),
				new StaticPrompt("82 "),
				new StaticPrompt("83 "),
				new StaticPrompt("84. "),
				new StaticPrompt("85 "),
				new StaticPrompt("86 "),
				new StaticPrompt("87. "),
				new StaticPrompt("88 "),
				new StaticPrompt("89. "),
				new StaticPrompt("90. "),
				new StaticPrompt("91 "),
				new StaticPrompt("92 "),
				new StaticPrompt("93 "),
				new StaticPrompt("94 "),
				new StaticPrompt("95. "),
				new StaticPrompt("96 "),
				new StaticPrompt("97 "),
				new StaticPrompt("98 "),
				new StaticPrompt("99. "),
				new StaticPrompt("100 "),
				new StaticPrompt("101 "),
				new StaticPrompt("102. "),
				new StaticPrompt("103 "),
				new StaticPrompt("104. "),
				new StaticPrompt("105. "),
				new StaticPrompt("106 "),
				new StaticPrompt("107 "),
				new StaticPrompt("108 "),
				new StaticPrompt("109 "),
				new StaticPrompt("110. "),
				new StaticPrompt("111 "),
				new StaticPrompt("112 "),
				new StaticPrompt("113. "),
				new StaticPrompt("114 "),
				new StaticPrompt("115. "),
				new StaticPrompt("116. "),
				new StaticPrompt("117 "),
				new StaticPrompt("118 "),
				new StaticPrompt("119 "),
				new StaticPrompt("120 "),
				new StaticPrompt("121.")
			};

			PromptList			after	= new PromptList()
			{
				PromptListCreator.MarkedStatic("1 2 3 4 5. 6 7 8 9. 10 11 12. 13 14. 15. 16 17 18 19 20. 21 22 22 24. 25 26 27. 28 29. 30. 31 32 33 34 35. 36 37 38 39. 40 41 42. 43 44. 45. 46 47 48 49 50. 51 52 53 54. 55 56 57. 58 59. 60. 61 62 63 64 65. 66 67 68 69. 70 71 72. 73 74. 75. 76 77 78 79 80. 81 82 83 84. 85 86 87. 88 89. 90. 91 92 93 94 95. 96 97 98 99. "),
				PromptListCreator.MarkedStatic("100 101 102. 103 104. 105. 106 107 108 109 110. 111 112 113. 114 115. 116. 117 118 119 120 121.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}
		#endregion
		#region Rule6
		// Always separate sentences that have alternations in them from those that didn't.
		// Additionally, consecutive sentences with alternations are to be separated if they rely on 
		// different alternations and to be kept together if they rely on the same set of variables.

		// Alternation in first sentence. Second sentence is under the minimum words
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6A()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("before "),
				new DynamicPrompt("he/she"),
				new StaticPrompt("after. sentence2."),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedVariable("before ", "[he/she=User Gender]", "after. sentence2.").GenerateBindings(app),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		// Alternation in first sentence. Second sentence exceeds the minimum words
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6B()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("before "),
				new DynamicPrompt("he/she"),
				new StaticPrompt("after. sentence2a sentence2b sentence2c sentence2d."),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedVariable("before ", "[he/she=User Gender]", "after. ").GenerateBindings(app),
				PromptListCreator.MarkedStatic("sentence2a sentence2b sentence2c sentence2d.")
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}
		// Alternation in second sentence. First sentence is under minimum words.
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6C()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("sentence1. before "),
				new DynamicPrompt("he/she"),
				new StaticPrompt("after."),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedStatic("sentence1. "),
				PromptListCreator.MarkedVariable("before ", "[he/she=User Gender]", "after.").GenerateBindings(app)
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		// Alternation in second sentence. First sentence exceeds minimum words
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6D()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("sentence1a sentence1b sentence1c sentence1d. before "),
				new DynamicPrompt("he/she"),
				new StaticPrompt("after."),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedStatic("sentence1a sentence1b sentence1c sentence1d. "),
				PromptListCreator.MarkedVariable("before ", "[he/she=User Gender]", "after.").GenerateBindings(app)
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		// Alternation in second sentence, as last word. First sentence is under minimum words.
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6E()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	new StaticPrompt("Sentence1. Before1 before2 "),
				new DynamicPrompt("he/she"),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedStatic("Sentence1. "),
				PromptListCreator.MarkedVariable("Before1 before2 ", "[he/she=User Gender]").GenerateBindings(app)
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}
		#endregion

		#region Rule6 - Consecutive sentences
		// Always separate sentences that have alternations in them from those that didn't.
		// Additionally, consecutive sentences with alternations are to be separated if they rely on 
		// different alternations and to be kept together if they rely on the same set of variables.

		// Consecutive sentences with one identical alternation
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6ZA()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	
				new DynamicPrompt("he/she"),
				new StaticPrompt("is cool. "),
				new DynamicPrompt("he/she"),
				new StaticPrompt("is not cool."),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedVariable("[he/she=User Gender]", "is cool. ", 
				"[he/she=User Gender]", "is not cool.").GenerateBindings(app),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		// Consecutive sentences with one alternation that uses the same variable
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6ZB()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	
				new DynamicPrompt("he/she"),
				new StaticPrompt("is cool. "),
				new StaticPrompt("It still is not cool to be "),
				new DynamicPrompt("him/her"),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedVariable("[he/she=User Gender]", "is cool. It still is not cool to be ", "[him/her=User Gender]").GenerateBindings(app),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		// Consecutive sentences with two alternations that use the same variable
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6ZC()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	
				new DynamicPrompt("he/she"),
				new StaticPrompt("is cool with "),
				new DynamicPrompt("him/her"),
				new StaticPrompt(". It still is not cool to be "),
				new DynamicPrompt("him/her"),
				new StaticPrompt("until "),
				new DynamicPrompt("he/she"),
				new StaticPrompt("says so."),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedVariable("[he/she=User Gender]", "is cool with ", 
					"[him/her=User Gender]",  ". It still is not cool to be ", 
					"[him/her=User Gender]", "until ", 
					"[he/she=User Gender]", "says so.").GenerateBindings(app),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		// Consecutive sentences that should create two bindings
		// [sentence with alternation1]. [sentence with alternation2].
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6ZD()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{	
				new DynamicPrompt("he/she"),
				new StaticPrompt("is cool with it."),
				new DynamicPrompt("TimeOfDay"),
				new StaticPrompt("is not a match."),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedVariable("[he/she=User Gender]", "is cool with it.").GenerateBindings(app),
				PromptListCreator.MarkedVariable("[TimeOfDay=System TimeOfDay]", "is not a match.").GenerateBindings(app),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}

		// Consecutive sentences that should create two bindings
		// [sentence with alternation1 and alternation2].[sentence with alternation1]
		[TestMethod TestCategory("Objects") TestCategory("PromptMarking")]
		public void PromptMarking6ZE()
		{
			SpeechApplication	app		= new SpeechApplication();
			app.Definitions.Append(Application.GetStandardDefinitions("speechApplication"));

			PromptList			before	= new PromptList
			{
				new DynamicPrompt("he/she"),
				new StaticPrompt("inside sentence1 "),
				new DynamicPrompt("TimeOfDay"),
				new StaticPrompt("."),
				new DynamicPrompt("he/she"),
				new StaticPrompt("inside sentence2 without TimeOfDay."),
			};
			PromptList			after	= new PromptList
			{
				PromptListCreator.MarkedVariable("[he/she=User Gender]", "inside sentence1 ",
				"[TimeOfDay=System TimeOfDay]", ".").GenerateBindings(app),
				PromptListCreator.MarkedVariable("[he/she=User Gender]", "inside sentence2 without TimeOfDay.").GenerateBindings(app),
			};
			after.IsMarked	= true;

			before.Mark(app);

			Assert.IsTrue(before.Equals(after));
		}
		#endregion
	}
}
