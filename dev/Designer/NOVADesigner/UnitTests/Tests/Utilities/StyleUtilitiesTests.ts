/// <reference path="../../tsUnit/tsUnit_ES6_Custom.ts" />
/// <reference path="../../tsUnit/tsUnitExtensions.ts" />


namespace Tests.Utilities
{
    export namespace StyleUtilitiesTester
	{
		export class ToDictionaryMethodTests extends tsUnit.TestClassExtended 
		{
			public ToDictionaryEmptyString()
			{
				var result = StyleUtilities.ToDictionary('');
				this.isExpectedPropertyCount(result, 0);
			}
			public ToDictionaryOneStyle()
			{	// this test intentionally uses a value that contains double-quotes
				var result = StyleUtilities.ToDictionary('font:normal normal bold 16px "Trebuchet MS",Helvetica,sans-serif;');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'font', 'normal normal bold 16px "Trebuchet MS",Helvetica,sans-serif');
			}
			public ToDictionaryOneStyleButNoValue()
			{
				var result = StyleUtilities.ToDictionary('font:;');
				this.isExpectedPropertyCount(result, 0);
			}
			public ToDictionaryOneStyleWithDashInName()
			{
				var result = StyleUtilities.ToDictionary('font-size:9pt;');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'font-size', '9pt');
			}
			public ToDictionaryOneStyleMissingTrailingSemicolon()
			{
				var result = StyleUtilities.ToDictionary('font-size:9pt');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'font-size', '9pt');
			}
			public ToDictionaryOneStyleWithExtraWhitespace()
			{
				var result = StyleUtilities.ToDictionary('  color   : #E0E0E0;   ');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'color', '#E0E0E0');
			}
			public ToDictionaryOneStyleImportant()
			{
				var result = StyleUtilities.ToDictionary('font-size:9pt !important;');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'font-size', '9pt !important');
			}

			public ToDictionaryThreeStyles()
			{
				var result = StyleUtilities.ToDictionary('font-size:9pt;color   : #E0E0E0;background-color:rgb(0, 255, 255);');
				this.isExpectedPropertyCount(result, 3);
				this.containsNameValue(result, 'font-size', '9pt');
				this.containsNameValue(result, 'color', '#E0E0E0');
				this.containsNameValue(result, 'background-color', 'rgb(0, 255, 255)');
			}
			public ToDictionaryThreeStylesWithCarriageReturns()
			{
				var result = StyleUtilities.ToDictionary('font-size:9pt;\r\ncolor   : #E0E0E0;\r\nbackground-color:rgb(0, 255, 255);\r\n');
				this.isExpectedPropertyCount(result, 3);
				this.containsNameValue(result, 'font-size', '9pt');
				this.containsNameValue(result, 'color', '#E0E0E0');
				this.containsNameValue(result, 'background-color', 'rgb(0, 255, 255)');
			}
			public ToDictionaryOneStyleWithCommentBefore()
			{
				var result = StyleUtilities.ToDictionary('/* comment 123-.()#%#% */ font-size:9pt;');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'font-size', '9pt');
			}
			public ToDictionaryOneStyleWithCommentBeforeExtraAsterisk()
			{
				var result = StyleUtilities.ToDictionary('/** comment 123-.()#%#% **/ font-size:9pt;');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'font-size', '9pt');
			}
			public ToDictionaryOneStyleWithCommentBeforeExtraAsteriskInsideString()
			{
				var result = StyleUtilities.ToDictionary('/*  *  */ font-size:9pt;');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'font-size', '9pt');
			}
			public ToDictionaryWithCommentAroundStyle()
			{
				var result = StyleUtilities.ToDictionary('/*  font-size:9pt;*/');
				this.isExpectedPropertyCount(result, 0);
			}
			public ToDictionaryOneStyleWithCommentAfterStyleName()
			{
				var result = StyleUtilities.ToDictionary('font-size/*  comment  */:9pt;');
				this.isExpectedPropertyCount(result, 1);
				this.containsNameValue(result, 'font-size', '9pt');
			}
			public ToDictionaryOneStyleWithCommentAroundStyleValue()
			{
				var result = StyleUtilities.ToDictionary('font-size:/*9pt*/;');
				this.isExpectedPropertyCount(result, 0);
			}
		}

		export class ToCssMethodTests extends tsUnit.TestClassExtended 
		{
			public ToCssEmptyDictionary()
			{
				var result = StyleUtilities.ToCss({}, null);
				this.isEmptyString(result);
			}
			public ToCssOneStyle()
			{
				var result = StyleUtilities.ToCss(
				{
					'font': 'normal normal bold 16px "Trebuchet MS",Helvetica,sans-serif',
				}, null);
				this.areIdenticalStrings('font: normal normal bold 16px "Trebuchet MS",Helvetica,sans-serif;', result);
			}
			public ToCssOneStyleWithEmptyValue()
			{
				var result = StyleUtilities.ToCss(
				{
					'font': '',
				}, null);
				this.isEmptyString(result);
			}
			public ToCssOneStyleWithImportant()
			{
				var result = StyleUtilities.ToCss(
				{
					'font-size': '9pt !important',
				}, null);
				this.areIdenticalStrings('font-size: 9pt !important;', result);
			}
			public ToCssThreeStyles()
			{
				var result = StyleUtilities.ToCss(
				{
					'font-size': '9pt',
					'color': '#E0E0E0',
					'border-style': 'solid'
				}, null);
				this.areIdenticalStrings('font-size: 9pt;color: #E0E0E0;border-style: solid;', result);
			}
			public ToCssThreeStylesTemplateForStyleTag()
			{
				var result = StyleUtilities.ToCss(
				{
					'font-size': '9pt',
					'color': '#E0E0E0',
					'border-style': 'solid'
				}, StyleUtilities.classDefinitionStyleTemplate);
				this.areIdenticalStrings('font-size: 9pt;\r\ncolor: #E0E0E0;\r\nborder-style: solid;\r\n', result);
			}

		}
		export class CssClassDefinitionTests extends tsUnit.TestClassExtended 
		{
			public ConstructorNoParameters()
			{
				var result = new StyleUtilities.CssClassDefinition();
				this.isNull(result.CommentsAbove);
				this.isNull(result.CommentsInside);
				this.isNull(result.Selector);
				this.isNull(result.Styles);
			}
			public ConstructorAllParameters()
			{
				var result = new StyleUtilities.CssClassDefinition('selector', {
					'font-size': '9pt'
				}, 'above', 'inside');
				this.areIdenticalStrings('above', result.CommentsAbove);
				this.areIdenticalStrings('inside', result.CommentsInside);
				this.areIdenticalStrings('selector', result.Selector);
				this.isNotNull(result.Styles);
				this.isExpectedPropertyCount(result.Styles, 1);
				this.containsNameValue(result.Styles, 'font-size', '9pt');
			}

			public FormatNoStylesNesting0_0()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname');
				var result = ccd.Format(0, 0);
				this.areIdenticalStrings('.classname\r\n{\r\n}\r\n', result);
			}
			public FormatNoStylesNesting0_2()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname');
				var result = ccd.Format(0, 2);
				this.areIdenticalStrings('.classname\r\n{\r\n}\r\n', result);
			}
			public FormatNoStylesNesting1_2()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname');
				var result = ccd.Format(1, 2);
				this.areIdenticalStrings('  .classname\r\n  {\r\n  }\r\n', result);
			}

			public FormatOneStyleNesting0_0()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname',
				{
					'font-size': '9pt'
				});
				var result = ccd.Format(0, 0);
				this.areIdenticalStrings('.classname\r\n{\r\nfont-size: 9pt;\r\n}\r\n', result);
			}
			public FormatOneStyleNesting0_2()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname',
				{
					'font-size': '9pt'
				});
				var result = ccd.Format(0, 2);
				this.areIdenticalStrings('.classname\r\n{\r\n  font-size: 9pt;\r\n}\r\n', result);
			}
			public FormatOneStyleNesting1_2()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname',
				{
					'font-size': '9pt'
				});
				var result = ccd.Format(1, 2);
				this.areIdenticalStrings('  .classname\r\n  {\r\n    font-size: 9pt;\r\n  }\r\n', result);
			}
			public FormatThreeStylesNesting1_2()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname',
				{
					'font-size': '9pt',
					'color': '#E0E0E0',
					'border-style': 'solid'
				});
				var result = ccd.Format(1, 2);
				this.areIdenticalStrings('  .classname\r\n  {\r\n    font-size: 9pt;\r\n    color: #E0E0E0;\r\n    border-style: solid;\r\n  }\r\n', result);
			}

			public FormatThreeStylesCommentsAboveNesting1_2()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname',
				{
					'font-size': '9pt',
					'color': '#E0E0E0',
					'border-style': 'solid'
				}, '/* these are comments above */');
				var result = ccd.Format(1, 2);
				this.areIdenticalStrings('  /* these are comments above */\r\n  .classname\r\n  {\r\n    font-size: 9pt;\r\n    color: #E0E0E0;\r\n    border-style: solid;\r\n  }\r\n', result);
			}
			public FormatThreeStylesCommentsInsideNesting1_2()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname',
				{
					'font-size': '9pt',
					'color': '#E0E0E0',
					'border-style': 'solid'
				}, null, '/* these are comments inside */ /* more */');
				var result = ccd.Format(1, 2);
				this.areIdenticalStrings('  .classname\r\n  {\r\n  /* these are comments inside */ /* more */\r\n    font-size: 9pt;\r\n    color: #E0E0E0;\r\n    border-style: solid;\r\n  }\r\n', result);
			}
			public FormatEverything()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.classname',
				{
					'font-size': '9pt',
					'color': '#E0E0E0',
					'border-style': 'solid'
				}, '/* these are comments above */', '/* these are comments inside */ /* more */');
				var result = ccd.Format(1, 2);
				this.areIdenticalStrings('  /* these are comments above */\r\n  .classname\r\n  {\r\n  /* these are comments inside */ /* more */\r\n    font-size: 9pt;\r\n    color: #E0E0E0;\r\n    border-style: solid;\r\n  }\r\n', result);
			}

			public GetTopLevelClassNamesEmptySelector()
			{
				var ccd = new StyleUtilities.CssClassDefinition();
				var result = ccd.GetTopLevelClassNames(null);
				this.isArrayWithLength(result, 0);
			}

			public GetTopLevelClassNamesSingleNameAllLetters()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.Abc');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}

			public GetTopLevelClassNamesSingleNameLettersNumbersAndUnderscore()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.Abc1_def');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc1_def', result[0]);
			}
			public GetTopLevelClassNamesSingleNameNumbersOnlyInvalid()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.1');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 0);
			}
			public GetTopLevelClassNamesSingleNameOneUppercaseLetter()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.A');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('A', result[0]);
			}
			public GetTopLevelClassNamesSingleNameOneLowercaseLetter()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.a');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('a', result[0]);
			}

			public GetTopLevelClassNamesThreeNames()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.Abc,.D23,.eee');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 3);
				this.areIdenticalStrings('Abc', result[0]);
				this.areIdenticalStrings('D23', result[1]);
				this.areIdenticalStrings('eee', result[2]);
			}
			public GetTopLevelClassNamesThreeNamesWithWhitespace()
			{
				var ccd = new StyleUtilities.CssClassDefinition('   .Abc,   .D23    , .eee    ');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 3);
				this.areIdenticalStrings('Abc', result[0]);
				this.areIdenticalStrings('D23', result[1]);
				this.areIdenticalStrings('eee', result[2]);
			}

			public GetTopLevelClassNamesTagPlusNameWhereParameterIsNull()
			{
				var ccd = new StyleUtilities.CssClassDefinition('TD.Abc');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 0);
			}
			public GetTopLevelClassNamesTagPlusNameWhereParameterIsUppercaseMatch()
			{
				var ccd = new StyleUtilities.CssClassDefinition('TD.Abc');
				var result = ccd.GetTopLevelClassNames('TD');
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}
			public GetTopLevelClassNamesTagPlusNameWhereParameterIsLowercaseMatch()
			{
				var ccd = new StyleUtilities.CssClassDefinition('TD.Abc');
				var result = ccd.GetTopLevelClassNames('td');
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}
			public GetTopLevelClassNamesTagPlusNameWhereParameterIsUppercaseMatchToLowercaseTag()
			{
				var ccd = new StyleUtilities.CssClassDefinition('td.Abc');
				var result = ccd.GetTopLevelClassNames('TD');
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}
			public GetTopLevelClassNamesTagPlusNameWhereParameterIsNotAMatch()
			{
				var ccd = new StyleUtilities.CssClassDefinition('TD.Abc');
				var result = ccd.GetTopLevelClassNames('HR');
				this.isArrayWithLength(result, 0);
			}

			public GetTopLevelClassNames_ClassSpaceTagGetsClass()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.Abc TD');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}

			public GetTopLevelClassNames_MultipleClassesInOneSelectorSpaceSeparated()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.Abc .Def');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}
			public GetTopLevelClassNames_MultipleClassesInOneSelectorChildSeparated()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.Abc>.Def');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}
			public GetTopLevelClassNames_WithPseudoClass()
			{
				var ccd = new StyleUtilities.CssClassDefinition('.Abc:first');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}
			public GetTopLevelClassNames_WithPseudoClassAndLeadTag()
			{
				var ccd = new StyleUtilities.CssClassDefinition('TD.Abc:first');
				var result = ccd.GetTopLevelClassNames('TD');
				this.isArrayWithLength(result, 1);
				this.areIdenticalStrings('Abc', result[0]);
			}
			public GetTopLevelClassNames_WithIDTokenInvalid()
			{
				var ccd = new StyleUtilities.CssClassDefinition('#Abc');
				var result = ccd.GetTopLevelClassNames();
				this.isArrayWithLength(result, 0);
			}
			public GetTopLevelClassNames_WithIDTokenThatLooksLikeATagInvalid()
			{
				var ccd = new StyleUtilities.CssClassDefinition('#TD.Abc');
				var result = ccd.GetTopLevelClassNames('TD');
				this.isArrayWithLength(result, 0);
			}
			public GetTopLevelClassNames_TagAndPseudoClass_NoMatch()
			{
				var ccd = new StyleUtilities.CssClassDefinition('a:first');
				var result = ccd.GetTopLevelClassNames('a');
				this.isArrayWithLength(result, 0);
			}

		}

		export class ExtractFromStyleBlockFunctionTests extends tsUnit.TestClassExtended 
		{
			public ExtractCommentsEmptyString()
			{
				var comments = StyleUtilities.ExtractComments('');
				this.isArrayWithLength(comments, 0);
			}

			public ExtractCommentsOneFoundWithNoText()
			{
				var comments = StyleUtilities.ExtractComments('/* */');
				this.isArrayWithLength(comments, 1);
				this.areIdenticalStrings('/* */', comments[0]);
			}

			public ExtractCommentsOneFoundWithText()
			{
				var comments = StyleUtilities.ExtractComments('/* text */');
				this.isArrayWithLength(comments, 1);
				this.areIdenticalStrings('/* text */', comments[0]);
			}
			public ExtractCommentsOneFoundWithTextNoWhitespace()
			{
				var comments = StyleUtilities.ExtractComments('/*text*/');
				this.isArrayWithLength(comments, 1);
				this.areIdenticalStrings('/*text*/', comments[0]);
			}
			public ExtractCommentsOneFoundWithFancyText()
			{
				var comments = StyleUtilities.ExtractComments('/* Much text124---345abc */');
				this.isArrayWithLength(comments, 1);
				this.areIdenticalStrings('/* Much text124---345abc */', comments[0]);
			}

			public ExtractCommentsOneFoundWithAsterisks()
			{
				var comments = StyleUtilities.ExtractComments('/* * */');
				this.isArrayWithLength(comments, 1);
				this.areIdenticalStrings('/* * */', comments[0]);
			}

			public ExtractCommentsOneFoundWithReturns()
			{
				var comments = StyleUtilities.ExtractComments('/* \r\n */');
				this.isArrayWithLength(comments, 1);
				this.areIdenticalStrings('/* \r\n */', comments[0]);
			}

			public ExtractCommentsWithThree()
			{
				var comments = StyleUtilities.ExtractComments('abc /*afterabc*/def/* afterdef */\r\nhgf  /*  afterhgf*/');
				this.isArrayWithLength(comments, 3);
				this.areIdenticalStrings('/*afterabc*/', comments[0]);
				this.areIdenticalStrings('/* afterdef */', comments[1]);
				this.areIdenticalStrings('/*  afterhgf*/', comments[2]);
			}

			public DeleteStringsWithEmptyArray()
			{
				var contents = StyleUtilities.DeleteStrings('abcdef', []);
				this.areIdenticalStrings('abcdef', contents);
			}

			public DeleteStringsWithTwoMatchesAtEnd()
			{
				var contents = StyleUtilities.DeleteStrings('abcdef xxxyyy', ['xxx', 'yyy']);
				this.areIdenticalStrings('abcdef ', contents);
			}
			public DeleteStringsWithTwoMatchesAtStart()
			{
				var contents = StyleUtilities.DeleteStrings('xxxyyyabcdef', ['xxx', 'yyy']);
				this.areIdenticalStrings('abcdef', contents);
			}
			public DeleteStringsWithTwoMatchesSurrounding()
			{
				var contents = StyleUtilities.DeleteStrings('xxxabcdefyyy', ['xxx', 'yyy']);
				this.areIdenticalStrings('abcdef', contents);
			}
			public DeleteStringsWithTwoMatchesInside()
			{
				var contents = StyleUtilities.DeleteStrings('abcxxxyyydef', ['xxx', 'yyy']);
				this.areIdenticalStrings('abcdef', contents);
			}

			public ExtractCssClassDefinitionsEmptyString()
			{
				var ccds = StyleUtilities.ExtractCssClassDefinitions('');
				this.isArrayWithLength(ccds, 0);
			}

			public ExtractCssClassDefinitionsOneClassNameEmptyBody()
			{
				var ccds = StyleUtilities.ExtractCssClassDefinitions('.classname{}');
				this.isArrayWithLength(ccds, 1);
				this.areIdenticalStrings('.classname{}', ccds[0].Source);
				this.areIdenticalStrings('.classname', ccds[0].Selector);
				this.isNull(ccds[0].CommentsAbove);
				this.isNull(ccds[0].CommentsInside);
				this.isNotNull(ccds[0].Styles);
				this.isExpectedPropertyCount(ccds[0].Styles, 0);
			}

			public ExtractCssClassDefinitionsOneClassNameEmptyBodyWithWhitespace()
			{
				var ccds = StyleUtilities.ExtractCssClassDefinitions('.classname{  }');
				this.isArrayWithLength(ccds, 1);
				this.areIdenticalStrings('.classname', ccds[0].Selector);
				this.isNull(ccds[0].CommentsAbove);
				this.isNull(ccds[0].CommentsInside);
				this.isNotNull(ccds[0].Styles);
				this.isExpectedPropertyCount(ccds[0].Styles, 0);
			}

			public ExtractCssClassDefinitionsOneClassNameEmptyBodyWithWhitespaceAndComments()
			{
				var ccds = StyleUtilities.ExtractCssClassDefinitions('.classname{ /* comment */ }');
				this.isArrayWithLength(ccds, 1);
				this.areIdenticalStrings('.classname', ccds[0].Selector);
				this.isNull(ccds[0].CommentsAbove);
				this.areIdenticalStrings('/* comment */', ccds[0].CommentsInside);
				this.isNotNull(ccds[0].Styles);
				this.isExpectedPropertyCount(ccds[0].Styles, 0);
			}
			public ExtractCssClassDefinitionsOneClassNameWithCommentsEmptyBodyWithWhitespaceAndComments()
			{
				var ccds = StyleUtilities.ExtractCssClassDefinitions('/*comment before*/\r\n.classname{ /* comment */ }');
				this.isArrayWithLength(ccds, 1);
				this.areIdenticalStrings('.classname', ccds[0].Selector);
				this.areIdenticalStrings('/*comment before*/', ccds[0].CommentsAbove);
				this.areIdenticalStrings('/* comment */', ccds[0].CommentsInside);
				this.isNotNull(ccds[0].Styles);
				this.isExpectedPropertyCount(ccds[0].Styles, 0);
			}
			public ExtractCssClassDefinitionsOneClassNameWithTwoStyles()
			{
				var ccds = StyleUtilities.ExtractCssClassDefinitions('.classname{ color: #E0E0E0; border-style: solid; }');
				this.isArrayWithLength(ccds, 1);
				this.areIdenticalStrings('.classname', ccds[0].Selector);
				this.isNull(ccds[0].CommentsAbove);
				this.isNull(ccds[0].CommentsInside);
				this.isNotNull(ccds[0].Styles);
				this.isExpectedPropertyCount(ccds[0].Styles, 2);
				this.containsNameValue(ccds[0].Styles, 'color', '#E0E0E0');
				this.containsNameValue(ccds[0].Styles, 'border-style', 'solid');
			}

			public ExtractCssClassDefinitionsTwoClassNamesInOneDefinitionWithTwoStyles()
			{
				var ccds = StyleUtilities.ExtractCssClassDefinitions('.classname,.classname2{ color: #E0E0E0; border-style: solid; }');
				this.isArrayWithLength(ccds, 1);
				this.areIdenticalStrings('.classname,.classname2', ccds[0].Selector);
				this.isNull(ccds[0].CommentsAbove);
				this.isNull(ccds[0].CommentsInside);
				this.isNotNull(ccds[0].Styles);
				this.isExpectedPropertyCount(ccds[0].Styles, 2);
				this.containsNameValue(ccds[0].Styles, 'color', '#E0E0E0');
				this.containsNameValue(ccds[0].Styles, 'border-style', 'solid');
			}

			public ExtractCssClassDefinitionsThreeDefinitions()
			{
				var ccds = StyleUtilities.ExtractCssClassDefinitions(
					'.classname{ color: #E0E0E0; border-style: solid; }\r\n' + 
					'.classname2{ color: #F0F0F0; border-style: dotted; }\r\n' +
					'.classname3{ color: #A0A0A0; border-style: inset; }\r\n' );
				this.isArrayWithLength(ccds, 3);
				this.areIdenticalStrings('.classname', ccds[0].Selector);
				this.isNull(ccds[0].CommentsAbove);
				this.isNull(ccds[0].CommentsInside);
				this.isNotNull(ccds[0].Styles);
				this.isExpectedPropertyCount(ccds[0].Styles, 2);
				this.containsNameValue(ccds[0].Styles, 'color', '#E0E0E0');
				this.containsNameValue(ccds[0].Styles, 'border-style', 'solid');

				this.areIdenticalStrings('.classname2', ccds[1].Selector);
				this.isNull(ccds[1].CommentsAbove);
				this.isNull(ccds[1].CommentsInside);
				this.isNotNull(ccds[1].Styles);
				this.isExpectedPropertyCount(ccds[1].Styles, 2);
				this.containsNameValue(ccds[1].Styles, 'color', '#F0F0F0');
				this.containsNameValue(ccds[1].Styles, 'border-style', 'dotted');

				this.areIdenticalStrings('.classname3', ccds[2].Selector);
				this.isNull(ccds[2].CommentsAbove);
				this.isNull(ccds[2].CommentsInside);
				this.isNotNull(ccds[2].Styles);
				this.isExpectedPropertyCount(ccds[2].Styles, 2);
				this.containsNameValue(ccds[2].Styles, 'color', '#A0A0A0');
				this.containsNameValue(ccds[2].Styles, 'border-style', 'inset');

			}

			public ExtractMediaQueryDefinitionsEmptyString()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions('');
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 0);
			}

			public ExtractMediaQueryDefinitionsOnlyClassDefinitions()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions(
					'.classname{ color: #E0E0E0; border-style: solid; }\r\n' + 
					'.classname2{ color: #F0F0F0; border-style: dotted; }\r\n' +
					'.classname3{ color: #A0A0A0; border-style: inset; }\r\n' );
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 0);
			}

			public ExtractMediaQueryDefinitionsEmptyMediaQuery()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions(
					'@media {\r\n }\r\n' );
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 0);
			}

			public ExtractMediaQueryDefinitionsOneMediaQueryWithOneClassWithoutStyles()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions(
					'@media {\r\n .classname{ }\r\n}\r\n' );
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 1);
				this.areIdenticalStrings('@media', mqd[0].Query);
				this.isArrayWithLength(mqd[0].ClassDefinitions, 1);
				this.areIdenticalStrings('.classname', mqd[0].ClassDefinitions[0].Selector);
				this.isExpectedPropertyCount(mqd[0].ClassDefinitions[0].Styles, 0);
			}

			public ExtractMediaQueryDefinitionsOneMediaQueryAndClassesBeforeAndAfter()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions(
					'.classname{ color: #E0E0E0; border-style: solid; }\r\n' + 
					'@media {\r\n .classname2{ }\r\n}\r\n' +
					'.classname3{ color: #A0A0A0; border-style: inset; }\r\n'
				);
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 1);
				this.areIdenticalStrings('@media', mqd[0].Query);
				this.isArrayWithLength(mqd[0].ClassDefinitions, 1);
				this.areIdenticalStrings('.classname2', mqd[0].ClassDefinitions[0].Selector);
				this.isExpectedPropertyCount(mqd[0].ClassDefinitions[0].Styles, 0);
			}

			public ExtractMediaQueryDefinitionsOneMediaQueryWith1CommentBefore()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions(
					'/* comments */\r\n\  @media {\r\n .classname{ }\r\n}\r\n' );
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 1);
				this.areIdenticalStrings('@media', mqd[0].Query);
				this.areIdenticalStrings('/* comments */', mqd[0].CommentsAbove);
				this.isArrayWithLength(mqd[0].ClassDefinitions, 1);
				this.areIdenticalStrings('.classname', mqd[0].ClassDefinitions[0].Selector);
				this.isExpectedPropertyCount(mqd[0].ClassDefinitions[0].Styles, 0);
			}
			public ExtractMediaQueryDefinitionsOneMediaQueryWith2CommentsBefore()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions(
					'/* comments1 *//* comments2 */\r\n\  @media {\r\n .classname{ }\r\n}\r\n' );
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 1);
				this.areIdenticalStrings('@media', mqd[0].Query);
				this.areIdenticalStrings('/* comments1 */\r\n/* comments2 */', mqd[0].CommentsAbove);	// comments always get \r\n separated
				this.isArrayWithLength(mqd[0].ClassDefinitions, 1);
				this.areIdenticalStrings('.classname', mqd[0].ClassDefinitions[0].Selector);
				this.isExpectedPropertyCount(mqd[0].ClassDefinitions[0].Styles, 0);
			}

			public ExtractMediaQueryDefinitionsOneMediaQueryWithThreeClasses()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions(
					'@media {\r\n ' + 
					'  .classname{ color: #E0E0E0; border-style: solid; }\r\n' + 
					'  .classname2{ color: #F0F0F0; border-style: dotted; }\r\n' +
					'  .classname3{ color: #A0A0A0; border-style: inset; }\r\n' +
					'}\r\n' );
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 1);
				this.areIdenticalStrings('@media', mqd[0].Query);
				this.isArrayWithLength(mqd[0].ClassDefinitions, 3);
				this.areIdenticalStrings('.classname', mqd[0].ClassDefinitions[0].Selector);
				this.isExpectedPropertyCount(mqd[0].ClassDefinitions[0].Styles, 2);
				this.areIdenticalStrings('.classname2', mqd[0].ClassDefinitions[1].Selector);
				this.isExpectedPropertyCount(mqd[0].ClassDefinitions[1].Styles, 2);
				this.areIdenticalStrings('.classname3', mqd[0].ClassDefinitions[2].Selector);
				this.isExpectedPropertyCount(mqd[0].ClassDefinitions[2].Styles, 2);
			}

			public ExtractMediaQueryDefinitionsThreeMediaQuerys()
			{
				var mqd = StyleUtilities.ExtractMediaQueryDefinitions(
					'@media screen (width > 100) {\r\n ' + 
					'  .classname{ color: #E0E0E0; border-style: solid; }\r\n' + 
					'}\r\n' +
					'@media screen (width > 200) {\r\n ' + 
					'  .classname2{ color: #E0E0E0; border-style: solid; }\r\n' + 
					'}\r\n' +
					'@media screen (width > 300) {\r\n ' + 
					'  .classname3{ color: #E0E0E0; border-style: solid; }\r\n' + 
					'}\r\n'
					);
				this.isNotNull(mqd);
				this.isArrayWithLength(mqd, 3);
				this.areIdenticalStrings('@media screen (width > 100)', mqd[0].Query);
				this.isArrayWithLength(mqd[0].ClassDefinitions, 1);
				this.areIdenticalStrings('.classname', mqd[0].ClassDefinitions[0].Selector);
				this.isExpectedPropertyCount(mqd[0].ClassDefinitions[0].Styles, 2);

				this.areIdenticalStrings('@media screen (width > 200)', mqd[1].Query);
				this.isArrayWithLength(mqd[1].ClassDefinitions, 1);
				this.areIdenticalStrings('.classname2', mqd[1].ClassDefinitions[0].Selector);
				this.isExpectedPropertyCount(mqd[1].ClassDefinitions[0].Styles, 2);

				this.areIdenticalStrings('@media screen (width > 300)', mqd[2].Query);
				this.isArrayWithLength(mqd[2].ClassDefinitions, 1);
				this.areIdenticalStrings('.classname3', mqd[2].ClassDefinitions[0].Selector);
				this.isExpectedPropertyCount(mqd[2].ClassDefinitions[0].Styles, 2);
			}


		}
	}
}