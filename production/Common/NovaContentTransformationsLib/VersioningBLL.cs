using Eliza.CloudX.Auth.AccessProvider;
using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess;
using Eliza.Nova.Common.NovaDataAccess.Applications;
using Eliza.Nova.Common.NovaDataAccess.Versioning;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.Versioning
{
	/// <summary>
	/// The Business Logic Layer for Versioning that supports the IVersioningAPI.
	/// </summary>
	/// <remarks>
	/// <para>Not designed for multithreaded cases. Create one per request.</para>
	/// </remarks>
	public class VersioningBLL
	{
		/// <summary>
		/// Instantiates this class.
		/// </summary>
		/// <param name="accessProvider">
		/// Services to learn about users, including the currently logged in user.</param>
		/// <param name="currentUserAgent">The current request's User Agent</param>
		/// <param name="currentUserIPAddress">The current request's IP address</param>
		public VersioningBLL(IAccessProvider accessProvider,
			string currentUserAgent, string currentUserIPAddress)
		{
			if (accessProvider == null)
				throw new ArgumentNullException(nameof(accessProvider));
			_accessProvider = accessProvider;
			CurrentMembershipProviderKey = accessProvider.ActiveMembershipProviderKey();
			CurrentUserAgent = currentUserAgent;
			CurrentUserIPAddress = currentUserIPAddress;
		}

		/// <summary>
		/// Instantiates this class.
		/// </summary>
		/// <param name="accessProvider">
		/// Services to learn about users, including the currently logged in user.</param>
		/// <param name="request">HttpRequest details that supply UserAgent
		/// and IP Address.</param>
		public VersioningBLL(IAccessProvider accessProvider, HttpRequest request) : 
			this(accessProvider, request.UserAgent, request.ServerVariables["REMOTE_ADDR"] )
		{
		}

		/// <summary>
		/// Services to learn about users, including the currently logged in user.
		/// </summary>
		protected IAccessProvider _accessProvider;

		/// <summary>
		/// The current MembershipProviderKey for the logged in user
		/// or null if none.
		/// </summary>
		/// <remarks>
		/// <para>This property is expected to be updated by the consumer of this class.
		/// It does not retrieve the value from the Auth project itself.</para>
		/// </remarks>
		public string CurrentMembershipProviderKey { get; private set; }

/// <summary>
/// The current request's User Agent
/// </summary>
		public string CurrentUserAgent { get; private set; }

/// <summary>
/// The current request's IP address
/// </summary>
		public string CurrentUserIPAddress { get; private set; }

#region CheckOutAndIn
		/// <summary>
		/// Checks out the application for the current logged in user.
		/// </summary>
		/// <param name="applicationId">The primary key to the Application.</param>
		/// <returns>Various states from CheckOutResult.</returns>
		public CheckOutResult CheckOut(int applicationId)
		{
			if (CurrentMembershipProviderKey == null)
				return CheckOutResult.UserLoggedOut;
			return AppCheckoutDataAccess.CheckOut(applicationId, 
				CurrentMembershipProviderKey, CurrentUserAgent, CurrentUserIPAddress);
		}

		/// <summary>
		/// Checks in the application for the current logged in user.
		/// </summary>
		/// <param name="applicationId">The primary key to the Application.</param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, a version is still created
		/// because we can create versions without release states.</param>
		/// <param name="description">Description about the new version.</param>
		/// <returns>When true, the check in succeeded. 
		/// When false, the user was not checked out and cannot continue.</returns>
		public bool CheckIn(int applicationId, int releaseStateId, string description)
		{
			if (CurrentMembershipProviderKey == null)
				return false;
			return CheckIn(applicationId, CurrentMembershipProviderKey, releaseStateId, description);
		}

		/// <summary>
		/// Ensures the application has no one checked out.
		/// Does not use the current logged in user, but instead
		/// the one already checked out.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, a version is still created
		/// because we can create versions without release states.</param>
		/// <param name="description">Usually internally generated to identify
		/// the user who forced the check in.</param>
		/// <returns>When true, successfully checked in. When false, either failed to check in
		/// or there was nothing to check in.</returns>
		public bool ForceCheckIn(int applicationId, int releaseStateId, string description)
		{
			AppCheckout appCheckout = AppCheckoutDataAccess.Get(applicationId);
			if ((appCheckout != null) && appCheckout.IsCheckedOut)
			{
				return CheckIn(applicationId, appCheckout.MembershipProviderKey, releaseStateId, description);
			}
			return false;
		}

		/// <summary>
		/// Checks in the application so long as the MembershipProviderKey
		/// matches the current logout and updates the version data.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="membershipProviderKey"></param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, a version is still created
		/// because we can create versions without release states.</param>
		/// <param name="description">Description about the new version.</param>
		/// <returns>When true, the check in succeeded. 
		/// When false, the user was not checked out and cannot continue.</returns>
		protected bool CheckIn(int applicationId, 
			string membershipProviderKey, int releaseStateId, string description)
		{
			CheckoutDetailsResult details = GetCheckOutDetails(applicationId);
			if (details.ChangedSinceCheckout)
				NewVersion(membershipProviderKey, applicationId, releaseStateId, description ?? String.Empty);
			return AppCheckoutDataAccess.CheckIn(applicationId, membershipProviderKey);
		}

		/// <summary>
		/// Determines if the application has a check out.
		/// </summary>
		/// <remarks>
		/// <para>There are 4 states that can be returned:</para>
		/// <para>* NotCheckedOut - no user has it checked out.</para>
		/// <para>* CheckedOut - A user has it checked out, but its not the 
		/// CurrentMembershipProviderKey user.</para>
		/// <para>* AlreadyCheckedOut - The CurrentMembershipProviderKey user 
		/// has it checked out, and are using the same browser useragent and IP address.</para>
		/// <para>* ChangedCheckedOut - The CurrentMembershipProviderKey user 
		/// has it checked out, and are using a different browser useragent or IP address.</para>
		/// </remarks>
		/// <param name="applicationId"></param>
		/// <returns>When true, it is checked out. When false, it is not.</returns>
		public CheckOutResult GetCheckOutState(int applicationId)
		{
			if (CurrentMembershipProviderKey == null)
				return CheckOutResult.UserLoggedOut;

			AppCheckout appCheckout = AppCheckoutDataAccess.Get(applicationId);
			if ((appCheckout == null) || (appCheckout.MembershipProviderKey == null))
				return CheckOutResult.NotCheckedOut;
			if (appCheckout.MembershipProviderKey != CurrentMembershipProviderKey)
				return CheckOutResult.CheckedOut;

			return (appCheckout.UserAgent == CurrentUserAgent) &&
						(appCheckout.UserIPAddress == CurrentUserIPAddress) ?
						CheckOutResult.AlreadyCheckedOut :
						CheckOutResult.ChangedCheckedOut;
		}

		/// <summary>
		/// Gets the AppCheckout object associated with the application.
		/// </summary>
		/// <remarks>
		/// <para>Useful to identify the supporting details from AppCheckout
		/// such as UserAgent and CheckoutTimestamp.</para>
		/// <para>However, it is up to the caller to resolve the UserName
		/// as this business logic class doesn't have that detail.</para>
		/// </remarks>
		/// <param name="applicationId"></param>
		/// <returns>The CheckoutDetailsResult object.</returns>
		public CheckoutDetailsResult GetCheckOutDetails(int applicationId)
		{
			AppCheckout appCheckout = AppCheckoutDataAccess.Get(applicationId);
			if ((appCheckout != null) && appCheckout.IsCheckedOut)
			{
				Application app = ApplicationDataAccess.Load(applicationId);
				return new CheckoutDetailsResult()
				{
					IsCheckedOut = true,
					MembershipProviderKey = appCheckout.MembershipProviderKey,
					UserName = "",
					CheckedOutTimestamp = appCheckout.CheckoutTimestamp,
					ChangedSinceCheckout = app.LastModified > appCheckout.CheckoutTimestamp
				};
			};
			return new CheckoutDetailsResult()
			{
				IsCheckedOut = false
			};
		}
#endregion

#region Versions
		/// <summary>
		/// Creates a new AppVersion entity based on the live application and modules data. 
		/// </summary>
		/// <remarks>
		/// <para></para>
		/// </remarks>
		/// <param name="membershipProviderKey">The user to associate with this new version.
		/// Their Display Name is actually written out (not this key.)</param>
		/// <param name="applicationId">The application for which to capture the version.</param>
		/// <param name="releaseStateId">The primary key to a Release State record
		/// to associate with the version. If 0, a version is still created
		/// because we can create versions without release states.</param>
		/// <param name="description">The description to associate with the version.</param>
		/// <returns>The record ID of the newly created AppVersion.</returns>
		public virtual int NewVersion(string membershipProviderKey, int applicationId, int releaseStateId, string description)
		{
			AppVersion appVersion = new AppVersion(applicationId);

			CompleteApplication completeApplication = new CompleteApplication(ApplicationDataAccess.Load(applicationId, true));

			appVersion.CaptureApplication(completeApplication);
			appVersion.Created = DateTime.UtcNow;
			appVersion.UserDisplayName = _accessProvider.GetDisplayName(membershipProviderKey);
			appVersion.ReleaseStateID = releaseStateId;
			appVersion.Description = description;
			return AppVersionDataAccess.New(appVersion);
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
		/// and has an AppVersionId of 0.
		/// Current is only created if its LastModified date is later than the latest version</param>
		/// <returns>The list of AppVersions.</returns>
		public IList<AppVersion> ListVersions(int applicationId, bool ascending, IncludeCurrentVersion includeCurrent)
		{
			IList<AppVersion> list = AppVersionDataAccess.List(applicationId, ascending);
			if (includeCurrent != IncludeCurrentVersion.No)
			{
				Application application = ApplicationDataAccess.Load(applicationId);
				// LastModified contains milliseconds. Created does not. Strip milliseconds
				DateTime lastModified = application.LastModified;
				if (lastModified == DateTime.MinValue)
					lastModified = DateTime.UtcNow;
				lastModified = new DateTime(lastModified.Year, lastModified.Month, lastModified.Day, 
					lastModified.Hour, lastModified.Minute, lastModified.Second, lastModified.Kind);
				if ((list.Count == 0) || (includeCurrent == IncludeCurrentVersion.Yes) || 
					(lastModified > list[0].Created))
				{
					string userName = application.LastModifiedUser ?? "[Unknown]";
					DateTime created = lastModified;
					CheckoutDetailsResult details = GetCheckOutDetails(applicationId);
					if (details.IsCheckedOut)
					{
						userName = this._accessProvider.GetDisplayName(details.MembershipProviderKey);
						created = details.CheckedOutTimestamp;
					}
					AppVersion current = new AppVersion(applicationId)
					{
						Created = created,
						VersionNumber = 0,
						UserDisplayName = userName,
						Description = "Work in progress. This has not been checked in.",
						ReleaseStateID = 0
					};
					list.Insert(0, current);
				}
			}
			return list;
		}

		/// <summary>
		/// Returns the AppVersion for the given ID.
		/// </summary>
		/// <param name="appVersionId"></param>
		/// <param name="lightweight">When false, include the Json representation of 
		/// the CompleteApplication. When true, omit CompleteApplication.</param>
		/// <returns></returns>
		public AppVersion GetVersion(int appVersionId, bool lightweight)
		{
			return AppVersionDataAccess.Load(appVersionId, lightweight);
		}

		/// <summary>
		/// Replaces the "current version" Application and its modules with data from the
		/// AppVersion record specified.
		/// </summary>
		/// <remarks>
		/// <para>Does nothing if the "current version" application is checked out.
		/// It will check out that live application while replacing to ensure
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
		public bool ReplaceCurrentVersion(int appVersionId, string reason)
		{
			AppVersion appVersion = AppVersionDataAccess.Load(appVersionId, false);
			if (appVersion == null)
				throw new ArgumentException($"The AppVersion record with id [{appVersionId}] is not found.");
			int applicationId = appVersion.ApplicationID;
			Application application = ApplicationDataAccess.Load(applicationId);
			if (application == null)
				throw new ArgumentException($"The Application record with id [{applicationId}] is not found.");
				 
			CheckOutResult cor = CheckOut(applicationId);
			if (cor != CheckOutResult.CheckedOut)	// if AlreadyCheckedOut, it is still an error
			{
				return false;
			}
			try
			{
				string formattedDate = appVersion.Created.ToLocalTime().ToString("MM/dd/yyyy h:mm tt");
				NewVersion(CurrentMembershipProviderKey, applicationId, 
					application.ReleaseStateId, 
					$"Reflects the data prior to restoring version {appVersion.VersionNumber} from {formattedDate} over it. Reason: {reason}");

				CompleteApplication completeApplication = appVersion.Application;
				ApplicationDataAccess.ReplaceCurrentVersion(completeApplication);

				appVersion.Restored = DateTime.UtcNow;
				AppVersionDataAccess.Save(appVersion);
			}
			finally
			{
				// does not allow creating a new version from the new live data.
				AppCheckoutDataAccess.CheckIn(applicationId, CurrentMembershipProviderKey);
			}

			return true;
		}

		/// <summary>
		/// Returns the next version number that will be assigned
		/// to a new version.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>Version number.</returns>
		public int PeekNextVersionNumber(int applicationId)
		{
			return AppVersionDataAccess.PeekNextVersionNumber(applicationId);
		}

		public int GetCurrentVersionNumber(int applicationId)
		{
			return AppVersionDataAccess.GetCurrentVersionNumber(applicationId);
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
		public IList<IDifferenceResult> CompareVersions(int earlierAppVersionId, int laterAppVersionId)
		{
			if (earlierAppVersionId == 0)
				throw new ArgumentException($"{nameof(earlierAppVersionId)} must not be 0.");
			AppVersion earlierAppVersion = GetVersion(earlierAppVersionId, false);
			if (earlierAppVersion == null)
				throw new ArgumentException($"The requested AppVersionID {earlierAppVersionId} is not found.");
			CompleteApplication earlier = null;
			earlier = earlierAppVersion.Application;

			CompleteApplication later = GetVersionCompleteApplication(laterAppVersionId, earlierAppVersion.ApplicationID);

			EntitySourceMakerFactory factory = new EntitySourceMakerFactory();
			EntityDifferencesAlgorithm entityDifferencesAlgorithm = new Common.EntityVersionComparison.EntityDifferencesAlgorithm();
			entityDifferencesAlgorithm.IncludeNoChangeInProperties = true;
			TreeDifferencesAlgorithm algorithm = new TreeDifferencesAlgorithm(factory,
				entityDifferencesAlgorithm);
			algorithm.IncludeNoChangeInTrees = true;


			EntityList earlierList = CompleteApplicationIntoEntityList(earlier, factory);
			EntityList laterList = CompleteApplicationIntoEntityList(later, factory);
			return algorithm.Differences(earlierList, laterList).ToList<IDifferenceResult>();
		}

		/// <summary>
		/// Creates an EntityList whose children are root nodes of elements 
		/// of an application. It includes Application Properties (which is
		/// found on the Application class), Modules, and Definitions.
		/// </summary>
		/// <param name="completeApplication"></param>
		/// <param name="factory"></param>
		/// <returns></returns>
		protected EntityList CompleteApplicationIntoEntityList(
			CompleteApplication completeApplication, EntitySourceMakerFactory factory)
		{
			EntityList list = new EntityList();
			IIdentityEntitySource applicationEntitySource = 
				(IIdentityEntitySource)factory.CreateEntitySource(
					completeApplication.Application.GetType(), completeApplication.Application, true);
			EntityWithChildrenNode node = new EntityWithChildrenNode(applicationEntitySource);
			if (applicationEntitySource is IEntitySourceWithChildren)
				node.PopulateChildren((IEntitySourceWithChildren)applicationEntitySource);
			list.Add(node);
			foreach (var item in completeApplication.Modules)
			{
				Module module = item.Value; 
				IIdentityEntitySource moduleEntitySource = 
					(IIdentityEntitySource)factory.CreateEntitySource(
						module.GetType(), module, true);
				node = new EntityWithChildrenNode(moduleEntitySource);
				if (moduleEntitySource is IEntitySourceWithChildren)
					node.PopulateChildren((IEntitySourceWithChildren)moduleEntitySource);
				list.Add(node);
			}

			ListOfDefinitionsEntitySourceMaker maker = new ListOfDefinitionsEntitySourceMaker();
			IdentityEntitySourceWithChildren definitionsEntitySource = (IdentityEntitySourceWithChildren)
				maker.Create(typeof(IList<Definition>), completeApplication.Application.Definitions.Values.ToList<Definition>(), factory);

			node = new EntityWithChildrenNode(definitionsEntitySource);
			node.PopulateChildren(definitionsEntitySource);
			list.Add(node);
			return list;
		}

		/// <summary>
		/// Creates a CompleteApp either from an actual AppVersion, or if appVersionID is 0,
		/// the "current version" which is the data from the Applications and Modules tables.
		/// </summary>
		/// <param name="appVersionID">The AppVersion ID to get. If 0,
		/// it gets the current version.</param>
		/// <param name="applicationId">The application ID associated with this request.</param>
		/// <returns></returns>
		protected CompleteApplication GetVersionCompleteApplication(int appVersionID, int applicationId)
		{
			CompleteApplication completeApp = null;
			if (appVersionID == 0)
			{
				completeApp = new CompleteApplication(ApplicationDataAccess.Load(applicationId, true));
			}
			else
			{
				AppVersion appVersion = GetVersion(appVersionID, false);
				if (appVersion == null)
					throw new ArgumentException($"The requested AppVersionID {appVersionID} is not found.");
				completeApp = appVersion.Application;
			}
			return completeApp;
		}

		protected Application LoadApplication(int applicationId)
		{
			return ApplicationDataAccess.Load(applicationId, true);
		}
		
		/// <summary>
		/// Converts the results of CompareVersions as JSON, respecting
		/// a requirement of the BaseValueHolderDifferenceResult class to use
		/// a custom ContractResolver.
		/// </summary>
		/// <param name="results"></param>
		/// <returns></returns>
		public string SerializeToJson(IList<IDifferenceResult> results)
		{
			JsonSerializerSettings settings = new JsonSerializerSettings
			{
//				TypeNameHandling = TypeNameHandling.Objects,
//				Binder = new ElizaSerializationBinder(),
				ContractResolver = ValueHoldingContractResolver.Singleton
			};
			settings.Converters.Add(new IsoDateTimeWithNullConverter());

			string json = JsonConvert.SerializeObject(results, 
				Newtonsoft.Json.Formatting.None, settings);
			return json;
		}

#endregion
	}

}
