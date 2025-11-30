using Eliza.CloudX.Auth.AccessProvider.Web;
using Eliza.Nova.Common.NovaDataAccess.AudioPrompts;
using Eliza.Nova.Common.NovaDataAccess.Genders;
using Eliza.Nova.Common.NovaDataAccess.Grammars;
using Eliza.Nova.Common.NovaDataAccess.Languages;
using Eliza.Nova.Common.NovaDataAccess.ReleaseStates;
using Eliza.Nova.Common.NovaDataAccess.VoiceTalents;
using System;
using System.Web;

namespace Eliza.CloudX.InteractionDesignerUI
{
    public class Global : HttpApplication
	{
		protected void Application_Start(object sender, EventArgs e)
		{
			AudioPromptDataAccess.LoadCache();
			GenderDataAccess.LoadCache();
			LanguageDataAccess.LoadCache();
			VoiceTalentDataAccess.LoadCache();
			GrammarDataAccess.LoadCache();
            ReleaseStateDataAccess.LoadCache();
		}

		protected void Session_Start(object sender, EventArgs e)
		{

		}

		protected void Application_BeginRequest(object sender, EventArgs e)
		{
			HttpApplication context = (HttpApplication)sender;
			context.Response.SuppressFormsAuthenticationRedirect = true;    // this requires .net 4.5
		}

		protected void Application_AuthenticateRequest(object sender, EventArgs e)
		{

		}
		protected void Application_EndRequest(Object sender, EventArgs e)
		{
			HttpApplication context = (HttpApplication)sender;
			HttpHeaderBasedSessionIDManager.AddPublicTokenToResponse(context.Context);
		}

		protected void Application_Error(object sender, EventArgs e)
		{

		}

		protected void Session_End(object sender, EventArgs e)
		{

		}

		protected void Application_End(object sender, EventArgs e)
		{

		}
	}
}