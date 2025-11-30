using System;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.CloudX.InteractionDesigner.PlatformIntegration.Tests.Utility;
using System.Collections.Generic;
using AngleSharp.Dom;

namespace Eliza.CloudX.InteractionDesigner.PlatformIntegration.Tests
{
	[TestClass]
	public class EmailBodyGeneratorTests
	{
		private const string pathToUser1XML = @"..\..\Test Data\For EmailBodyGeneratorTests\user1.xml";

		private const string pathToDynVars1 = @"..\..\Test Data\For EmailBodyGeneratorTests\elizadefinitions1.json";
		private const string pathToDynContent1 = @"..\..\Test Data\For EmailBodyGeneratorTests\DynContent1.json";

		[TestCategory("EmailBodyGenerator")]
		[TestMethod]
		public void TestAllDynVarsInElizadefinitions1()
		{
			string html = EmailBodyGeneratorHelpers.GetHtml(pathToDynVars1, "Email Module", pathToUser1XML);
/*
 * Content:
<p>Dynamic Variable called User EUserId<span class=\"elizadynvar\" datatype=\"parameter\" error=\"false\" retrievefrom=\"user\">User EUserId</span>
&nbsp;Alternation called Gender<span class=\"elizadynvar\" datatype=\"alternation\" error=\"false\" retrievefrom=\"none\">Gender</span>
&nbsp;User Dynamic Variable called User Country<span class=\"elizadynvar\" datatype=\"parameter\" error=\"false\" retrievefrom=\"user\">User MemberNumber</span></p>\n
 */
		
			IEnumerable<IElement> foundContainer =  EmailBodyGeneratorHelpers.GetElizaDefinitionPluginContainers(html);
			EmailBodyGeneratorHelpers.TestElizaDefinitionPluginContainer(foundContainer, 0, "123");	// gets the value from User.xml "User EUserId"
			EmailBodyGeneratorHelpers.TestElizaDefinitionPluginContainer(foundContainer, 1, "Male");	// gets the value alternation "Gender"
			EmailBodyGeneratorHelpers.TestElizaDefinitionPluginContainer(foundContainer, 2, "345-000");	// gets the value from User.xml "User MemberNumber"
		}

		[TestCategory("EmailBodyGenerator")]
		[TestMethod]
		public void TestAllElizaDynamicContentPluginsInDynContent1()
		{
			// User1 contains DOB 1/1/1970. So second condition is applied.
			string html = EmailBodyGeneratorHelpers.GetHtml(pathToDynContent1, "Email Module", pathToUser1XML);
/* Content:
<div>Before Dynamic Content</div>\n\n<div>\n
<div class=\"elizadyncontent align-left\" style=\"width: 100%;\">\n
<div class=\"elizadyncontent_boxes\">\n
<div class=\"elizadyncontent_box\">\n
<div class=\"elizadyncontent-title\">Less than 40</div>\n\n
<div class=\"elizadyncontent-content\" id=\"row--0\">\n
<p>Content Less Than 40</p>\n</div>\n\n
<div class=\"elizadyncontent_rules\">{ \"$type\": \"ConditionExpression\", \"ConditionVariable\": \"User Age\", \"ConditionOperator\": \"LESSTHAN\", \"ConditionValues\": [ \"40\" ] }</div>\n</div>\n\n
<div class=\"elizadyncontent_box\">\n
<div class=\"elizadyncontent-title\">Less than 50</div>\n\n
<div class=\"elizadyncontent-content\" id=\"row--1\">
\n<p>Content less than 50</p>\n
</div>\n\n
<div class=\"elizadyncontent_rules\">{ \"$type\": \"ConditionExpression\", \"ConditionVariable\": \"User Age\", \"ConditionOperator\": \"LESSTHAN\", \"ConditionValues\": [ \"50\" ] }</div>\n</div>\n\n
<div class=\"elizadyncontent_box active\">\n
<div class=\"elizadyncontent-title\">Otherwise</div>\n\n
<div class=\"elizadyncontent-content\" id=\"row--2\">
\n<p>Content Otherwise</p>\n</div>\n\n
<div class=\"elizadyncontent_rules\">\"otherwise_rule\"</div>\n</div>\n</div>\n</div>\n\n
<p>&nbsp;</p>\n</div>\n\n<div>&nbsp;</div>\n\n<div>After Dynamic Content</div>\n
 */
			IEnumerable<IElement> foundContainer =  EmailBodyGeneratorHelpers.GetElizaDynContentPluginContainers(html);
			EmailBodyGeneratorHelpers.TestElizaDynContentPluginContainer(foundContainer, 0, "\n<p>Content less than 50</p>\n");	// gets the value from User.xml "User EUserId"
		}


	}
}
