using Eliza.CloudX.Auth;
using Eliza.CloudX.Auth.AccessProvider;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Runtime.Serialization;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Web;
using System.Text;
using System.Web;
using System.Web.Security;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	/// <summary>
	/// WCF service definition for access to data. Includes
	/// authentication and authorization.
	/// </summary>
	/// <remarks>
	/// <para>This is a wrapper around the business logic class, also called Access.</para>
	/// <para>Http requests are expected to contain the X-ClientSessionToken in the header.
	/// That comes from using the HttpHeaderBasedSesssionIDManager with ASP.NET Session State
	/// and having your client get the session through Access.InitializeSession.</para>
	/// </remarks>
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Access : IAccess
	{
		private IAccessProvider _businessLogic = AccessProviderManager.Provider;

		/// <summary>
		/// Called when the consumer starts a session (effectively
		/// when the app starts up). It returns a unique session token
		/// that the caller will pass in the http request headers of
		/// later API calls.
		/// </summary>
		/// <remarks>
		/// <para>This is the ONLY API request that doesn't need the Http Request header
		/// X-ClientSessionToken setup as its task is to initialize that value
		/// for the first API request by the client.</para>
		/// </remarks>
		/// <returns>A unique client Session ID, which is a Guid</returns>
		[WebInvoke(Method = "POST", ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.Bare)]
		public string InitializeSession()
		{
			return _businessLogic.InitializeSession();
		}

		/// <summary>
		/// Attempts to login with the given user credentials.
		/// </summary>
		/// <param name="args">The various parameters for this function.</param>
		/// <returns>Details about success or failure of the attempt.
		/// If successful, details about the user and session are returned.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle= WebMessageBodyStyle.Bare)]
		public LoginResponse Login(LoginRequest args)
		{
			return _businessLogic.Login(args);
		}

		/// <summary>
		/// Attempts to login using the current ASP.NET forms authentication auth cookie.
		/// </summary>
		/// <remarks>
		/// <para>Login happens when there is a valid auth cookie that matches to a membership user.</para>
		/// </remarks>
		/// <returns>Details about success or failure of the attempt.
		/// If successful, details about the user and session are returned.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json)]
		public LoginResponse AutoLogin()
		{
			return _businessLogic.AutoLogin();
		}

		/// <summary>
		/// Logs out the current user identified by their ASP.NET forms authentication cookie.
		/// </summary>
		/// <remarks>
		/// <para>Safe to call even if there is current cookie.</para>
		/// </remarks>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json)]
		public void Logout()
		{
			_businessLogic.Logout();
		}

		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json)]
		public KeepSessionAliveResponse KeepSessionAlive()
		{
			return _businessLogic.KeepSessionAlive();
		}

		/// <summary>
		/// Determines if the authenticated user has rights to use a specific operation
		/// against a feature or piece of data.
		/// </summary>
		/// <param name="args">The various parameters for this function.</param>
		/// <returns>If the ErrorCode is 0, access is authorized.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.Bare)]
		public AuthorizedResponse Authorized(AuthorizedRequest args)
		{
			return _businessLogic.Authorized(args);
		}

		/// <summary>
		/// Exposes the currently logged in user's MembershipProviderKey.
		/// </summary>
		/// <remarks>
		/// <para>Some MembershipProviderKeys are not strings. This expects
		/// a string, and asks the MembershipProviderKey to apply its 
		/// encoding to get the string.</para>
		/// </remarks>
		/// <returns>The MembershipProviderKey or null if no login exists.</returns>
		public string ActiveMembershipProviderKey()
		{
			return _businessLogic.ActiveMembershipProviderKey();
		}


	}
}
