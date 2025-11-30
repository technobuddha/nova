#if JC // must be fixed after JC's refactoring 
using Eliza.Nova.Common.ApplicationContent.Objects;
using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using Npgsql;
using System;
using System.Data.SqlClient;
using System.Threading;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{

	/// <summary>
	/// Each test should use different ApplicationID and MembershipProviderKey values
	/// to ensure that parallel tests don't impact the same record.
	/// Both are used in indices that can interfere with other tests.
	/// </summary>
	[TestClass]
	public class AppCheckoutFactoryTests
	{

		/// <summary>
		/// Goes through the process of an object life cycle.
		/// Get - should not be present
		/// New
		/// Get - should be present
		/// Save
		/// Get - should match changed
		/// Delete
		/// Get - should not be present
		/// Does not include Load.
		/// </summary>
		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CRUD()
		{
			const int appId = 10;
			string mpk = "key" + appId.ToString();
			DateTime timestamp = DateTime.UtcNow;
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			// now we are ready for the test cycle
			Assert.IsNull(AppCheckoutFactory.Get(appId));

			AppCheckout fromNew = AppCheckoutFactory.New(appId);
			Assert.IsNotNull(fromNew);
			Assert.AreEqual(appId, fromNew.ApplicationID);
			Assert.IsNull(fromNew.MembershipProviderKey);
			Assert.IsNull(fromNew.UserAgent);
			Assert.IsNull(fromNew.UserIPAddress);

			AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
			Assert.IsNotNull(fromGet1);
			Assert.AreEqual(appId, fromGet1.ApplicationID);
			Assert.IsNull(fromGet1.MembershipProviderKey);
			Assert.IsNull(fromGet1.UserAgent);
			Assert.IsNull(fromGet1.UserIPAddress);

			AppCheckout forSave = new AppCheckout();
			forSave.ApplicationID = appId;
			forSave.MembershipProviderKey = mpk;
			forSave.CheckoutTimestamp = timestamp;
			forSave.UserAgent = useragent;
			forSave.UserIPAddress = useripaddress;

			AppCheckoutFactory.Save(forSave);


			AppCheckout fromGet2 = AppCheckoutFactory.Get(appId);
			Assert.IsNotNull(fromGet2);
			Assert.AreEqual(appId, fromGet2.ApplicationID);
			Assert.AreEqual(mpk, fromGet2.MembershipProviderKey);
			Assert.AreEqual(useragent, fromGet2.UserAgent);
			Assert.AreEqual(useripaddress, fromGet2.UserIPAddress);

			AppCheckoutFactory.Delete(appId);
			AppCheckout fromGet3 = AppCheckoutFactory.Get(appId);
			Assert.IsNull(fromGet3);

		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_Load()
		{
			const int appId = 20;
			string mpk = "key" + appId.ToString();
			DateTime timestamp = DateTime.UtcNow;
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			AppCheckout fromLoad = AppCheckoutFactory.Load(appId);
			try
			{
				Assert.IsNotNull(fromLoad);
				Assert.AreEqual(appId, fromLoad.ApplicationID);
				Assert.IsNull(fromLoad.MembershipProviderKey);
				Assert.IsNull(fromLoad.UserAgent);
				Assert.IsNull(fromLoad.UserIPAddress);

				AppCheckout forSave = new AppCheckout();
				forSave.ApplicationID = appId;
				forSave.MembershipProviderKey = mpk;
				forSave.CheckoutTimestamp = timestamp;
				forSave.UserAgent = useragent;
				forSave.UserIPAddress = useripaddress;

				AppCheckoutFactory.Save(forSave);


				AppCheckout fromLoad2 = AppCheckoutFactory.Load(appId);
				Assert.IsNotNull(fromLoad2);
				Assert.AreEqual(appId, fromLoad2.ApplicationID);
				Assert.AreEqual(mpk, fromLoad2.MembershipProviderKey);
				Assert.AreEqual(useragent, fromLoad2.UserAgent);
				Assert.AreEqual(useripaddress, fromLoad2.UserIPAddress);

			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_New_BlockDuplicates()
		{
			const int appId = 30;

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			AppCheckoutFactory.New(appId);
			try
			{

				try
				{
					AppCheckoutFactory.New(appId);
					Assert.Fail("Did not throw an exception");
				}
				catch (Exception e)
				{
					Assert.IsInstanceOfType(e, typeof(Npgsql.NpgsqlException));
				}
			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckOut_NoExistingRecord_Success()
		{
			const int appId = 100;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
				DateTime initialTimestamp = DateTime.UtcNow;
				Assert.AreEqual(CheckOutResult.CheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent, useripaddress));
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

		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckOut_ExistingRecord_Success()
		{
			const int appId = 110;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			AppCheckoutFactory.New(appId);

			try
			{
				DateTime initialTimestamp = DateTime.UtcNow;
				Assert.AreEqual(CheckOutResult.CheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent, useripaddress));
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
		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckOut_AlreadyCheckedOutToSameUser_Success()
		{
			const int appId = 120;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent";
			const string useripaddress2 = "0.1.2.3";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent, useripaddress));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet1);

				Thread.Sleep(1000);	// ensures the time stamp will change

				Assert.AreEqual(CheckOutResult.AlreadyCheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent2, useripaddress2));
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
		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckOut_AlreadyCheckedOutToSameUser_DifferentUserAgent_Success()
		{
			const int appId = 120;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent2";
			const string useripaddress2 = "0.1.2.3";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent, useripaddress));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet1);

				Thread.Sleep(1000);	// ensures the time stamp will change

				Assert.AreEqual(CheckOutResult.ChangedCheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent2, useripaddress2));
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
		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckOut_AlreadyCheckedOutToSameUser_DifferentUserIPAddress_Success()
		{
			const int appId = 120;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent";
			const string useripaddress2 = "0.1.2.0";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent, useripaddress));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet1);

				Thread.Sleep(1000);	// ensures the time stamp will change

				Assert.AreEqual(CheckOutResult.ChangedCheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent2, useripaddress2));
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
		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckOut_AlreadyCheckedOutToDifferentUser_Fail()
		{
			const int appId = 130;
			string mpk1 = "key1_" + appId.ToString();
			string mpk2 = "key2_" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";
			const string useragent2 = "useragent2";
			const string useripaddress2 = "0.1.2.34";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
				Assert.AreEqual(CheckOutResult.CheckedOut, AppCheckoutFactory.CheckOut(appId, mpk1, useragent, useripaddress));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);
				Assert.IsNotNull(fromGet1);

				Thread.Sleep(1000);	// ensures the time stamp will change

				Assert.AreEqual(CheckOutResult.NotCheckedOut, AppCheckoutFactory.CheckOut(appId, mpk2, useragent2, useripaddress2));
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

		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckIn_NoExistingRecord_Fail()
		{
			const int appId = 200;
			string mpk = "key" + appId.ToString();

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
				Assert.IsFalse(AppCheckoutFactory.CheckIn(appId, mpk));
				AppCheckout fromGet = AppCheckoutFactory.Get(appId);
				Assert.IsNull(fromGet);
			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckIn_NotPreviouslyCheckedOut_Fail()
		{
			const int appId = 210;
			string mpk = "key" + appId.ToString();

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
				AppCheckoutFactory.New(appId);

				Assert.IsFalse(AppCheckoutFactory.CheckIn(appId, mpk));
			}
			finally
			{
				// clean up
				AppCheckoutFactory.Delete(appId);

			}

			
		}

		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckIn_Success()
		{
			const int appId = 210;
			string mpk = "key" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
			 	Assert.AreEqual(CheckOutResult.CheckedOut, AppCheckoutFactory.CheckOut(appId, mpk, useragent, useripaddress));

				DateTime initialTimestamp = DateTime.UtcNow;
				Assert.IsTrue(AppCheckoutFactory.CheckIn(appId, mpk));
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

		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CheckIn_CheckedOutToDifferentUser_Fail()
		{
			const int appId = 210;
			string mpk1 = "key1_" + appId.ToString();
			string mpk2 = "key2_" + appId.ToString();
			const string useragent = "useragent";
			const string useripaddress = "0.1.2.3";

			// ensure previous test doesn't impact this one
			AppCheckoutFactory.Delete(appId);

			try
			{
			 	Assert.AreEqual(CheckOutResult.CheckedOut, AppCheckoutFactory.CheckOut(appId, mpk1, useragent, useripaddress));
				AppCheckout fromGet1 = AppCheckoutFactory.Get(appId);


				Assert.IsFalse(AppCheckoutFactory.CheckIn(appId, mpk2));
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

		/// <summary>
		/// Only runs when the database is in localhost
		/// because this drops the current table.
		/// </summary>
		[TestMethod TestCategory("Object") TestCategory("AppCheckoutFactory")]
		public void AppCheckoutFactory_CreateTable()
		{
			if (!PostgreSQLClient.ConnectionString.Contains("localhost"))
				return;
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				string sql = "DROP TABLE appcheckout;";
				using(NpgsqlCommand command = new NpgsqlCommand(sql, conn))
					command.ExecuteNonQuery();
				AppCheckoutFactory.CreateTable(conn);
				
				conn.Close();
			}

		}

	}
}
#endif