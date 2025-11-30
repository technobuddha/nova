using Eliza.Nova.Common.ApplicationContent.Objects.Versioning;
using Npgsql;
using NpgsqlTypes;
using System;

namespace Eliza.Nova.Common.NovaDataAccess
{
    /// <summary>
    /// Data Access for PostgreSQL on the appcheckout table.
    /// </summary>
    /// <remarks>
    /// <para>This data cannot be cached.</para>
    /// <para>There is a one-to-one relationship between this and application table.
    /// The record gets created the first time the application id is requested.
    /// Deletion should happen by a cascading delete of the application record.</para>
    /// </remarks>
    public static class AppCheckoutDataAccess
    {
		#region Constructor
		static AppCheckoutDataAccess()
		{
		}
		#endregion

		#region Properties
		#endregion

		#region Methods

		/// <summary>
		/// UpgradeDatabase calls this if the version demands it.
		/// </summary>
		public static void CreateTable(NpgsqlConnection conn)
		{
			// NOTE: Any double quotes are represented by &quot; here.
			string sql =
@"CREATE TABLE appcheckout
(
  id serial NOT NULL,
  applicationid integer NOT NULL,
  membershipproviderkey text,
  useragent text,
  useripaddress text,
  checkouttimestamp timestamp without time zone,
  CONSTRAINT appcheckout_pkey PRIMARY KEY (id)
)
WITH (
  OIDS=FALSE
);

CREATE UNIQUE INDEX idx_appcheckout_applicationid
  ON appcheckout
  USING btree
  (applicationid);


CREATE INDEX idx_appcheckout_membershipproviderkey
  ON appcheckout
  USING btree
  (membershipproviderkey COLLATE pg_catalog.&quot;default&quot;, applicationid);
";
			sql = sql.Replace("&quot;", "\"");
			using(NpgsqlCommand command = new NpgsqlCommand(sql, conn))
				command.ExecuteNonQuery();

		}

