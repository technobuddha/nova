using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using AngleSharp.Parser.Html;
using AngleSharp.Dom.Html;
using AngleSharp.Extensions;
using AngleSharp.Dom;
using Eliza.Nova.Common.NovaHtmlPreparation.HtmlResolvers;

using appcontent = Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.NovaHtmlPreparation.EmailApplication
{
	/// <summary>
	/// Generates an email based on the CompleteApplication, and inputs into its Generate method.
	/// </summary>
	public class EmailGenerator : IHtmlGenerator
	{
		public const string ErrorDataKeyModuleName			= "ModuleName";
		public const string ErrorDataKeyLanguageCode		= "LanguageCode";
		public const string DOCTYPE_html401_transitional	= "<!DOCTYPE HTML PUBLIC \"-//W3C//DTD HTML 4.01 Transitional//EN\" \"http://www.w3.org/TR/html4/loose.dtd\">";

		public EmailGenerator(CompleteApplication application, DefinitionResolver definitionResolver, IErrorHandler errorHandler)
		{
			if(application == null)											throw new ArgumentNullException(nameof(application));
			if(definitionResolver == null)									throw new ArgumentNullException(nameof(definitionResolver));
			if(!(application.Application is appcontent.EmailApplication))	throw new ArgumentException("Must be an EmailApplication", nameof(application));
			if (errorHandler == null)										throw new ArgumentNullException(nameof(errorHandler));

			this.Application		= application;
			this.DefinitionResolver	= definitionResolver;
			this.ErrorHandler		= errorHandler;
		}


		/// <summary>
		/// The Application that will be used for all calls to Generate().
		/// </summary>
		public		CompleteApplication			Application			{ get; private set; }

		protected	appcontent.EmailApplication EmailApplication	{ get { return (appcontent.EmailApplication)this.Application.Application; } }

		/// <summary>
		/// Resolves values from definition names.
		/// </summary>
		public		DefinitionResolver			DefinitionResolver	{ get; private set; }

		/// <summary>
		/// Called to process an IErrorDetails object after an error occurs.
		/// </summary>
		public		IErrorHandler				ErrorHandler		{ get; private set; }

		/// <summary>
		/// Normally EmailMessage.BodyAsHtml includes html, head, and body tags along with the actual content.
		/// Set to false to omit those tags and only have the innerHtml of the body tag.
		/// </summary>
		public		bool						BodyInnerHtmlOnly	{ get; set; } = false;

		/// <summary>
		/// Determines if the &lt;!DOCTYPE&gt; tag is included in EmailMessage.BodyAsHtml.
		/// Does not apply when BodyInnerHtmlOnly is false or if the html source lacks a DocType tag.
		/// </summary>
		public		bool						IncludeDocTypeTag	{ get; set; } = true;

		/// <summary>
		/// Indicates that the From field is expected.
		/// </summary>
		public		bool						IncludeFrom			{ get; set; } = true;

		/// <summary>
		/// Indicates that the Subject field is expected.
		/// </summary>
		public		bool						IncludeSubject		{ get; set; } = true;

		/// <summary>
		/// Indicates that the Preheader element is expected.
		/// </summary>
		/// <remarks>
		/// A "Preheader" is not a real field on an email. Instead it is content injected into
		/// the HTML body at the beginning that the email client extracts and shows in an
		/// abbreviated form. Our Email generator will inject this text just after the body tag,
		/// enclosed by some HTML that hides it from the visual content.
		/// </remarks>
		public		bool						IncludePreheader	{ get; set; } = true;

		/// <summary>
		/// Generate the PlainText version of the content.
		/// </summary>
		public		bool						IncludePlainText	{ get; set; } = true;

		/// <summary>
		/// Returns a prepared email message, using definitionValueResolver to customize the content
		/// of any body, from or subject field.
		/// </summary>
		/// <param name="moduleName">Required. Case sensitive match to the module name that will be used for fields in EmailMessage.</param>
		/// <param name="languageCode">Required. Case sensitive match to the language code to select the language template for fields in EmailMessage.
		/// Code examples: 'en', 'sp', 'dm'.</param>
		/// <returns></returns>
		/// <exception cref="Exception">Any exception that stopped generation. Some will be due to ErrorMode=StopOnError, but there
		/// are cases not handled by HtmlResolvers, such as errors in From and Subject resolution.</exception>
		public EmailMessage Generate(string moduleName, string languageCode)
		{
			EmailModule module = (EmailModule)this.Application.Modules.Values.FirstOrDefault((m) => m.Name == moduleName);
			if(module == null)
				throw new ArgumentException($"{moduleName} not found.", nameof(moduleName));
			if(this.EmailApplication.Languages.FirstOrDefault((lc) => lc == languageCode) == null)
				throw new ArgumentException($"{languageCode} not found.", nameof(languageCode));

			EmailMessage emailMessage = new EmailMessage();
			if (IncludeFrom)
				AssignFrom(module, languageCode, emailMessage);
			if (IncludeSubject)
				AssignSubject(module, languageCode, emailMessage);
			AssignBodyFromHtml(module, languageCode, emailMessage);
			if (IncludePlainText)
				AssignBodyAsText(module, languageCode, emailMessage);

			return emailMessage;
		}
		private void GetLanguageData(EmailModule module, string languageCode, out EmailModuleLanguage fromModule, out EmailLanguage fromApp)
		{
			EmailModuleLanguage temp;
			if (module.LanguageData != null && module.LanguageData.TryGetValue(languageCode, out temp))
				fromModule = temp;
			else
				fromModule = null;
			EmailLanguage temp2;
			if (this.EmailApplication.LanguageData != null && this.EmailApplication.LanguageData.TryGetValue(languageCode, out temp2))
				fromApp = temp2;
			else
				fromApp = null;
		}

		/// <summary>
		/// Prepares the value for the From field.
		/// </summary>
		/// <remarks>
		/// <para>If the languagecode could not be used to resolve and it is not the default,
		/// this will try again using the default languagecode before failing with an error.</para>
		/// <para>ErrorDetails has Source="From", Data.ModuleName, Data.LanguageCode, and Message=Exception.Message.</para>
		/// </remarks>
		/// <param name="module"></param>
		/// <param name="languageCode"></param>
		/// <returns></returns>
		protected void AssignFrom(EmailModule module, string languageCode, EmailMessage emailMessage)
		{
			EmailLanguage fromApp;
			EmailModuleLanguage fromModule;
			GetLanguageData(module, languageCode, out fromModule, out fromApp);
			try
			{
				string resolved = "";
				if (fromModule != null && fromModule.FromField != null)
					resolved = fromModule.FromField.Display(DefinitionResolver);
				if (String.IsNullOrWhiteSpace(resolved) && (fromApp != null) && (fromApp.FromField != null))
					resolved = fromApp.FromField.Display(DefinitionResolver);
				if (String.IsNullOrWhiteSpace(resolved))
				{
					if (languageCode != this.EmailApplication.DefaultLanguage)
						AssignFrom(module, this.EmailApplication.DefaultLanguage, emailMessage);   //!!RECURSION
					else
						throw new HtmlGeneratorException("No value for From field found.");
				}
				else
				{
					string displayName = this.GetFromDisplayName(module, languageCode, emailMessage);
					if (!String.IsNullOrWhiteSpace(displayName))
						resolved = $"{displayName} <{resolved}>";
					emailMessage.From = resolved;
				}
			}
			catch (Exception ex)
			{
				IErrorDetails errorDetails = new ErrorDetails("From", ex.Message);
				errorDetails.Data.Add(ErrorDataKeyModuleName, module.Name);
				errorDetails.Data.Add(ErrorDataKeyLanguageCode, languageCode);
				this.ErrorHandler.Report(errorDetails, emailMessage.Errors);
			}
		}

		/// <summary>
		/// Prepares the value for the From field.
		/// </summary>
		/// <remarks>
		/// <para>If the languagecode could not be used to resolve and it is not the default,
		/// this will try again using the default languagecode before failing with an error.</para>
		/// <para>ErrorDetails has Source="From", Data.ModuleName, Data.LanguageCode, and Message=Exception.Message.</para>
		/// </remarks>
		/// <param name="module"></param>
		/// <param name="languageCode"></param>
		/// <returns></returns>
		protected string GetFromDisplayName(EmailModule module, string languageCode, EmailMessage emailMessage)
		{
			EmailLanguage fromApp;
			EmailModuleLanguage fromModule;
			GetLanguageData(module, languageCode, out fromModule, out fromApp);
			try
			{
				string resolved = "";
				if (fromModule != null && fromModule.FromDisplayName != null)
					resolved = fromModule.FromDisplayName.Display(DefinitionResolver);
				if (String.IsNullOrWhiteSpace(resolved) && (fromApp != null) && (fromApp.FromDisplayName != null))
					resolved = fromApp.FromDisplayName.Display(DefinitionResolver);
				if (String.IsNullOrWhiteSpace(resolved))
				{
					if (languageCode != this.EmailApplication.DefaultLanguage)
						GetFromDisplayName(module, this.EmailApplication.DefaultLanguage, emailMessage);   //!!RECURSION
					else
						return String.Empty;
				}
				else
					return resolved;
			}
			catch (Exception ex)
			{
				IErrorDetails errorDetails = new ErrorDetails("From", ex.Message);
				errorDetails.Data.Add(ErrorDataKeyModuleName, module.Name);
				errorDetails.Data.Add(ErrorDataKeyLanguageCode, languageCode);
				this.ErrorHandler.Report(errorDetails, emailMessage.Errors);
			}
			return String.Empty;
		}

		/// <summary>
		/// Prepares the value for the Subject field.
		/// </summary>
		/// <param name="module"></param>
		/// <param name="languageCode"></param>
		/// <returns></returns>
		protected void AssignSubject(EmailModule module, string languageCode, EmailMessage emailMessage)
		{
			EmailLanguage fromApp;
			EmailModuleLanguage fromModule;
			GetLanguageData(module, languageCode, out fromModule, out fromApp);
			try
			{
				string resolved = "";
				if (fromModule != null && fromModule.SubjectLine != null)
					resolved = fromModule.SubjectLine.Display(DefinitionResolver);
				if (String.IsNullOrWhiteSpace(resolved) && (fromApp != null) && fromApp.SubjectLine != null)
					resolved = fromApp.SubjectLine.Display(DefinitionResolver);
				if (String.IsNullOrWhiteSpace(resolved))
				{
					if (languageCode != this.EmailApplication.DefaultLanguage)
						AssignSubject(module, this.EmailApplication.DefaultLanguage, emailMessage);   //!!RECURSION
					else
						throw new HtmlGeneratorException("No value for Subject field found.");
				}
				else
					emailMessage.Subject = resolved;
			}
			catch (Exception ex)
			{
				IErrorDetails errorDetails = new ErrorDetails("Subject", ex.Message);
				errorDetails.Data.Add(ErrorDataKeyModuleName, module.Name);
				errorDetails.Data.Add(ErrorDataKeyLanguageCode, languageCode);
				this.ErrorHandler.Report(errorDetails, emailMessage.Errors);
			}
		}

		/// <summary>
		/// Prepares the value for the Preheader field.
		/// This is limited to the original requested language, unlike Subject and Email address
		/// which fall back to the default langauge.
		/// </summary>
		/// <param name="module"></param>
		/// <param name="languageCode"></param>
		/// <returns></returns>
		protected string GetPreheader(EmailModule module, string languageCode, EmailMessage emailMessage)
		{
			EmailLanguage fromApp;
			EmailModuleLanguage fromModule;
			GetLanguageData(module, languageCode, out fromModule, out fromApp);
			try
			{
				string resolved = "";
				if (fromModule != null && fromModule.Preheader != null)
					resolved = fromModule.Preheader.Display(DefinitionResolver);
				if (String.IsNullOrWhiteSpace(resolved) && (fromApp != null) && fromApp.Preheader != null)
					resolved = fromApp.Preheader.Display(DefinitionResolver);
				return !String.IsNullOrWhiteSpace(resolved) ? resolved : String.Empty;
			}
			catch (Exception ex)
			{
				IErrorDetails errorDetails = new ErrorDetails("Preheader", ex.Message);
				errorDetails.Data.Add(ErrorDataKeyModuleName, module.Name);
				errorDetails.Data.Add(ErrorDataKeyLanguageCode, languageCode);
				this.ErrorHandler.Report(errorDetails, emailMessage.Errors);
			}
			return String.Empty;
		}

		/// <summary>
		/// Returns an IHtmlDocument based on language specific HtmlContent and with HtmlResolvers applied.
		/// </summary>
		/// <param name="module"></param>
		/// <param name="languageCode"></param>
		/// <param name="emailMessage"></param>
		/// <returns></returns>
		protected virtual IHtmlDocument PrepareHtmlDocument(EmailModule module, string languageCode, EmailMessage emailMessage)
		{
			string htmlContent = "";
			if (!module.HtmlContent.TryGetValue(languageCode, out htmlContent))
				throw new ArgumentException($"{languageCode} not found in the HtmlContent of the module.", nameof(languageCode));

			HtmlParser htmlParser = new HtmlParser();
			IHtmlDocument htmlDocument = htmlParser.Parse(htmlContent);
			if (this.HtmlResolvers != null)
				foreach (IHtmlResolver htmlResolver in this.HtmlResolvers)
					htmlResolver.Resolve(htmlDocument.DocumentElement, htmlDocument, emailMessage.Errors);
			return htmlDocument;
		}

		/// <summary>
		/// Assigns the Module's language specific htmlContent into the BodyAsHtml.
		/// Uses HtmlResolvers to prepare the content.
		/// </summary>
		/// <param name="module"></param>
		/// <param name="languageCode"></param>
		/// <param name="emailMessage"></param>
		protected void AssignBodyFromHtml(EmailModule module, string languageCode, EmailMessage emailMessage)
		{
			this._textDestinationResolver.DiscardName = "text";
			IHtmlDocument htmlDocument = PrepareHtmlDocument(module, languageCode, emailMessage);

			if (this.IncludePreheader)
			{
				string preheader = GetPreheader(module, languageCode, emailMessage);
				if (!String.IsNullOrWhiteSpace(preheader))
				{
					IElement preheaderElement = htmlDocument.CreateElement("div");
					preheaderElement.SetAttribute("style", "display:none;font-size:1px; line-height:1px; color:#FFFFFF; font-family:Sans-serif; max-height:0px; max-width:0px; overflow:hidden; mso-hide:all; opacity: 0; overflow: hidden;");
					preheaderElement.TextContent = preheader;
					IElement body = htmlDocument.QuerySelector("body");
					body.InsertElement<IElement>(preheaderElement, body.FirstElementChild);
				}
			}

			emailMessage.BodyAsHtml = GetBodyAsHtml(htmlDocument);
		}

		protected virtual string GetBodyAsHtml(IHtmlDocument htmlDocument)
		{
			if (this.BodyInnerHtmlOnly)
				return htmlDocument.QuerySelector("body").InnerHtml;
			StringBuilder sb = new StringBuilder();
			if (this.IncludeDocTypeTag)
			{
				sb.Append(htmlDocument.Doctype != null ? htmlDocument.Doctype.ToHtml() : DOCTYPE_html401_transitional);
				sb.Append("\n");
			}
			sb.Append(htmlDocument.DocumentElement.OuterHtml);
			return sb.ToString();
		}

		/// <summary>
		/// Assigns the Module's language specific content into the BodyAsText.
		/// Uses HtmlResolvers to prepare the content.
		/// </summary>
		/// <remarks>
		/// <para>In this implementation, we just use the resolved BodyAsHtml as a source, converting it to its innerText,
		/// plus replace br tags with linefeeds.</para>
		/// </remarks>
		/// <param name="module"></param>
		/// <param name="languageCode"></param>
		/// <param name="emailMessage"></param>
		protected void AssignBodyAsText(EmailModule module, string languageCode, EmailMessage emailMessage)
		{
			this._textDestinationResolver.DiscardName = "html";
			IHtmlDocument htmlDocument = PrepareHtmlDocument(module, languageCode, emailMessage);
			emailMessage.BodyAsPlainText = GetBodyAsPlainText(htmlDocument);

		}

		protected enum EndsInType
		{
			Normal,
			Space,
			Linefeed
		}

		protected virtual string GetBodyAsPlainText(IHtmlDocument htmlDocument)
		{
			IElement body = htmlDocument.QuerySelector("body");
			if (body != null)
			{
				StringBuilder sb = new StringBuilder();
				AddToPlainText(body.ChildNodes, sb, EndsInType.Normal);
				return sb.ToString();
			}
			return String.Empty;

		}

		/// <summary>
		/// 
		/// </summary>
		/// <param name="children"></param>
		/// <param name="sb"></param>
		/// <param name="previousEndsIn"></param>
		/// <returns>When true, the last character added was whitespace.</returns>
		protected virtual EndsInType AddToPlainText(INodeList children, StringBuilder sb, EndsInType previousEndsIn)
		{
			EndsInType endsWith = EndsInType.Normal;
			foreach (INode child in children)
			{
				switch (child.NodeType)
				{
					case NodeType.Text:
						endsWith = AppendText(child.NodeValue, sb, endsWith);
						break;
					case NodeType.Element:
						endsWith = AppendElementNode(child, sb, endsWith);
						break;
				}
			}
			return endsWith;
		}

		/// <summary>
		/// Strips out leading and trailing whitespace, leaving no more than one space
		/// character before or after.
		/// </summary>
		/// <remarks>
		/// <para>Space character is added before only if previousEndsInWhitespace was false.</para>
		/// <para>Space character is added after if any whitespace already exists.</para>
		/// <para>All linefeeds are removed on the ends. The only way for linefeeds to appear
		/// in plain text is from br and p tags.</para>
		/// </remarks>
		/// <param name="original"></param>
		/// <param name="sb"></param>
		/// <param name="previousEndsIn"></param>
		/// <returns></returns>
		private EndsInType AppendText(string original, StringBuilder sb, EndsInType previousEndsIn)
		{
			string textToOutput = original;
			textToOutput = textToOutput.Trim(' ', '\n', '\r', '\t');	// trim normally removes ASCII 160. That is a &nbsp; which we must keep
			if (textToOutput.Length == 0)
				return previousEndsIn;
			textToOutput = textToOutput.Replace("\n\r", " ").Replace("\n", " ");	// inner linefeeds become spaces
			if (previousEndsIn != EndsInType.Space)
				if (original.StartsWith(" "))
					textToOutput = " " + textToOutput;
			EndsInType endsWith = EndsInType.Space;
			if ((original.Length > 1) && (original.EndsWith(" ") || original.EndsWith("\n") || original.EndsWith("\r")))
				textToOutput = textToOutput + " ";
			else
				endsWith = EndsInType.Normal;
			sb.Append(textToOutput);
			return endsWith;
		}

		/// <summary>
		/// Adds linefeeds only for br tags and after closing p tags.
		/// </summary>
		/// <param name="child"></param>
		/// <param name="sb"></param>
		/// <param name="previousEndsIn"></param>
		/// <returns></returns>
		private EndsInType AppendElementNode(INode child, StringBuilder sb, EndsInType previousEndsIn)
		{
			string[] tagsFollowedByReturn = { "p", "tr", "li", "center" }; // currently omits div because it may be used by inline formatting
			string tagName = child.NodeName.ToLowerInvariant();
			if (tagName == "br")
			{
				sb.Append("\n");
				return EndsInType.Linefeed;
			}
			EndsInType endsIn = EndsInType.Normal;
			if (child.ChildNodes.Length > 0)
			{
			// fully discard any p tag that only has whitespace, including &nbsp; because these are generated by ckeditor.
				if (tagName == "p")
				{
					if ((child.ChildNodes.Length == 1) && (child.ChildNodes[0].NodeType == NodeType.Text) && (child.ChildNodes[0].NodeValue.Trim().Length == 0))
						return previousEndsIn;
				}
				endsIn = AddToPlainText(child.ChildNodes, sb, previousEndsIn);
			}
			else
				endsIn = AppendText(child.TextContent, sb, previousEndsIn);
			if (tagsFollowedByReturn.Contains(tagName))
			{
				sb.Append("\n");
			// <p> tags should form 2 linefeeds, but only add one if the previous ends in a linefeed
			// or the child contents existed without a trailing linefeed
				if ((tagName == "p") && ((previousEndsIn != EndsInType.Linefeed) || (endsIn != EndsInType.Linefeed)))
					sb.Append("\n");
				endsIn = EndsInType.Linefeed;

			}

			// if the display text of an a tag differs from its URL, also output the URL
			if (child is IHtmlAnchorElement)
			{
				string inner = ((IHtmlAnchorElement)child).InnerHtml.Trim().ToLowerInvariant();
				string url = ((IHtmlAnchorElement)child).Href.Trim();
				// Anchor sharp adds a trailing slash before the ?. We don't normally want that as its rare for users to set up this way
				url = url.Replace("/?", "?");
				if (url.EndsWith("/"))  // similar issue
					url = url.Remove(url.Length - 1, 1);
				if (inner != url.ToLowerInvariant())
				{
					if (endsIn != EndsInType.Space)
						sb.Append(" ");
					sb.Append("(");
					sb.Append(url);
					sb.Append(")");
					if (endsIn == EndsInType.Space)
						sb.Append(" ");
				}
			}

			return endsIn;
		}

		protected List<IHtmlResolver> HtmlResolvers;

		private ElizaTextDestinationHtmlResolver _textDestinationResolver = new ElizaTextDestinationHtmlResolver();

		public void RegisterHtmlResolver(IHtmlResolver resolver)
		{
			resolver.Owner = this;
			if (this.HtmlResolvers == null)
				this.HtmlResolvers = new List<IHtmlResolver>();
			this.HtmlResolvers.Add(resolver);
		}

		/// <summary>
		/// Call explicitly to use the default resolvers.
		/// </summary>
		public void RegisterDefaultResolvers()
		{
			this.RegisterHtmlResolver(_textDestinationResolver);
			this.RegisterHtmlResolver(new ElizaDefinitionHtmlResolver());
			this.RegisterHtmlResolver(new ElizaConditionHtmlResolver());
			this.RegisterHtmlResolver(new ElizaLinkHtmlResolver());
		}
	}
}
