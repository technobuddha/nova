using Eliza.CloudX.Auth.AccessProvider;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Eliza.CloudX.Auth;
using Eliza.Nova.Common.ApplicationContent.Objects.Programs;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests.Objects
{
#if false // must be fixed after JC's refactoring 
	/// <summary>
	/// ALERT: Requires a Program node named "Unit Tests Root Program"
	/// somewhere in the database where it will attach an application record.
	/// </summary>
	[TestClass]
	public class VersioningBLLTests
	{
		AppCreator _appCreator = null;
		int liveApplicationId = 0;

		[TestInitialize]
		public void TestInitialize()
		{
			_appCreator = new UnitTests.AppCreator();
			liveApplicationId = _appCreator.CreateSpeechApp(Guid.NewGuid().ToString(), null);
//			Application application = new SpeechApplication(Guid.NewGuid().ToString(), "");
//			application.ProgramId = programId.Value;
//			ApplicationFactory.Save(application);
//			liveApplicationId = application.ApplicationId.Value;
		}
		
		[TestCleanup]
		public void TestCleanup()
		{
			_appCreator.Dispose();
		}


		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_CheckOut_Success()
		{
			int appId = liveApplicationId;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);

			try
			{
				DateTime initialTimestamp = DateTime.UtcNow;
				Assert.AreEqual(CheckOutResult.CheckedOut, bll.CheckOut(appId));
				AppCheckout fromGet = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet);
				Assert.AreEqual(appId, fromGet.ApplicationID);
				Assert.AreEqual(mpk, fromGet.MembershipProviderKey);
				Assert.AreEqual(useragent, fromGet.UserAgent);
				Assert.AreEqual(useripaddress, fromGet.UserIPAddress);
				Assert.IsTrue(fromGet.CheckoutTimestamp <= DateTime.UtcNow && 
					fromGet.CheckoutTimestamp >= initialTimestamp);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}

			
		}

		/// <summary>
		/// If checked out twice, expect the time stamp, user agent, and ip address to be updated.
		/// </summary>
		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_CheckOut_AlreadyCheckedOutToSameUser_Success()
		{
			int appId = liveApplicationId;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent";
			const string useripaddress2 = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			VersioningBLL bll2 = new VersioningBLL(new MockAccessProvider(mpk), useragent2, useripaddress2);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet1);

				Thread.Sleep(1000);	// ensures the time stamp will change

				Assert.AreEqual(CheckOutResult.AlreadyCheckedOut, bll2.CheckOut(appId));
				AppCheckout fromGet2 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet2);
				Assert.AreEqual(appId, fromGet2.ApplicationID);
				Assert.AreEqual(mpk, fromGet2.MembershipProviderKey);
				Assert.AreEqual(useragent2, fromGet2.UserAgent);
				Assert.AreEqual(useripaddress2, fromGet2.UserIPAddress);
				Assert.IsTrue(fromGet2.CheckoutTimestamp <= DateTime.UtcNow && 
					fromGet2.CheckoutTimestamp >= fromGet1.CheckoutTimestamp);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_CheckOut_AlreadyCheckedOutToSameUser_DifferentUserAgent_Success()
		{
			int appId = liveApplicationId;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent2";
			const string useripaddress2 = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			VersioningBLL bll2 = new VersioningBLL(new MockAccessProvider(mpk), useragent2, useripaddress2);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet1);

				Thread.Sleep(1000);	// ensures the time stamp will change

				Assert.AreEqual(CheckOutResult.ChangedCheckedOut, bll2.CheckOut(appId));
				AppCheckout fromGet2 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet2);
				Assert.AreEqual(appId, fromGet2.ApplicationID);
				Assert.AreEqual(mpk, fromGet2.MembershipProviderKey);
				Assert.AreEqual(useragent2, fromGet2.UserAgent);
				Assert.AreEqual(useripaddress2, fromGet2.UserIPAddress);
				Assert.IsTrue(fromGet2.CheckoutTimestamp <= DateTime.UtcNow && 
					fromGet2.CheckoutTimestamp >= fromGet1.CheckoutTimestamp);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_CheckOut_AlreadyCheckedOutToSameUser_DifferentUserIPAddress_Success()
		{
			int appId = liveApplicationId;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent";
			const string useripaddress2 = "0.1.2.0";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);
			VersioningBLL bll2 = new VersioningBLL(new MockAccessProvider(mpk), useragent2, useripaddress2);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet1);

				Thread.Sleep(1000);	// ensures the time stamp will change

				Assert.AreEqual(CheckOutResult.ChangedCheckedOut, bll2.CheckOut(appId));
				AppCheckout fromGet2 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet2);
				Assert.AreEqual(appId, fromGet2.ApplicationID);
				Assert.AreEqual(mpk, fromGet2.MembershipProviderKey);
				Assert.AreEqual(useragent2, fromGet2.UserAgent);
				Assert.AreEqual(useripaddress2, fromGet2.UserIPAddress);
				Assert.IsTrue(fromGet2.CheckoutTimestamp <= DateTime.UtcNow && 
					fromGet2.CheckoutTimestamp >= fromGet1.CheckoutTimestamp);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}
		/// <summary>
		/// If checked out twice, expect the time stamp, user agent, and ip address to be updated.
		/// </summary>
		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_CheckOut_AlreadyCheckedOutToDifferentUser_Fail()
		{
			int appId = liveApplicationId;
			string mpk1 = "key1_" + appId.ToString();
			string mpk2 = "key2_" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent2";
			const string useripaddress2 = "0.1.2.34";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk1), useragent, useripaddress);
			VersioningBLL bll2 = new VersioningBLL(new MockAccessProvider(mpk2), useragent2, useripaddress2);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet1);

				Thread.Sleep(1000);	// ensures the time stamp will change

				Assert.AreEqual(CheckOutResult.NotCheckedOut, bll2.CheckOut(appId));
				AppCheckout fromGet2 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet2);
				Assert.AreEqual(appId, fromGet2.ApplicationID);
				Assert.AreEqual(mpk1, fromGet2.MembershipProviderKey);
				Assert.AreEqual(useragent, fromGet2.UserAgent);
				Assert.AreEqual(useripaddress, fromGet2.UserIPAddress);
				Assert.AreEqual(fromGet1.CheckoutTimestamp, fromGet2.CheckoutTimestamp);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_CheckIn_NotPreviouslyCheckedOut_Fail()
		{
			int appId = liveApplicationId;
			const int releaseStateId = 1;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);

			try
			{
				AppCheckoutFactory.New(appId);

				Assert.IsFalse(bll.CheckIn(appId, releaseStateId, ""));
			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}

			
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_CheckIn_Success()
		{
			int appId = liveApplicationId;
			const int releaseStateId = 1;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll.CheckOut(appId));

				Assert.IsTrue(bll.CheckIn(appId, releaseStateId, ""));
				AppCheckout fromGet = AppCheckoutFactory.Get(appId);
				Assert.AreEqual(appId, fromGet.ApplicationID);
				Assert.IsNull(fromGet.MembershipProviderKey);
				Assert.IsNull(fromGet.UserAgent);
				Assert.IsNull(fromGet.UserIPAddress);
				Assert.AreEqual(DateTime.MinValue, fromGet.CheckoutTimestamp);
			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}

			
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_CheckIn_CheckedOutToDifferentUser_Fail()
		{
			int appId = liveApplicationId;
			const int releaseStateId = 1;
			string mpk1 = "key1_" + appId.ToString();
			string mpk2 = "key2_" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent2";
			const string useripaddress2 = "0.1.2.34";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);
			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk1), useragent, useripaddress);
			VersioningBLL bll2 = new VersioningBLL(new MockAccessProvider(mpk2), useragent2, useripaddress2);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);

				Assert.IsFalse(bll2.CheckIn(appId, releaseStateId, ""));
				AppCheckout fromGet2 = AppCheckoutFactory.Get(appId);
				Assert.AreEqual(fromGet1.ApplicationID, fromGet2.ApplicationID);
				Assert.AreEqual(fromGet1.MembershipProviderKey, fromGet2.MembershipProviderKey);
				Assert.AreEqual(fromGet1.UserAgent, fromGet2.UserAgent);
				Assert.AreEqual(fromGet1.UserIPAddress, fromGet2.UserIPAddress);
				Assert.AreEqual(fromGet1.CheckoutTimestamp, fromGet2.CheckoutTimestamp);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}

			
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_ForceCheckIn()
		{
			int appId = liveApplicationId;
			const int releaseStateId = 1;
			string mpk1 = "key1_" + appId.ToString();
			string mpk2 = "key2_" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent2";
			const string useripaddress2 = "0.1.2.34";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);
			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk1), useragent, useripaddress);
			VersioningBLL bll2 = new VersioningBLL(new MockAccessProvider(mpk2), useragent2, useripaddress2);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);

				bll2.ForceCheckIn(appId, releaseStateId, "");
				AppCheckout fromGet = AppCheckoutFactory.Get(appId);
				Assert.AreEqual(appId, fromGet.ApplicationID);
				Assert.IsNull(fromGet.MembershipProviderKey);
				Assert.IsNull(fromGet.UserAgent);
				Assert.IsNull(fromGet.UserIPAddress);
				Assert.AreEqual(DateTime.MinValue, fromGet.CheckoutTimestamp);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);
			}

			
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_GetCheckOutState_CheckedOut()
		{
			int appId = liveApplicationId;
			string mpk1 = "key1_" + appId.ToString();
			string mpk2 = "key2_" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent2";
			const string useripaddress2 = "0.1.2.34";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk1), useragent, useripaddress);
			VersioningBLL bll2 = new VersioningBLL(new MockAccessProvider(mpk2), useragent2, useripaddress2);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				Assert.AreEqual(CheckOutResult.CheckedOut, bll2.GetCheckOutState(appId));

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_GetCheckOutState_NotCheckedOut()
		{
			int appId = liveApplicationId;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);

			try
			{
				Assert.AreEqual(CheckOutResult.NotCheckedOut, bll.GetCheckOutState(appId));

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_GetCheckOutState_AlreadyCheckedOut()
		{
			int appId = liveApplicationId;
			string mpk1 = "key1_" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk1), useragent, useripaddress);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				Assert.AreEqual(CheckOutResult.AlreadyCheckedOut, bll1.GetCheckOutState(appId));

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_GetCheckOutState_ChangedCheckedOut()
		{
			int appId = liveApplicationId;
			string mpk1 = "key1_" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent2";
			const string useripaddress2 = "0.1.2.34";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll1 = new VersioningBLL(new MockAccessProvider(mpk1), useragent, useripaddress);
			VersioningBLL bll2 = new VersioningBLL(new MockAccessProvider(mpk1), useragent2, useripaddress2);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll1.CheckOut(appId));
				Assert.AreEqual(CheckOutResult.ChangedCheckedOut, bll2.GetCheckOutState(appId));

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_GetCheckOutDetails_HasCheckout()
		{
			int appId = liveApplicationId;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, bll.CheckOut(appId));
				CheckoutDetailsResult results = bll.GetCheckOutDetails(appId);
				Assert.IsNotNull(results);
				Assert.IsTrue(results.IsCheckedOut);
				Assert.IsNotNull(results.UserName);
				Assert.AreNotEqual(DateTime.MinValue, results.CheckedOutTimestamp);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}

		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_GetCheckOutDetails_NotCheckedOut()
		{
			int appId = liveApplicationId;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);

			try
			{
				CheckoutDetailsResult result = bll.GetCheckOutDetails(appId);
				Assert.IsNotNull(result);
				Assert.IsFalse(result.IsCheckedOut);
			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		
		}


		[TestMethod TestCategory("Object") TestCategory("VersioningBLL")]
		public void VersioningBLL_ReplaceCurrentVersion_Success()
		{
			int appId = liveApplicationId;
		
			const int releaseStateId = 1;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
//			AppCheckoutFactory.Delete(appId);

			VersioningBLL bll = new VersioningBLL(new MockAccessProvider(mpk), useragent, useripaddress);

			try
			{
				// Creates a version from the initial app
				// Then updates the "current version"
				// Then replaces the "current version"
				int firstVersionId = 
					bll.NewVersion(mpk, appId, releaseStateId, "First version");
				Assert.AreNotEqual(0, firstVersionId);

				CompleteApplication completeApplication = new CompleteApplication(appId);
				string originalAppName = completeApplication.Application.Name;
				string replacedAppName = "CHANGED " + completeApplication.Application.Name;
				completeApplication.Application.Name = replacedAppName;

				foreach (var item in completeApplication.Modules)
				{
					item.Value.Name = "CHANGED " + item.Value.Name;
				}
				completeApplication.ReplaceCurrentVersion(); // no, this is not the test. It just lets us refresh the current version

				CompleteApplication revisedCompleteApp = new CompleteApplication(appId);
				Assert.AreEqual(replacedAppName, revisedCompleteApp.Application.Name);
				foreach (var item in revisedCompleteApp.Modules)
				{
					Assert.IsTrue(item.Value.Name.StartsWith("CHANGED "));
				}

				// now its time to replace with the first version
				bll.ReplaceCurrentVersion(firstVersionId, "Unit test");

				CompleteApplication replacedCompleteApp = new CompleteApplication(appId);
				Assert.AreEqual(originalAppName, replacedCompleteApp.Application.Name);
				foreach (var item in replacedCompleteApp.Modules)
				{
					Assert.IsTrue(!item.Value.Name.StartsWith("CHANGED "));
				}

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}

			
		}
	}

	class MockAccessProvider : IAccessProvider
	{
		public MockAccessProvider(string activeMembershipProviderKey)
		{
			_activeMembershipProviderKey = activeMembershipProviderKey;
		}
		private string _activeMembershipProviderKey;
		public string ActiveMembershipProviderKey()
		{
			return _activeMembershipProviderKey;
		}

		public AuthorizedResponse Authorized(AuthorizedRequest args)
		{
			throw new NotImplementedException();
		}

		public LoginResponse AutoLogin()
		{
			throw new NotImplementedException();
		}

		public string GetDisplayName(string membershipProviderKey)
		{
			return "Display Name for " + _activeMembershipProviderKey;
		}

		public string GetDomainName(string encodedMembershipProviderKey)
		{
			return "Domain User Name for " + _activeMembershipProviderKey;
		}

		public string InitializeSession()
		{
			throw new NotImplementedException();
		}

		public KeepSessionAliveResponse KeepSessionAlive()
		{
			throw new NotImplementedException();
		}

		public LoginResponse Login(LoginRequest args)
		{
			throw new NotImplementedException();
		}

		public void Logout()
		{
			throw new NotImplementedException();
		}
	}
#endif
}