		/// <summary>
		/// Loads AppCheckout for the given Application, creating the record if missing.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns></returns>
		public static AppCheckout Load(int applicationId)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				AppCheckout appCheckout = Load(applicationId, conn);
				conn.Close();
				return appCheckout;
			}
		}


		/// <summary>
		/// Loads for the given Application, creating the record if missing.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="conn"></param>
		/// <returns></returns>
		private static AppCheckout Load(int applicationId, NpgsqlConnection conn)
		{
			AppCheckout appCheckout = Get(applicationId, conn);
			if (appCheckout == null)
			try
			{
				appCheckout = New(applicationId, conn);
			}
			catch (Npgsql.NpgsqlException)	// New uses this to signal a duplicate, which means another thread created the record
			{
				appCheckout = Get(applicationId, conn);
					if (appCheckout == null)
						throw new InvalidOperationException("Could not create or get the AppCheckout record.");
			}
			return appCheckout;
		}

		/// <summary>
		/// Gets AppCheckout for the given Application if it exists.
		/// Returns null if it not.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns>The AppCheckout if found or null if not.</returns>
		public static AppCheckout Get(int applicationId)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				AppCheckout appCheckout = Get(applicationId, conn);
				conn.Close();
				return appCheckout;
			}
		}

		/// <summary>
		/// Gets the record unless it doesn't exist.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="conn"></param>
		/// <returns></returns>
		private static AppCheckout Get(int applicationId, NpgsqlConnection conn)
		{
			//FIXME hack for checkouttimestamp == -infinity
			using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT applicationid, membershipproviderkey, CASE WHEN checkouttimestamp < '01-01-2000' THEN null ELSE checkouttimestamp END AS checkouttimestamp, useragent, useripaddress FROM appcheckout WHERE applicationid = :applicationid", Connection=conn })
			{
				command.Parameters.Add(PostgreSQLClient.Parameter("applicationid", NpgsqlDbType.Integer, applicationId ));

				using (NpgsqlDataReader reader = command.ExecuteReader())
				{
					while (reader.Read())
					{
						AppCheckout appCheckout = new AppCheckout();

						appCheckout.ApplicationID = Convert.ToInt32(reader["applicationid"]);
						if (reader["membershipproviderkey"] != System.DBNull.Value)
							appCheckout.MembershipProviderKey = (string)reader["membershipproviderkey"];
						if (reader["checkouttimestamp"] != System.DBNull.Value)
							appCheckout.CheckoutTimestamp = (DateTime)reader["checkouttimestamp"];
						if (reader["useragent"] != System.DBNull.Value)
							appCheckout.UserAgent = (string)reader["useragent"];
						if (reader["useripaddress"] != System.DBNull.Value)
							appCheckout.UserIPAddress = (string)reader["useripaddress"];


						return appCheckout;

					}
				}
				return null;
			}
		}

		/// <summary>
		/// Creates the record, unless it already exists.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <returns></returns>
		/// <exception cref="Npgsql.NpgsqlException">The record already exists for the ID.</exception>
		public static AppCheckout New(int applicationId)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				AppCheckout appCheckout = New(applicationId, conn);
				conn.Close();
				return appCheckout;
			}

		}

		/// <summary>
		/// Creates the record, unless it already exists.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="conn"></param>
		/// <returns></returns>
		/// <exception cref="Npgsql.NpgsqlException">The record already exists for the ID.</exception>
		private static AppCheckout New(int applicationId, NpgsqlConnection conn)
		{
			AppCheckout appCheckout = new AppCheckout()
			{
				ApplicationID = applicationId
			};
			using(NpgsqlCommand command = new NpgsqlCommand
			{
				CommandText ="INSERT INTO appcheckout(applicationid) VALUES(:applicationid)", Connection=conn
			})
			{
				command.Parameters.Add(PostgreSQLClient.Parameter("applicationid", NpgsqlDbType.Integer, appCheckout.ApplicationID ));

				command.ExecuteNonQuery();
			}
			return appCheckout;
		}

		/// <summary>
		/// Saves the appCheckout record, without regard to existing data.
		/// If you want to save only if there is no user conflict,
		/// use SaveNoConflict.
		/// </summary>
		/// <param name="appCheckout"></param>
		public static void Save(AppCheckout appCheckout)
		{
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				Save(appCheckout, conn);
				conn.Close();
			}
		}

		/// <summary>
		/// Saves the appCheckout record, without regard to existing data.
		/// </summary>
		/// <param name="appCheckout"></param>
		private static void Save(AppCheckout appCheckout, NpgsqlConnection conn)
		{
			using (NpgsqlCommand command = new NpgsqlCommand { CommandText = "UPDATE appcheckout SET membershipproviderkey = :membershipproviderkey, checkouttimestamp = :checkouttimestamp, useragent = :useragent, useripaddress = :useripaddress WHERE applicationid = :applicationid", Connection = conn })
			{
				command.Parameters.Add(PostgreSQLClient.Parameter("applicationid", NpgsqlDbType.Integer, appCheckout.ApplicationID ));

				command.Parameters.Add(PostgreSQLClient.Parameter("membershipproviderkey", NpgsqlDbType.Text, appCheckout.MembershipProviderKey ));
				command.Parameters.Add(PostgreSQLClient.Parameter("checkouttimestamp", NpgsqlDbType.Timestamp, appCheckout.CheckoutTimestamp ));
				command.Parameters.Add(PostgreSQLClient.Parameter("useragent", NpgsqlDbType.Text, appCheckout.UserAgent ));
				command.Parameters.Add(PostgreSQLClient.Parameter("useripaddress", NpgsqlDbType.Text, appCheckout.UserIPAddress ));

				command.ExecuteNonQuery();
			}

		}

		/// <summary>
		/// Deletes the record. Does nothing if it does not exist
		/// </summary>
		/// <param name="applicationId"></param>
		/// <exception cref="SqlException">The record already exists for the ID.</exception>
		public static void Delete(int applicationId)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				Delete(applicationId, conn);
				conn.Close();
			}

		}

		/// <summary>
		/// Deletes the record. Does nothing if it does not exist
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="conn"></param>
		private static void Delete(int applicationId, NpgsqlConnection conn)
		{
			using(NpgsqlCommand command = new NpgsqlCommand
			{
				CommandText ="DELETE FROM appcheckout WHERE applicationid = :applicationid",
				Connection =conn
			})
			{
				command.Parameters.Add(PostgreSQLClient.Parameter("applicationid", NpgsqlDbType.Integer, applicationId ));

				command.ExecuteNonQuery();
			}
		}

		/// <summary>
		/// Updates an AppCheckout record to indicate a checkout.
		/// Ensures that its valid to check out by confirming the membershipProviderKey
		/// is null or the same user.
		/// </summary>
		/// <param name="applicationId"></param>
		/// <param name="membershipProviderKey"></param>
		/// <param name="userAgent"></param>
		/// <param name="userIpAddress"></param>
		/// <returns>CheckOutResult.</returns>
		public static CheckOutResult CheckOut(int applicationId, string membershipProviderKey,
			string userAgent, string userIpAddress)
		{
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				try
				{
					AppCheckout existing = Load(applicationId, conn);
					if ((existing.MembershipProviderKey == null) ||
						(existing.MembershipProviderKey == membershipProviderKey))
					{
						AppCheckout appCheckout = new AppCheckout()
						{
							ApplicationID = applicationId,
							MembershipProviderKey = membershipProviderKey,
							CheckoutTimestamp = DateTime.UtcNow,
							UserAgent = userAgent,
							UserIPAddress = userIpAddress
						};
						Save(appCheckout, conn);

						// due to multithreading, its possible that another checkout occurred
						// Determine if we won...
						AppCheckout updated = Get(applicationId, conn);
						if (updated.MembershipProviderKey != membershipProviderKey)
							return CheckOutResult.NotCheckedOut;

						if (existing.MembershipProviderKey == null)
							return CheckOutResult.CheckedOut;
						return (existing.UserAgent == updated.UserAgent) &&
									(existing.UserIPAddress == updated.UserIPAddress) ?
									CheckOutResult.AlreadyCheckedOut :
									CheckOutResult.ChangedCheckedOut;
					}
					return CheckOutResult.NotCheckedOut;
				}
				finally
				{
					conn.Close();
				}
			}
		}

		/// <summary>
		/// Updates an AppCheckout record to indicate a checkin.
		/// Ensures that its already checked out to the same membershipproviderkey.
		/// </summary>
		/// <param name="appCheckout"></param>
		/// <returns>When true, checkout succeeded. The data was updated.
		/// When false, checkout failed and no data changed.</returns>
		public static bool CheckIn(int applicationId, string membershipProviderKey)
		{
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				try
				{
					AppCheckout existing = Get(applicationId, conn);
					if ((existing != null) && (existing.MembershipProviderKey == membershipProviderKey))
					{
						AppCheckout appCheckout = new AppCheckout()
						{
							ApplicationID = applicationId,
							MembershipProviderKey = null,
							UserAgent = null,
							UserIPAddress = null
						};
						Save(appCheckout, conn);

						return true;
					}
					return false;
				}
				finally
				{
					conn.Close();
				}
			}
		}


		/// <summary>
		/// Determines if the MembershipProvider is associated with a
		/// checked out application and returns that application Id,
		/// or if not, returns -1.
		/// </summary>
		/// <param name="appCheckout"></param>
		/// <returns>When the MembershipProviderKey is found, the application id
		/// is returned. Otherwise, it returns -1.</returns>
		public static int IsCheckedOut(string membershipProviderKey)
		{
			if (String.IsNullOrEmpty(membershipProviderKey))
				throw new ArgumentNullException(nameof(membershipProviderKey));
			using (NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				try
				{
					using (NpgsqlCommand command = new NpgsqlCommand
					{
						CommandText = "SELECT applicationid FROM appcheckout WHERE membershipproviderkey = :membershipproviderkey",
						Connection = conn
					})
					{
						using (NpgsqlDataReader reader = command.ExecuteReader())
						{
							while (reader.Read())
							{
								return Convert.ToInt32(reader["applicationid"]);
							}
						}
						return -1;
					}
				}
				finally
				{
					conn.Close();
				}
			}
		}
		#endregion
	}
}
