using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Eliza.Nova.Common.NovaHtmlPreparation;
using Eliza.Nova.Common.NovaHtmlPreparation.EmailApplication;
using Eliza.Nova.Common.NovaHtmlPreparation.ErrorHandlers;
using Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Eliza.Nova.Common.NovaHtmlPreparationTests.Mocks;
using System;
using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;

namespace Eliza.Nova.Common.NovaHtmlPreparationTests
{
	[TestClass]
	public class EmailGeneratorTests
	{
		const string ConstantDefinitionName1	= "Constant1";
		const string ConstantDefinitionName2	= "Constant2";
		const string ConstantDefinitionValue1	= "Value1";
		const string ConstantDefinitionValue2	= "Value2";

		const string EmailModuleName1			= "EmailModuleName1";
		const string EmailModuleName2			= "EmailModuleName2";
		const string LanguageCodeEn				= "en";
		const string LanguageCodeSp				= "sp";


		private PromptList CreateStaticPromptList(string staticText)
		{
			PromptList pl = new PromptList();
			pl.Add(new StaticPrompt(staticText));
			return pl;
		}

		private PromptList CreateDynamicPromptList(string staticText, string definitionName)
		{
			PromptList pl = new PromptList();
			pl.Add(new StaticPrompt(staticText));
			pl.Add(new DynamicPrompt(definitionName));
			return pl;
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void ConstructorWithValidParameters()
		{
			var modules				= new List<Module>();
			var completeApplication = new CompleteApplication(new EmailApplication(), modules);
			var resolver			= new DefinitionResolver(completeApplication.Application);
			var errorHandler		= new ThrowExceptionErrorHandler();
			var testItem 			= new EmailGenerator(completeApplication, resolver, errorHandler);
			Assert.AreSame(completeApplication, testItem.Application);
			Assert.AreSame(resolver,			testItem.DefinitionResolver);
			Assert.AreSame(errorHandler,		testItem.ErrorHandler);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		[ExpectedException(typeof(ArgumentNullException))]
		public void ConstructorWithNullApplication_Error()
		{
			var modules				= new List<Module>();
			var completeApplication = new CompleteApplication(new EmailApplication(), modules);
			var resolver			= new DefinitionResolver(completeApplication.Application);
			var errorHandler		= new ThrowExceptionErrorHandler();

			new EmailGenerator(null, resolver, errorHandler);
		}


		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		[ExpectedException(typeof(ArgumentNullException))]
		public void ConstructorWithNullDR_Error()
		{
			var	modules				= new List<Module>();
			var completeApplication = new CompleteApplication(new EmailApplication(), modules);
			var resolver			= new DefinitionResolver(completeApplication.Application);
			var errorHandler		= new ThrowExceptionErrorHandler();

			new EmailGenerator(completeApplication, null, errorHandler);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		[ExpectedException(typeof(ArgumentNullException))]
		public void ConstructorWithNullErrorHandler_Error()
		{
			var	modules				= new List<Module>();
			var completeApplication = new CompleteApplication(new EmailApplication(), modules);
			var resolver			= new DefinitionResolver(completeApplication.Application);
			var errorHandler		= new ThrowExceptionErrorHandler();

			new EmailGenerator(completeApplication, resolver, null);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		[ExpectedException(typeof(ArgumentException))]
		public void ConstructorWithInvalidApplicationType_Error()
		{
			var modules				= new List<Module>();
			var completeApplication = new CompleteApplication(new SpeechApplication(), modules);
			var resolver			= new DefinitionResolver(completeApplication.Application);
			var errorHandler		= new ThrowExceptionErrorHandler();

			new EmailGenerator(completeApplication, resolver, errorHandler);
		}


		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void FromAndSubjectInApplicationWithoutDefinitions_OneLanguage_NoExceptions()
		{
			const string fromFieldEn	= "fromFieldEn";
			const string subjectFieldEn = "subjectFieldEn";
			const string htmlContentEn	= "<span>HtmlContent1</span>";

			var modules		= new List<Module>();
			var module1		= new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage()
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine = CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(fromFieldEn, emailMessage.From);
			Assert.AreEqual(subjectFieldEn, emailMessage.Subject);
			Assert.AreEqual(0, emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void FromAndSubjectInModuleWithoutDefinitions_OneLanguage_NoExceptions()
		{
			const string fromFieldInModuleEn	= "fromFieldInModuleEn";
			const string subjectFieldInModuleEn	= "subjectFieldInModuleEn";
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<span>HtmlContent1</span>";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			module1.LanguageData = new Dictionary<string, EmailModuleLanguage>();
			module1.LanguageData.Add
			(	LanguageCodeEn,
				new EmailModuleLanguage()
				{
					FromField	= CreateStaticPromptList(fromFieldInModuleEn),
					SubjectLine = CreateStaticPromptList(subjectFieldInModuleEn)
				}
			);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			modules.Add(module1);
			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.DefaultLanguage = LanguageCodeEn;
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage()
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication	= new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(fromFieldInModuleEn, emailMessage.From);
			Assert.AreEqual(subjectFieldInModuleEn, emailMessage.Subject);
			Assert.AreEqual(0, emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void FromAndSubjectInApplicationAlthoughModuleIsSetup_WithoutDefinitions_OneLanguage_NoExceptions()
		{
			const string fromFieldEn	= "fromFieldEn";
			const string subjectFieldEn	= "subjectFieldEn";
			const string htmlContentEn	= "<span>HtmlContent1</span>";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			module1.LanguageData = new Dictionary<string, EmailModuleLanguage>();
			module1.LanguageData.Add(LanguageCodeEn, new EmailModuleLanguage());
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			modules.Add(module1);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.DefaultLanguage	= LanguageCodeEn;
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage()
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(fromFieldEn, emailMessage.From);
			Assert.AreEqual(subjectFieldEn, emailMessage.Subject);
			Assert.AreEqual(0, emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void FromAndSubjectInApplicationWithoutDefinitions_TwoLanguagesUsingEnglish_NoExceptions()
		{
			const string fromFieldEn		= "fromFieldEn";
			const string subjectFieldEn		= "subjectFieldEn";
			const string fromFieldSp		= "fromFieldSp";
			const string subjectFieldSp		= "subjectFieldSp";
			const string htmlContentEn		= "<span>HtmlContentEn</span>";
			const string htmlContentSp		= "<span>HtmlContentSp</span>";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			module1.HtmlContent.Add(LanguageCodeSp, htmlContentSp);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.Languages.Add(LanguageCodeSp);
			application.DefaultLanguage = LanguageCodeEn;
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.LanguageData.Add
			(	LanguageCodeSp,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldSp),
					SubjectLine	= CreateStaticPromptList(subjectFieldSp)
				}
			);

			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(fromFieldEn,	emailMessage.From);
			Assert.AreEqual(subjectFieldEn,	emailMessage.Subject);
			Assert.AreEqual(0,				emailMessage.Errors.Count);

		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void FromAndSubjectInApplicationWithoutDefinitions_TwoLanguagesUsingSpanish_NoExceptions()
		{
			const string fromFieldEn		= "fromFieldEn";
			const string subjectFieldEn		= "subjectFieldEn";
			const string fromFieldSp		= "fromFieldSp";
			const string subjectFieldSp		= "subjectFieldSp";
			const string htmlContentEn		= "<span>HtmlContentEn</span>";
			const string htmlContentSp		= "<span>HtmlContentSp</span>";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			module1.HtmlContent.Add(LanguageCodeSp, htmlContentSp);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.Languages.Add(LanguageCodeSp);
			application.DefaultLanguage = LanguageCodeEn;
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.LanguageData.Add
			(	LanguageCodeSp,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldSp),
					SubjectLine	= CreateStaticPromptList(subjectFieldSp)
				}
			);
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			var emailMessage		= testItem.Generate(EmailModuleName1, LanguageCodeSp);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(fromFieldSp,	emailMessage.From);
			Assert.AreEqual(subjectFieldSp, emailMessage.Subject);
			Assert.AreEqual(0,				emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void FromAndSubjectInApplicationWithoutDefinitions_TwoLanguagesRequestingSpanishButFallbackToEnglish_NoExceptions()
		{
			const string fromFieldEn	= "fromFieldEn";
			const string subjectFieldEn = "subjectFieldEn";
			const string htmlContentEn	= "<span>HtmlContentEn</span>";
			const string htmlContentSp	= "<span>HtmlContentSp</span>";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			module1.HtmlContent.Add(LanguageCodeSp, htmlContentSp);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.Languages.Add(LanguageCodeSp);
			application.DefaultLanguage = LanguageCodeEn;
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.LanguageData.Add
			(	LanguageCodeSp,
				new EmailLanguage()
			);

			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication	= new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeSp);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(fromFieldEn,	emailMessage.From);
			Assert.AreEqual(subjectFieldEn, emailMessage.Subject);
			Assert.AreEqual(0,				emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		[ExpectedException(typeof(ArgumentException))]
		public void FromAndSubjectInApplicationWithoutDefinitions_TwoLanguagesRequestingUnknownLanguage_Exception()
		{
			const string fromFieldEn		= "fromFieldEn";
			const string subjectFieldEn		= "subjectFieldEn";
			const string fromFieldSp		= "fromFieldSp";
			const string subjectFieldSp		= "subjectFieldSp";
			const string htmlContentEn		= "<span>HtmlContentEn</span>";
			const string htmlContentSp		= "<span>HtmlContentSp</span>";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			module1.HtmlContent.Add(LanguageCodeSp, htmlContentSp);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.Languages.Add(LanguageCodeSp);
			application.DefaultLanguage = LanguageCodeEn;
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.LanguageData.Add
			(	LanguageCodeSp,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldSp),
					SubjectLine	= CreateStaticPromptList(subjectFieldSp)
				}
			);
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem = new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			testItem.Generate(EmailModuleName1, "UK");
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void FromAndSubjectInApplicationWithDefinitions_OneLanguage_NoExceptions()
		{
			const string fromFieldEn	= "fromFieldEn";
			const string subjectFieldEn	= "subjectFieldEn";
			const string htmlContentEn	= "<span>HtmlContent1</span>";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateDynamicPromptList(fromFieldEn, ConstantDefinitionName1),
					SubjectLine = CreateDynamicPromptList(subjectFieldEn, ConstantDefinitionName2)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;

			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem = new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(fromFieldEn + ConstantDefinitionValue1,		emailMessage.From);
			Assert.AreEqual(subjectFieldEn + ConstantDefinitionValue2,	emailMessage.Subject);
			Assert.AreEqual(0,											emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithoutResolvableText_SourcseIsOnlyInnerHTML_OneLanguage_NoExceptions()
		{
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<span>HtmlContent1</span>";
			const string expectedHtmlContentEn	= EmailGenerator.DOCTYPE_html401_transitional + "\n" +
												  "<html><head></head><body><span>HtmlContent1</span></body></html>";
			const string expectedTextContentEn	= "HtmlContent1";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage()
				{
					FromField		= CreateStaticPromptList(fromFieldEn),
					SubjectLine		= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;

			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = true;

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(0,						emailMessage.Errors.Count);
		}


		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithoutResolvableText_SourceIncludesHTMLTag_OneLanguage_NoExceptions()
		{
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<html><head></head><body><span>HtmlContent1</span></body></html>";
			const string expectedHtmlContentEn	= EmailGenerator.DOCTYPE_html401_transitional + "\n" +
												  "<html><head></head><body><span>HtmlContent1</span></body></html>";
			const string expectedTextContentEn	= "HtmlContent1";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine = CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = true;

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(0,						emailMessage.Errors.Count);
		}


		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithoutResolvableText_FullHTMLWithDOCTYPE_OneLanguage_NoExceptions()
		{
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<!DOCTYPE html><html><head></head><body><span>HtmlContent1</span></body></html>";	// doctype for html5
			const string expectedHtmlContentEn	= "<!DOCTYPE html>\n<html><head></head><body><span>HtmlContent1</span></body></html>";
			const string expectedTextContentEn	= "HtmlContent1";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;

			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = true;

			EmailMessage emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(0,						emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithoutResolvableText_FullHTMLWithDOCTYPE_BodyAsHtmlOmitsDocType_OneLanguage_NoExceptions()
		{
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<!DOCTYPE html><html><head></head><body><span>HtmlContent1</span></body></html>";	// doctype for html5
			const string expectedHtmlContentEn	= "<html><head></head><body><span>HtmlContent1</span></body></html>";
			const string expectedTextContentEn	= "HtmlContent1";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = false;

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(0,						emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithoutResolvableText_FullHTMLWithDOCTYPE_BodyAsHtmlLimitedToBodyInnerHtmlOnly_OneLanguage_NoExceptions()
		{
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<!DOCTYPE html><html><head></head><body><span>HtmlContent1</span></body></html>";	// doctype for html5
			const string expectedHtmlContentEn	= "<span>HtmlContent1</span>";
			const string expectedTextContentEn	= "HtmlContent1";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = true;
			testItem.IncludeDocTypeTag = true;

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(0,						emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithElizaDefinition_OneLanguage_NoExceptions()
		{
			const string fromFieldEn		= "fromFieldEn";
			const string subjectFieldEn		= "subjectFieldEn";
			string htmlContentEn			= $"<!DOCTYPE html><html><head></head><body><span>Text before <span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">{ConstantDefinitionName1}</span> text after.</span></body></html>";	// doctype for html5
			string expectedHtmlContentEn	= $"<!DOCTYPE html>\n<html><head></head><body><span>Text before <span>{ConstantDefinitionValue1}</span> text after.</span></body></html>";
			string expectedTextContentEn	= $"Text before {ConstantDefinitionValue1} text after.";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			EmailApplication application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn, new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = true;

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(0,						emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithElizaDefinitionUsingUnknownName_OneLanguage_Error()
		{
			const string fromFieldEn		= "fromFieldEn";
			const string subjectFieldEn		= "subjectFieldEn";
			string htmlContentEn			= $"<!DOCTYPE html><html><head></head><body><span>Text before <span class=\"{ElizaDefinitionHtmlResolver.MainClassName}\">UNKNOWN</span> text after.</span></body></html>";	// doctype for html5
			string expectedHtmlContentEn	= $"<!DOCTYPE html>\n<html><head></head><body><span>Text before <span class=\"{ElizaDefinitionHtmlResolver.MainClassName} {BaseAddToCollectionErrorHandler.DefaultClassNameForError}\" id=\"1\">UNKNOWN</span> text after.</span></body></html>";
			string expectedTextContentEn	= "Text before UNKNOWN text after.";

			var modules	= new List<Module>();
			var module1	= new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine = CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator
			(	completeApplication,
				new DefinitionResolver(application),
				new RetainContentErrorHandler
				{
					IdGenerator = () => "1"
				}
			);
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = true;

			EmailMessage emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(2,						emailMessage.Errors.Count);	// both html and plain text encounter the same error resolving Definition
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithoutResolvableText_TwoLanguagesSelectingEnglish_NoExceptions()
		{
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<!DOCTYPE html><html><head></head><body><span>HtmlContentEn</span></body></html>";
			const string expectedHtmlContentEn	= "<!DOCTYPE html>\n<html><head></head><body><span>HtmlContentEn</span></body></html>";
			const string expectedTextContentEn	= "HtmlContentEn";
			const string fromFieldSp			= "fromFieldSp";
			const string subjectFieldSp			= "subjectFieldSp";
			const string htmlContentSp			= "<!DOCTYPE html><html><head></head><body><span>HtmlContentSp</span></body></html>";

			var modules	= new List<Module>();
			var module1	= new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			module1.HtmlContent.Add(LanguageCodeSp, htmlContentSp);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.Languages.Add(LanguageCodeSp);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.LanguageData.Add
			(	LanguageCodeSp,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldSp),
					SubjectLine	= CreateStaticPromptList(subjectFieldSp)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem = new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = true;

			EmailMessage emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn, emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn, emailMessage.BodyAsPlainText);
			Assert.AreEqual(0, emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithoutResolvableText_TwoLanguagesSelectingSpanish_NoExceptions()
		{
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<!DOCTYPE html><html><head></head><body><span>HtmlContentEn</span></body></html>";
			const string fromFieldSp			= "fromFieldSp";
			const string subjectFieldSp			= "subjectFieldSp";
			const string htmlContentSp			= "<!DOCTYPE html><html><head></head><body><span>HtmlContentSp</span></body></html>";
			const string expectedHtmlContentSp	= "<!DOCTYPE html>\n<html><head></head><body><span>HtmlContentSp</span></body></html>";
			const string expectedTextContentSp	= "HtmlContentSp";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);
			module1.HtmlContent.Add(LanguageCodeSp, htmlContentSp);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.Languages.Add(LanguageCodeSp);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.LanguageData.Add
			(	LanguageCodeSp,
				new EmailLanguage()
				{
					FromField	= CreateStaticPromptList(fromFieldSp),
					SubjectLine	= CreateStaticPromptList(subjectFieldSp)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem			= new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = true;

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeSp);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentSp,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentSp,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(0,						emailMessage.Errors.Count);
		}

		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		[ExpectedException(typeof(ArgumentException))]
		public void UnknownModuleName_Exception()
		{
			const string fromFieldEn	= "fromFieldEn";
			const string subjectFieldEn = "subjectFieldEn";
			const string htmlContentEn	= "<span>HtmlContentEn</span>";

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.Languages.Add(LanguageCodeSp);
			application.DefaultLanguage = LanguageCodeEn;
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem = new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());

			testItem.Generate("UNKNOWN", LanguageCodeEn);
		}


		[TestMethod TestCategory("EmailGenerator") TestCategory("NovaHtmlPreparation Project")]
		public void HtmlContentWithParagraphAndBRTagsIntoPlainText_NoExceptions()
		{
			const string fromFieldEn			= "fromFieldEn";
			const string subjectFieldEn			= "subjectFieldEn";
			const string htmlContentEn			= "<!DOCTYPE html><html><head></head><body><span>Line1<br /><p>Line2</p>Line3<br >Line4<BR></span></body></html>";	// doctype for html5
			const string expectedHtmlContentEn	= "<!DOCTYPE html>\n<html><head></head><body><span>Line1<br><p>Line2</p>Line3<br>Line4<br></span></body></html>";	//note: <br /> are resolved to <br>.
			const string expectedTextContentEn	= "Line1\nLine2\n\nLine3\nLine4\n";	// </p> = 2 line feeds

			var modules = new List<Module>();
			var module1 = new EmailModule(EmailModuleName1, 100);
			modules.Add(module1);
			module1.HtmlContent = new Dictionary<string, string>();
			module1.HtmlContent.Add(LanguageCodeEn, htmlContentEn);

			var application = new EmailApplication();
			application.Languages.Add(LanguageCodeEn);
			application.LanguageData.Add
			(	LanguageCodeEn,
				new EmailLanguage
				{
					FromField	= CreateStaticPromptList(fromFieldEn),
					SubjectLine	= CreateStaticPromptList(subjectFieldEn)
				}
			);
			application.DefaultLanguage = LanguageCodeEn;
			application.SetDefinition(new Constant(ConstantDefinitionName1, ConstantDefinitionValue1));
			application.SetDefinition(new Constant(ConstantDefinitionName2, ConstantDefinitionValue2));

			var completeApplication = new CompleteApplication(application, modules);
			var testItem = new EmailGenerator(completeApplication, new DefinitionResolver(application), new ThrowExceptionErrorHandler());
			testItem.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			testItem.BodyInnerHtmlOnly = false;
			testItem.IncludeDocTypeTag = true;

			var emailMessage = testItem.Generate(EmailModuleName1, LanguageCodeEn);
			Assert.IsNotNull(emailMessage);
			Assert.AreEqual(expectedHtmlContentEn,	emailMessage.BodyAsHtml);
			Assert.AreEqual(expectedTextContentEn,	emailMessage.BodyAsPlainText);
			Assert.AreEqual(0,						emailMessage.Errors.Count);
		}
	}
}
