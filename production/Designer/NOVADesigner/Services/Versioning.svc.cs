using Eliza.CloudX.Auth.AccessProvider;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.NovaContentTransformationsLib.Versioning;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using System;
using System.Collections.Generic;
using System.ServiceModel.Activation;
using System.ServiceModel.Web;
using System.Text;
using System.Web;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	/// <summary>
	/// WCF API for Versioning actions, including Checkout/in.
	/// </summary>
	/// <remarks>
	/// <para>This is a wrapper around the business logic class VersioningBLL.</para>
	/// <para>It interacts with the IAccessProvider class to get the current logged in user.</para>
	/// </remarks>
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Versioning : IVersioningAPI
	{
		private IAccessProvider _businessLogic = AccessProviderManager.Provider;

		/// <summary>
		/// Creates the VersioningBLL for the current request.
		/// </summary>
		/// <returns></returns>
		protected VersioningBLL CreateVersioningBLLForRequest()
		{
			return (HttpContext.Current != null) ?
				new VersioningBLL(_businessLogic, HttpContext.Current.Request) :
				new VersioningBLL(_businessLogic, "Unknown", "0.0.0.0");
		}
		/// <summary>
		/// Checks out the application for the current logged in user.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>Different values depending on CheckOutResult.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public CheckOutResult CheckOut(int applicationId)
		{
			VersioningBLL bll = CreateVersioningBLLForRequest();

			return bll.CheckOut(applicationId);
		}

		/// <summary>
		/// Checks in the application for the current logged in user.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, no version is created.</param>
		/// <param name="description">Description about the new version.</param>
		/// <returns>When true, the check in succeeded.
		/// When false, the user was not checked out and cannot continue.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public bool CheckIn(int applicationId, int releaseStateId, string description)
		{
			VersioningBLL bll = CreateVersioningBLLForRequest();
			return bll.CheckIn(applicationId, releaseStateId, description);
		}


		/// <summary>
		/// Ensures the application has no one checked out.
		/// Does not use the current logged in user, but instead
		/// the one already checked out.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, no version is created.</param>
		/// <returns>When true, successfully checked in. When false, either failed to check in
		/// or there was nothing to check in.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public bool ForceCheckIn(int applicationId, int releaseStateId)
		{
			string description = String.Format("Checked in by {0}",
				_businessLogic.GetDisplayName(_businessLogic.ActiveMembershipProviderKey()));
			VersioningBLL bll = CreateVersioningBLLForRequest();
			return bll.ForceCheckIn(applicationId, releaseStateId, description);
		}

		/// <summary>
		/// Determines if the application has a check out,
		/// regardless of the user.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>When true, it is checked out.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public CheckOutResult GetCheckOutState(int applicationId)
		{
			VersioningBLL bll = CreateVersioningBLLForRequest();
			return bll.GetCheckOutState(applicationId);
		}

		/// <summary>
		/// Gets the AppCheckout object associated with the application.
		/// </summary>
		/// <remarks>
		/// <para>Useful to identify the supporting details from AppCheckout
		/// such as UserAgent and CheckoutTimestamp.</para>
		/// </remarks>
		/// <param name="applicationId"></param>
		/// <returns>The AppCheckout object. If there is no checked out user,
		/// it returns null.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public CheckoutDetailsResult GetCheckOutDetails(int applicationId)
		{
			VersioningBLL bll = CreateVersioningBLLForRequest();
			CheckoutDetailsResult result = bll.GetCheckOutDetails(applicationId);
			if (result.IsCheckedOut)
				result.UserName = _businessLogic.GetDisplayName(result.MembershipProviderKey);
			return result;
		}

		/// <summary>
		/// Creates a new AppVersion entity based on the live application and modules data.
		/// </summary>
		/// <remarks>
		/// <para></para>
		/// </remarks>
		/// <param name="applicationId">The application for which to capture the version.</param>
		/// <param name="releaseStateId">The release state associated with the version.</param>
		/// <param name="description">The description to associate with the version.</param>
		/// <returns>The record ID of the newly created AppVersion.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public int NewVersion(int applicationId, int releaseStateId, string description)
		{
			if (releaseStateId > 0)
			{
/*!!PENDING: Need ReleaseState property to be converted into ReleaseStateID as an integer.
				Application application = ApplicationFactory.Load(applicationId);
				if (application.ReleaseState != releaseStateId)
				{
					application.ReleaseState = releaseStateId;
					ApplicationFactory.Save(application);
				}
*/
				VersioningBLL bll = CreateVersioningBLLForRequest();
				return bll.NewVersion(_businessLogic.ActiveMembershipProviderKey(), applicationId, releaseStateId, description);

			}
			return 0;
		}

		/// <summary>
		/// Returns a list of all versions for the give application, either
		/// in descending or ascending order.
		/// </summary>
		/// <param name="applicationId">The application id whose versions are requested.</param>
		/// <param name="ascending">When false, use descending order, which is date newest
		/// to oldest. When true, use ascending order.</param>
		/// <param name="includeCurrent">When true, include the current version,
		/// which is not an actual AppVersion. So it is created on the fly
		/// and has an AppVersionId of 0.</param>
		/// <returns>The list of AppVersions.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public IList<AppVersion> ListVersions(int applicationId, bool ascending, IncludeCurrentVersion includeCurrent)
		{
//			if ((includeCurrent < 0) || (includeCurrent > 2))
//				throw new ArgumentException("includeCurrent values must be 0, 1, 2");
			VersioningBLL bll = CreateVersioningBLLForRequest();
			return bll.ListVersions(applicationId, ascending, (IncludeCurrentVersion)includeCurrent);
		}

		/// <summary>
		/// Returns the AppVersion for the given ID.
		/// </summary>
		/// <param name="appVersionId"></param>
		/// <param name="lightweight">When false, include the Json representation of
		/// the CompleteApplication. When true, omit CompleteApplication.</param>
		/// <returns>The AppVersion representation.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public AppVersion GetVersion(int appVersionId, bool lightweight)
		{
			AppVersion appVersion = AppVersionDataAccess.Load(appVersionId, lightweight);
/*
			if (appVersion == null)
				// Our standard is to return null instead of report a 404
*/
			return appVersion;
		}

		/// <summary>
		/// Replaces the "current version" Application and its modules with data from the
		/// AppVersion record specified.
		/// </summary>
		/// <remarks>
		/// <para>Does nothing if the "current version" application is checked out.
		/// It will check out that "current version" application while replacing to ensure
		/// others cannot edit it. It is checked in once completed.</para>
		/// <para>The entire Application and Module records can be overwritten verbatim
		/// as the version data contains the original primary key IDs.</para>
		/// <para>A new version is created from the live data before it is overwritten.</para>
		/// <para>Assumes that Modules previously deleted that are to be restored
		/// exist so that overwriting unhides them.</para>
		/// </remarks>
		/// <param name="appVersionId">The key to the AppVersion record to restore.</param>
		/// <param name="reason">A reason for replacing the "current version" data.</param>
		/// <returns>When true, the process was successful.
		/// When false, usually it means that check out failed.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public bool ReplaceCurrentVersion(int appVersionId, string reason)
		{
			VersioningBLL bll = CreateVersioningBLLForRequest();
			return bll.ReplaceCurrentVersion(appVersionId, reason);
		}

		/// <summary>
		/// Returns the next version number that will be assigned
		/// to a new version.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>Version number.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public int PeekNextVersionNumber(int applicationId)
		{
			VersioningBLL bll = CreateVersioningBLLForRequest();
			return bll.PeekNextVersionNumber(applicationId);
		}

		/// <summary>
		/// Returns the next version number that will be assigned
		/// to a new version.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>Version number.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public int GetCurrentVersionNumber(int applicationId)
		{
			VersioningBLL bll = CreateVersioningBLLForRequest();
			return bll.GetCurrentVersionNumber(applicationId);
		}

		/// <summary>
		/// Compares the content of two versions using the EntityVersionComparison system.
		/// </summary>
		/// <remarks>
		/// <para>Its results are a tree that includes differences and unchanged elements,
		/// useful to build a complete representation of the data.</para>
		/// </remarks>
		/// <param name="earlierAppVersionId">The ID of an AppVersion record
		/// that represents the earlier of the two versions.</param>
		/// <param name="laterAppVersionId">The ID of an AppVersion record
		/// that represents the later of the two versions. Pass 0 to
		/// request "current version", which gets its data from the Application record,
		/// instead of an AppVersion record.</param>
		/// <returns>A representation of differences and unchanged elements
		/// as generated by the EntityVersionComparison system.</returns>
		[WebInvoke(Method = "POST", RequestFormat = WebMessageFormat.Json, ResponseFormat = WebMessageFormat.Json, BodyStyle = WebMessageBodyStyle.WrappedRequest)]
		public System.ServiceModel.Channels.Message CompareVersions(int earlierAppVersionId, int laterAppVersionId)
		{
			VersioningBLL bll = CreateVersioningBLLForRequest();
			IList<IDifferenceResult> differenceResults = bll.CompareVersions(earlierAppVersionId, laterAppVersionId);

			return WebOperationContext.Current.CreateTextResponse
			(	bll.SerializeToJson( differenceResults),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);

		}

	}
}
